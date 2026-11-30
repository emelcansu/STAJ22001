package com.bank.callcenter.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "Users")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "Id")
    private Integer id;

    @Column(
            name = "Username",
            nullable = false,
            unique = true,
            length = 50
    )
    private String username;

    @JsonIgnore
    @Column(
            name = "PasswordHash",
            nullable = false,
            length = 255
    )
    private String passwordHash;

    @Column(
            name = "FirstName",
            nullable = false,
            length = 50
    )
    private String firstName;

    @Column(
            name = "LastName",
            nullable = false,
            length = 50
    )
    private String lastName;

    @Column(
            name = "Email",
            nullable = false,
            unique = true,
            length = 100
    )
    private String email;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "RoleId", nullable = false)
    private Role role;

    @Column(name = "IsActive", nullable = false)
    private Boolean isActive = true;

    @Column(
            name = "CreatedAt",
            nullable = false,
            updatable = false
    )
    private LocalDateTime createdAt = LocalDateTime.now();
}