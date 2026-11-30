package com.bank.callcenter.repository;

import com.bank.callcenter.entity.ProcessStep;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProcessStepRepository
        extends JpaRepository<ProcessStep, Integer> {

    List<ProcessStep>
    findByProcessDefinition_IdOrderByStepOrderAsc(
            Integer processDefinitionId
    );
}