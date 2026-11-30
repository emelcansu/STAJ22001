package com.bank.callcenter.repository;

import com.bank.callcenter.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository
        extends JpaRepository<User, Integer> {

    // Kullanıcı adına göre giriş işlemi
    Optional<User> findByUsername(String username);

    // Büyük-küçük harf duyarsız kullanıcı arama
    Optional<User> findByUsernameIgnoreCase(String username);

    // E-posta adresine göre kullanıcı arama
    Optional<User> findByEmail(String email);

    // Kullanıcı adı daha önce kullanılmış mı?
    boolean existsByUsernameIgnoreCase(String username);

    // E-posta adresi daha önce kullanılmış mı?
    boolean existsByEmailIgnoreCase(String email);

    /*
     * Kullanıcı Yönetimi ekranında yalnızca
     * Agent ve Operation kullanıcılarını getirir.
     * Admin kullanıcılarını listelemez.
     *
     * JOIN FETCH sayesinde Role bilgisi de
     * kullanıcıyla birlikte yüklenir.
     */
    @Query("""
            SELECT u
            FROM User u
            JOIN FETCH u.role r
            WHERE UPPER(r.roleName) IN ('AGENT', 'OPERATION')
            ORDER BY r.roleName ASC,
                     u.firstName ASC,
                     u.lastName ASC
            """)
    List<User> findManageableUsers();
}