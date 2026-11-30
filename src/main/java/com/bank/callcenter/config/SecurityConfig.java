package com.bank.callcenter.config;

import com.bank.callcenter.security.BankUserDetailsService;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;

@Configuration
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final BankUserDetailsService userDetailsService;

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public DaoAuthenticationProvider authenticationProvider(
            PasswordEncoder passwordEncoder) {

        DaoAuthenticationProvider provider =
                new DaoAuthenticationProvider(userDetailsService);

        provider.setPasswordEncoder(passwordEncoder);

        return provider;
    }

    @Bean
    public AuthenticationManager authenticationManager(
            DaoAuthenticationProvider authenticationProvider) {

        return new ProviderManager(authenticationProvider);
    }

    @Bean
    public SecurityContextRepository securityContextRepository() {
        return new HttpSessionSecurityContextRepository();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http) throws Exception {

        http
                .cors(Customizer.withDefaults())

                // React prototipi için CSRF kapalı
                .csrf(AbstractHttpConfigurer::disable)

                .formLogin(AbstractHttpConfigurer::disable)
                .httpBasic(AbstractHttpConfigurer::disable)

                .authorizeHttpRequests(authorize -> authorize

                        // CORS ön kontrol istekleri
                        .requestMatchers(
                                HttpMethod.OPTIONS,
                                "/**"
                        ).permitAll()

                        // Giriş işlemi herkese açık
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/auth/login"
                        ).permitAll()

                        // Oturum kontrolü ve çıkış için giriş gerekli
                        .requestMatchers(
                                "/api/auth/me",
                                "/api/auth/logout"
                        ).authenticated()

                        /*
                         * Kullanıcı yönetimi yalnızca
                         * ADMIN rolüne aittir.
                         */
                        .requestMatchers(
                                "/api/admin/**"
                        ).hasRole("ADMIN")

                        /*
                         * Operasyon işlemleri yalnızca
                         * OPERATION rolüne aittir.
                         * ADMIN erişemez.
                         */
                        .requestMatchers(
                                "/api/operation/**"
                        ).hasRole("OPERATION")

                        // Diğer API işlemleri için giriş gerekli
                        .requestMatchers(
                                "/api/**"
                        ).authenticated()

                        // API dışındaki adresler
                        .anyRequest().permitAll()
                )

                .exceptionHandling(exception -> exception

                        // Kullanıcı giriş yapmadıysa
                        .authenticationEntryPoint(
                                (request, response, exceptionValue) ->
                                        response.sendError(
                                                401,
                                                "Oturum açmanız gerekiyor."
                                        )
                        )

                        // Kullanıcının rolü yeterli değilse
                        .accessDeniedHandler(
                                (request, response, exceptionValue) ->
                                        response.sendError(
                                                403,
                                                "Bu işlem için yetkiniz yok."
                                        )
                        )
                );

        return http.build();
    }
}