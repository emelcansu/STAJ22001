package com.bank.callcenter.service;

import com.bank.callcenter.entity.ProcessDefinition;
import com.bank.callcenter.entity.ProcessStep;
import com.bank.callcenter.entity.User;
import com.bank.callcenter.repository.ProcessDefinitionRepository;
import com.bank.callcenter.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class ProcessDefinitionServiceImpl
        implements ProcessDefinitionService {

    private static final Set<String> WORKFLOW_TYPES =
            Set.of("AGENT_ACTION", "OPERATION_REVIEW");

    private static final Set<String> ACTION_CODES =
            Set.of(
                    "NONE",
                    "UNBLOCK_DIGITAL_BANKING",
                    "SEND_TO_OPERATION"
            );

    private static final Set<String> STEP_TYPES =
            Set.of(
                    "CHECKBOX",
                    "TEXT",
                    "NUMBER",
                    "SMS",
                    "INFO",
                    "SELECT"
            );

    private final ProcessDefinitionRepository processRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional(readOnly = true)
    public List<ProcessDefinition> getAllProcesses() {
        return processRepository.findAllByOrderByCategoryAscNameAsc();
    }

    @Override
    @Transactional(readOnly = true)
    public ProcessDefinition getProcessById(Integer processId) {
        return findProcess(processId);
    }

    @Override
    @Transactional
    public ProcessDefinition createProcess(
            Map<String, Object> processData,
            String creatorUsername) {

        String name = requiredText(processData, "name");
        String category = requiredText(processData, "category");
        String description = optionalText(processData, "description");
        String workflowType = normalizedRequiredText(
                processData,
                "workflowType"
        );

        if (!WORKFLOW_TYPES.contains(workflowType)) {
            throw badRequest("Geçersiz işlem akışı.");
        }

        String defaultActionCode = "OPERATION_REVIEW".equals(workflowType)
                ? "SEND_TO_OPERATION"
                : "NONE";

        String actionCode = normalizedOptionalText(
                processData,
                "actionCode",
                defaultActionCode
        );

        if (!ACTION_CODES.contains(actionCode)) {
            throw badRequest("Geçersiz işlem aksiyon kodu.");
        }

        if (processRepository.existsByNameIgnoreCase(name)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Bu isimde bir işlem zaten bulunuyor."
            );
        }

        User creator = userRepository
                .findByUsername(creatorUsername)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "İşlemi oluşturan kullanıcı bulunamadı."
                ));

        ProcessDefinition process = new ProcessDefinition();
        process.setName(name);
        process.setCategory(category);
        process.setDescription(description);
        process.setWorkflowType(workflowType);
        process.setActionCode(actionCode);
        process.setIsActive(true);
        process.setCreatedBy(creator);
        process.setCreatedAt(LocalDateTime.now());
        process.setUpdatedAt(LocalDateTime.now());

        Object rawSteps = processData.get("steps");

        if (rawSteps instanceof List<?> steps) {
            int order = 1;

            for (Object rawStep : steps) {
                if (!(rawStep instanceof Map<?, ?> stepMap)) {
                    throw badRequest("İşlem adımı formatı geçersiz.");
                }

                process.addStep(createStep(stepMap, order));
                order++;
            }
        }

        if (process.getSteps().isEmpty()) {
            throw badRequest("En az bir işlem adımı eklemelisiniz.");
        }

        return processRepository.save(process);
    }

    @Override
    @Transactional
    public ProcessDefinition addStep(
            Integer processId,
            Map<String, Object> stepData) {

        ProcessDefinition process = findProcess(processId);

        int nextOrder = process.getSteps()
                .stream()
                .map(ProcessStep::getStepOrder)
                .max(Integer::compareTo)
                .orElse(0) + 1;

        process.addStep(createStep(stepData, nextOrder));
        process.setUpdatedAt(LocalDateTime.now());

        return processRepository.save(process);
    }

    @Override
    @Transactional
    public ProcessDefinition updateActiveStatus(
            Integer processId,
            Boolean active) {

        if (active == null) {
            throw badRequest("Aktiflik durumu belirtilmelidir.");
        }

        ProcessDefinition process = findProcess(processId);
        process.setIsActive(active);
        process.setUpdatedAt(LocalDateTime.now());

        return processRepository.save(process);
    }

    private ProcessDefinition findProcess(Integer processId) {
        return processRepository
                .findByIdWithSteps(processId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "İşlem tanımı bulunamadı."
                ));
    }

    private ProcessStep createStep(
            Map<?, ?> stepData,
            Integer stepOrder) {

        String title = requiredText(stepData, "title");
        String instruction = optionalText(stepData, "instruction");
        String stepType = normalizedRequiredText(stepData, "stepType");
        String optionsText = optionalText(stepData, "optionsText");

        if (!STEP_TYPES.contains(stepType)) {
            throw badRequest("Geçersiz adım türü: " + stepType);
        }

        if ("SELECT".equals(stepType)
                && (optionsText == null || optionsText.isBlank())) {
            throw badRequest("Seçim adımı için seçenekler girilmelidir.");
        }

        ProcessStep step = new ProcessStep();
        step.setStepOrder(stepOrder);
        step.setTitle(title);
        step.setInstruction(instruction);
        step.setStepType(stepType);
        step.setOptionsText(optionsText);
        step.setIsRequired(booleanValue(stepData, "isRequired", true));

        return step;
    }

    private String requiredText(Map<?, ?> data, String fieldName) {
        Object rawValue = data.get(fieldName);

        if (rawValue == null || rawValue.toString().isBlank()) {
            throw badRequest(fieldName + " alanı zorunludur.");
        }

        return rawValue.toString().trim();
    }

    private String optionalText(Map<?, ?> data, String fieldName) {
        Object rawValue = data.get(fieldName);

        if (rawValue == null || rawValue.toString().isBlank()) {
            return null;
        }

        return rawValue.toString().trim();
    }

    private String normalizedRequiredText(
            Map<?, ?> data,
            String fieldName) {

        return requiredText(data, fieldName)
                .toUpperCase(Locale.ROOT);
    }

    private String normalizedOptionalText(
            Map<?, ?> data,
            String fieldName,
            String defaultValue) {

        String value = optionalText(data, fieldName);

        return value == null
                ? defaultValue
                : value.toUpperCase(Locale.ROOT);
    }

    private Boolean booleanValue(
            Map<?, ?> data,
            String fieldName,
            Boolean defaultValue) {

        Object rawValue = data.get(fieldName);

        return rawValue == null
                ? defaultValue
                : Boolean.valueOf(rawValue.toString());
    }

    private ResponseStatusException badRequest(String message) {
        return new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                message
        );
    }
}