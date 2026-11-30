package com.bank.callcenter.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "ProcessDefinitions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ProcessDefinition {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "Id")
    private Integer id;

    @Column(name = "Name", nullable = false, unique = true, length = 100)
    private String name;

    @Column(name = "Category", nullable = false, length = 60)
    private String category;

    @Column(name = "Description", length = 500)
    private String description;

    @Column(name = "WorkflowType", nullable = false, length = 30)
    private String workflowType;

    @Column(name = "ActionCode", nullable = false, length = 50)
    private String actionCode = "NONE";

    @Column(name = "IsActive", nullable = false)
    private Boolean isActive = true;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "CreatedBy", nullable = false)
    private User createdBy;

    @Column(name = "CreatedAt", nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "UpdatedAt", nullable = false)
    private LocalDateTime updatedAt = LocalDateTime.now();

    @OneToMany(
            mappedBy = "processDefinition",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    @OrderBy("stepOrder ASC")
    private List<ProcessStep> steps = new ArrayList<>();

    public void addStep(ProcessStep step) {
        step.setProcessDefinition(this);
        steps.add(step);
    }
}