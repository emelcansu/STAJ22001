package com.bank.callcenter.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(
        name = "ProcessSteps",
        uniqueConstraints = @UniqueConstraint(
                name = "UQ_ProcessSteps_Process_Order",
                columnNames = {"ProcessDefinitionID", "StepOrder"}
        )
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ProcessStep {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "Id")
    private Integer id;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ProcessDefinitionID", nullable = false)
    private ProcessDefinition processDefinition;

    @Column(name = "StepOrder", nullable = false)
    private Integer stepOrder;

    @Column(name = "Title", nullable = false, length = 120)
    private String title;

    @Column(name = "Instruction", length = 500)
    private String instruction;

    @Column(name = "StepType", nullable = false, length = 30)
    private String stepType;

    @Column(name = "OptionsText", length = 1000)
    private String optionsText;

    @Column(name = "IsRequired", nullable = false)
    private Boolean isRequired = true;
}