package com.bank.callcenter.controller;

import com.bank.callcenter.entity.ProcessDefinition;
import com.bank.callcenter.service.ProcessDefinitionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/operation/processes")
@RequiredArgsConstructor
public class ProcessDefinitionController {

    private final ProcessDefinitionService processService;

    @GetMapping
    public ResponseEntity<List<ProcessDefinition>> getAllProcesses() {
        return ResponseEntity.ok(
                processService.getAllProcesses()
        );
    }

    @GetMapping("/{processId}")
    public ResponseEntity<ProcessDefinition> getProcessById(
            @PathVariable Integer processId) {

        return ResponseEntity.ok(
                processService.getProcessById(processId)
        );
    }

    @PostMapping
    public ResponseEntity<ProcessDefinition> createProcess(
            @RequestBody Map<String, Object> processData,
            Authentication authentication) {

        return ResponseEntity.ok(
                processService.createProcess(
                        processData,
                        authentication.getName()
                )
        );
    }

    @PostMapping("/{processId}/steps")
    public ResponseEntity<ProcessDefinition> addStep(
            @PathVariable Integer processId,
            @RequestBody Map<String, Object> stepData) {

        return ResponseEntity.ok(
                processService.addStep(processId, stepData)
        );
    }

    @PutMapping("/{processId}/active")
    public ResponseEntity<ProcessDefinition> updateActiveStatus(
            @PathVariable Integer processId,
            @RequestParam Boolean active) {

        return ResponseEntity.ok(
                processService.updateActiveStatus(processId, active)
        );
    }
}