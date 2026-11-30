package com.bank.callcenter.security;

import com.bank.callcenter.entity.User;
import com.bank.callcenter.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class BankUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    @Override
    @Transactional(readOnly = true)
    public UserDetails loadUserByUsername(String username)
            throws UsernameNotFoundException {

        User user = userRepository
                .findByUsernameIgnoreCase(username)
                .orElseThrow(() ->
                        new UsernameNotFoundException(
                                "Kullanıcı bulunamadı: " + username
                        )
                );

        if (user.getRole() == null ||
                user.getRole().getRoleName() == null) {

            throw new UsernameNotFoundException(
                    "Kullanıcının rol bilgisi bulunamadı."
            );
        }

        /*
         * Veritabanındaki:
         *
         * Agent     -> ROLE_AGENT
         * Operation -> ROLE_OPERATION
         * Admin     -> ROLE_ADMIN
         */
        String authorityName =
                "ROLE_" +
                        user.getRole()
                                .getRoleName()
                                .trim()
                                .toUpperCase(Locale.ROOT);

        return new org.springframework.security.core.userdetails.User(
                user.getUsername(),
                user.getPasswordHash(),
                Boolean.TRUE.equals(user.getIsActive()),
                true,
                true,
                true,
                List.of(
                        new SimpleGrantedAuthority(authorityName)
                )
        );
    }
}