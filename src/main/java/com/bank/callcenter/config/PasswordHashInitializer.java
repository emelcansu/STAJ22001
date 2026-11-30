package com.bank.callcenter.config;

import com.bank.callcenter.entity.User;
import com.bank.callcenter.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Component
@RequiredArgsConstructor
public class PasswordHashInitializer
        implements ApplicationRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {

        List<User> users = userRepository.findAll();

        for (User user : users) {
            String currentPassword =
                    user.getPasswordHash();

            if (currentPassword == null
                    || currentPassword.isBlank()) {
                continue;
            }

            if (!currentPassword.startsWith("$2")) {
                user.setPasswordHash(
                        passwordEncoder.encode(currentPassword)
                );
            }
        }

        userRepository.saveAll(users);
    }
}