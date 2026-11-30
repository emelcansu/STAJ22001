package com.bank.callcenter.service;

import com.bank.callcenter.entity.ProcessDefinition;

import java.util.List;
import java.util.Map;

public interface ProcessDefinitionService {

    List<ProcessDefinition> getAllProcesses();

    ProcessDefinition getProcessById(Integer processId);

    ProcessDefinition createProcess(
            Map<String, Object> processData,
            String creatorUsername
    );

    ProcessDefinition addStep(
            Integer processId,
            Map<String, Object> stepData
    );

    ProcessDefinition updateActiveStatus(
            Integer processId,
            Boolean active
    );
}