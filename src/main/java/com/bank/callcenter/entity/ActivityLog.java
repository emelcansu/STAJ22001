package com.bank.callcenter.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "ActivityLogs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ActivityLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "LogID")
    private Integer logId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "UserID", nullable = false)
    private User user;

    @Column(name = "Action", nullable = false, length = 100)
    private String action;

    @Column(name = "ActionType", nullable = false, length = 100)
    private String actionType;

    @Column(name = "EntityName", nullable = false, length = 50)
    private String entityName;

    @Column(name = "EntityID")
    private Integer entityId;

    @Column(name = "Details", columnDefinition = "TEXT")
    private String details;

    @Column(name = "Timestamp", updatable = false)
    private LocalDateTime timestamp = LocalDateTime.now();
}