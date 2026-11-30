package com.bank.callcenter.service;

import com.bank.callcenter.entity.Role;
import com.bank.callcenter.entity.User;
import com.bank.callcenter.repository.RoleRepository;
import com.bank.callcenter.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class AdminUserServiceImpl implements AdminUserService {

    private static final Set<String> ALLOWED_ROLES =
            Set.of("AGENT", "OPERATION");

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional(readOnly = true)
    public List<User> getAllUsers() {
        return userRepository
                .findAll()
                .stream()
                .filter(user -> user.getRole() != null)
                .filter(user -> {
                    String roleName = normalizeRoleName(
                            user.getRole().getRoleName()
                    );

                    return ALLOWED_ROLES.contains(roleName);
                })
                .toList();
    }

    @Override
    @Transactional
    public User createUser(Map<String, String> userData) {
        String username =
                getRequiredValue(userData, "username");

        String password =
                getRequiredValue(userData, "password");

        String firstName =
                getRequiredValue(userData, "firstName");

        String lastName =
                getRequiredValue(userData, "lastName");

        String email =
                getRequiredValue(userData, "email");

        String roleName = normalizeRoleName(
                getRequiredValue(userData, "roleName")
        );

        if (password.length() < 6) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Şifre en az 6 karakter olmalıdır."
            );
        }

        validateAllowedRole(roleName);

        if (userRepository.existsByUsernameIgnoreCase(username)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Bu kullanıcı adı zaten kullanılıyor."
            );
        }

        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Bu e-posta adresi zaten kullanılıyor."
            );
        }

        Role role = findRole(roleName);

        User user = new User();

        user.setUsername(username);
        user.setPasswordHash(
                passwordEncoder.encode(password)
        );
        user.setFirstName(firstName);
        user.setLastName(lastName);
        user.setEmail(email);
        user.setRole(role);
        user.setIsActive(true);
        user.setCreatedAt(LocalDateTime.now());

        return userRepository.save(user);
    }

    @Override
    @Transactional
    public User updateUserActiveStatus(
            Integer userId,
            Boolean active,
            String currentUsername) {

        if (active == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Aktiflik durumu belirtilmelidir."
            );
        }

        User user = findUser(userId);

        validateUserCanBeManaged(
                user,
                currentUsername,
                "Kendi hesabınızı pasif yapamazsınız."
        );

        user.setIsActive(active);

        return userRepository.save(user);
    }

    @Override
    @Transactional
    public User updateUserRole(
            Integer userId,
            String roleName,
            String currentUsername) {

        String normalizedRoleName =
                normalizeRoleName(roleName);

        validateAllowedRole(normalizedRoleName);

        User user = findUser(userId);

        validateUserCanBeManaged(
                user,
                currentUsername,
                "Kendi rolünüzü değiştiremezsiniz."
        );

        String currentRoleName = normalizeRoleName(
                user.getRole().getRoleName()
        );

        if (currentRoleName.equals(normalizedRoleName)) {
            return user;
        }

        Role newRole = findRole(normalizedRoleName);

        user.setRole(newRole);

        return userRepository.save(user);
    }

    @Override
    @Transactional
    public void deleteUser(
            Integer userId,
            String currentUsername) {

        User user = findUser(userId);

        validateUserCanBeManaged(
                user,
                currentUsername,
                "Kendi hesabınızı silemezsiniz."
        );

        if (Boolean.TRUE.equals(user.getIsActive())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Kullanıcıyı silmeden önce pasif yapmalısınız."
            );
        }

        try {
            userRepository.delete(user);
            userRepository.flush();
        } catch (DataIntegrityViolationException exception) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Bu kullanıcıya ait talep veya işlem geçmişi bulunduğu için tamamen silinemez. Pasif olarak bırakın."
            );
        }
    }

    private User findUser(Integer userId) {
        if (userId == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Kullanıcı kimliği belirtilmelidir."
            );
        }

        return userRepository
                .findById(userId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Kullanıcı bulunamadı."
                        )
                );
    }

    private Role findRole(String roleName) {
        Integer roleId;

        if ("AGENT".equals(roleName)) {
            roleId = 1;
        } else if ("OPERATION".equals(roleName)) {
            roleId = 2;
        } else {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Geçersiz rol: " + roleName
            );
        }

        return roleRepository
                .findById(roleId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.BAD_REQUEST,
                                "Seçilen rol veritabanında bulunamadı. RoleId: "
                                        + roleId
                        )
                );
    }

    private void validateAllowedRole(String roleName) {
        if (!ALLOWED_ROLES.contains(roleName)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Rol yalnızca AGENT veya OPERATION olabilir."
            );
        }
    }

    private void validateUserCanBeManaged(
            User user,
            String currentUsername,
            String selfOperationMessage) {

        if (user.getUsername() != null
                && currentUsername != null
                && user.getUsername()
                .equalsIgnoreCase(currentUsername)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    selfOperationMessage
            );
        }

        if (user.getRole() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Kullanıcının rol bilgisi bulunamadı."
            );
        }

        if ("ADMIN".equals(
                normalizeRoleName(
                        user.getRole().getRoleName()
                ))) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Yönetici hesabı üzerinde bu işlem yapılamaz."
            );
        }
    }

    private String normalizeRoleName(String roleName) {
        if (roleName == null) {
            return "";
        }

        return roleName
                .trim()
                .toUpperCase(Locale.ROOT);
    }

    private String getRequiredValue(
            Map<String, String> data,
            String fieldName) {

        String value = data.get(fieldName);

        if (value == null || value.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    fieldName + " alanı zorunludur."
            );
        }

        return value.trim();
    }
}