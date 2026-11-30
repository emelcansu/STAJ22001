package com.bank.callcenter.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "CustomerApplications")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CustomerApplication {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ApplicationID")
    private Integer applicationId;

    @Column(name = "TCKN", nullable = false, length = 11)
    private String tckn;

    @Column(name = "FirstName", nullable = false, length = 50)
    private String firstName;

    @Column(name = "LastName", nullable = false, length = 50)
    private String lastName;

    @Column(name = "Email", length = 100)
    private String email;

    @Column(name = "PhoneNumber", nullable = false, length = 15)
    private String phoneNumber;

    @Column(name = "ApplicationStatus", nullable = false, length = 20)
    private String applicationStatus = "Pending"; // Başlangıç durumu

    @Column(name = "CreatedAt", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();
}