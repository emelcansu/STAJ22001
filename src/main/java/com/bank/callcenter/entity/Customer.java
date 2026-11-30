package com.bank.callcenter.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "Customers")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Customer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "Id")
    private Integer customerId;

    @Column(name = "TcNo", nullable = false, unique = true, length = 11)
    private String tckn;

    @Column(name = "CustomerNo", nullable = false, unique = true, length = 20)
    private String customerNo;

    @Column(name = "Name", nullable = false, length = 100)
    private String firstName;

    @Column(name = "Surname", nullable = false, length = 100)
    private String lastName;

    @Column(name = "Phone", nullable = false, length = 20)
    private String phoneNumber;

    @Column(name = "Email", length = 100)
    private String email;

    @Column(name = "BirthDate", nullable = false)
    private LocalDate birthDate;

    @Column(name = "DigitalBankingStatus", nullable = false, length = 20)
    private String digitalBankingStatus = "ACTIVE";

    @Column(name = "DigitalBlockReason", length = 255)
    private String digitalBlockReason;

    @Column(name = "CreatedDate", updatable = false)
    private LocalDateTime createdDate = LocalDateTime.now();
}