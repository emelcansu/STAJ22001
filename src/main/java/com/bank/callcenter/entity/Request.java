package com.bank.callcenter.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "Requests")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Request {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "Id")
    private Integer id;

    // Talep mevcut bir müşteriye ait olabilir (Opsiyonel)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "CustomerID")
    private Customer customer;

    // Talep yeni bir müşteri adayının başvurusu olabilir (Opsiyonel)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ApplicationID")
    private CustomerApplication customerApplication;

    @Column(name = "RequestType", nullable = false, length = 50)
    private String requestType; // New Customer, Credit Application, Complaint vb.

    @Column(name = "Status", nullable = false, length = 20)
    private String status = "Pending"; // Pending, In Review, Missing Info, Completed, Rejected, Canceled

    @Column(name = "Description", nullable = false, columnDefinition = "TEXT")
    private String description;

    // Talebi sistemde oluşturan Temsilci (Agent)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "CreatedBy", nullable = false)
    private User createdBy;

    // Talebi inceleyen Operasyon Yetkilisi (Operation)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "AssignedTo")
    private User assignedTo;

    @Column(name = "CreatedAt", updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "UpdatedAt")
    private LocalDateTime updatedAt = LocalDateTime.now();
    @Column(name = "RequestNo", nullable = false, unique = true, length = 20)
    private String requestNo;

    @Column(name = "RequestTypeId", nullable = false)
    private Integer requestTypeId;

    @Column(name = "StatusId", nullable = false)
    private Integer statusId;

    /*
     * AGENT_ACTION:
     * Çağrı merkezi temsilcisi işlemi görüşme sırasında tamamlar.
     *
     * OPERATION_REVIEW:
     * Talep operasyon ekibinin incelemesine gönderilir.
     */
    @Column(name = "WorkflowType", nullable = false, length = 30)
    private String workflowType = "OPERATION_REVIEW";

    // Anlık işlemlerde güvenlik adımlarının tamamlandığını gösterir.
    @Column(name = "VerificationCompleted", nullable = false)
    private Boolean verificationCompleted = false;

    // Aşağıdaki alanlar yalnızca kredi ön başvurularında kullanılır.
    @Column(name = "CreditType", length = 40)
    private String creditType;

    @Column(name = "RequestedAmount", precision = 18, scale = 2)
    private BigDecimal requestedAmount;

    @Column(name = "TermMonths")
    private Integer termMonths;

    @Column(name = "MonthlyIncome", precision = 18, scale = 2)
    private BigDecimal monthlyIncome;

    @Column(name = "EmploymentStatus", length = 40)
    private String employmentStatus;

    @Column(name = "CustomerConsent", nullable = false)
    private Boolean customerConsent = false;

    @Column(name = "CreatedDate", nullable = false)
    private LocalDateTime createdDate;

    @Column(name = "UpdatedDate", nullable = false)
    private LocalDateTime updatedDate;
}