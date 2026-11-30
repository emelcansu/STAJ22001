package com.bank.callcenter.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "RequestStatusHistory")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class RequestStatusHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "Id")
    private Integer historyId;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "RequestID", nullable = false)
    private Request request;

    @Column(name = "OldStatusId")
    private Integer oldStatusId;

    @Column(name = "NewStatusId", nullable = false)
    private Integer newStatusId;

    @Column(name = "OldStatus", length = 20)
    private String oldStatus;

    @Column(name = "NewStatus", nullable = false, length = 20)
    private String newStatus;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ChangedBy", nullable = false)
    private User changedBy;

    @Column(name = "Notes", length = 500)
    private String notes;

    @Column(name = "ChangedAt", nullable = false, updatable = false)
    private LocalDateTime changedAt = LocalDateTime.now();
}