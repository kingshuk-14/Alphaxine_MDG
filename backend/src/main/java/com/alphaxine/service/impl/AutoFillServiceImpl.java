package com.alphaxine.service.impl;

import com.alphaxine.dto.AutoFillFieldStatus;
import com.alphaxine.dto.AutoFillPreviewDTO;
import com.alphaxine.dto.AutoFillSessionDTO;
import com.alphaxine.model.MdgAutofillAudit;
import com.alphaxine.model.MdgAutofillSession;
import com.alphaxine.model.MdgUploadParseResult;
import com.alphaxine.repository.MdgAutofillAuditRepository;
import com.alphaxine.repository.MdgAutofillSessionRepository;
import com.alphaxine.repository.MdgUploadParseResultRepository;
import com.alphaxine.service.AutoFillService;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Slf4j
@Service
@RequiredArgsConstructor
public class AutoFillServiceImpl implements AutoFillService {

    private final MdgAutofillSessionRepository sessionRepository;
    private final MdgUploadParseResultRepository parseResultRepository;
    private final MdgAutofillAuditRepository auditRepository;
    private final ObjectMapper objectMapper;

    @Override
    @Transactional
    public AutoFillSessionDTO createAutoFillSession(UUID parseId, String domain, Map<String, Object> mappedData) {
        UUID sessionId = UUID.randomUUID();
        try {
            String jsonMapped = objectMapper.writeValueAsString(mappedData);
            MdgAutofillSession session = MdgAutofillSession.builder()
                    .sessionId(sessionId)
                    .parseId(parseId)
                    .wizardType(domain)
                    .userId("System User")
                    .sessionStatus("ACTIVE")
                    .mappedData(jsonMapped)
                    .build();

            MdgAutofillSession savedSession = sessionRepository.save(session);
            log.info("Created auto-fill session: {} for domain: {}", savedSession.getSessionId(), domain);

            return AutoFillSessionDTO.builder()
                    .sessionId(savedSession.getSessionId())
                    .domain(domain)
                    .parseId(parseId)
                    .build();
        } catch (Exception e) {
            log.error("Failed to create auto-fill session", e);
            throw new RuntimeException("Failed to create auto-fill session: " + e.getMessage(), e);
        }
    }

    @Override
    @Transactional
    public void updateUserModifications(UUID sessionId, Map<String, Object> userModifications) {
        MdgAutofillSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new IllegalArgumentException("Session not found: " + sessionId));

        try {
            Map<String, Object> existingModifications = new HashMap<>();
            if (session.getUserModifications() != null && !session.getUserModifications().isEmpty()) {
                existingModifications = objectMapper.readValue(
                        session.getUserModifications(), new TypeReference<Map<String, Object>>() {}
                );
            }
            if (userModifications != null) {
                existingModifications.putAll(userModifications);
            }
            session.setUserModifications(objectMapper.writeValueAsString(existingModifications));
            sessionRepository.save(session);
            log.info("Updated user modifications for session: {}", sessionId);
        } catch (Exception e) {
            log.error("Failed to update user modifications", e);
            throw new RuntimeException("Failed to update user modifications", e);
        }
    }

    @Override
    public String getWizardNavigationUrl(UUID sessionId, String domain) {
        return "/" + domain.toLowerCase() + "/create?session=" + sessionId;
    }

    @Override
    @Transactional
    public void completeSession(UUID sessionId, Long recordId) {
        MdgAutofillSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new IllegalArgumentException("Session not found: " + sessionId));

        session.setSessionStatus("COMPLETED");
        session.setCompletedAt(LocalDateTime.now());
        session.setRecordId(recordId);
        sessionRepository.save(session);
        log.info("Completed session: {} with record: {}", sessionId, recordId);
    }

    @Override
    @Transactional
    public void auditAutoFillAction(UUID sessionId, Map<String, Object> userModifications) {
        MdgAutofillSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new IllegalArgumentException("Session not found: " + sessionId));
        MdgUploadParseResult parseResult = parseResultRepository.findById(session.getParseId())
                .orElseThrow(() -> new IllegalArgumentException("Parse result not found for session: " + sessionId));

        try {
            Map<String, Object> mapped = objectMapper.readValue(
                    session.getMappedData(), new TypeReference<Map<String, Object>>() {}
            );

            // Audit the confirmation of the session
            MdgAutofillAudit generalAudit = MdgAutofillAudit.builder()
                    .documentId(parseResult.getDocumentId())
                    .sessionId(session.getSessionId())
                    .action("AUTOFILL_CONFIRMED")
                    .confidenceScore(parseResult.getOcrConfidence())
                    .changedBy(session.getUserId())
                    .source("Document Auto-Parse")
                    .build();
            auditRepository.save(generalAudit);

            // Audit individual fields that were modified
            if (userModifications != null && !userModifications.isEmpty()) {
                for (Map.Entry<String, Object> entry : userModifications.entrySet()) {
                    String fieldName = entry.getKey();
                    Object newValueObj = entry.getValue();
                    Object oldValueObj = mapped.get(fieldName);

                    String oldValue = oldValueObj != null ? objectMapper.writeValueAsString(oldValueObj) : "";
                    String newValue = newValueObj != null ? objectMapper.writeValueAsString(newValueObj) : "";

                    if (!oldValue.equals(newValue)) {
                        MdgAutofillAudit fieldAudit = MdgAutofillAudit.builder()
                                .documentId(parseResult.getDocumentId())
                                .sessionId(session.getSessionId())
                                .action("FIELD_MODIFIED")
                                .fieldName(fieldName)
                                .oldValue(oldValue)
                                .newValue(newValue)
                                .confidenceScore(1.0) // User manually set this, so high confidence
                                .changedBy(session.getUserId())
                                .source("User Override")
                                .build();
                        auditRepository.save(fieldAudit);
                    }
                }
            }
        } catch (Exception e) {
            log.error("Failed to audit auto-fill action", e);
        }
    }

    @Override
    public AutoFillPreviewDTO getAutoFillPreview(UUID sessionId) {
        MdgAutofillSession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new IllegalArgumentException("Session not found: " + sessionId));
        MdgUploadParseResult parseResult = parseResultRepository.findById(session.getParseId())
                .orElseThrow(() -> new IllegalArgumentException("Parse result not found for session: " + sessionId));

        try {
            Map<String, Object> mapped = objectMapper.readValue(
                    session.getMappedData(), new TypeReference<Map<String, Object>>() {}
            );
            Map<String, Object> modifications = new HashMap<>();
            if (session.getUserModifications() != null && !session.getUserModifications().isEmpty()) {
                modifications = objectMapper.readValue(
                        session.getUserModifications(), new TypeReference<Map<String, Object>>() {}
                );
            }

            Map<String, AutoFillFieldStatus> fieldsStatus = new LinkedHashMap<>();
            int autoFilled = 0;
            int manualRequired = 0;
            int lowConfidence = 0;

            // Merge values
            Set<String> allKeys = new HashSet<>(mapped.keySet());
            for (String key : allKeys) {
                Object originalValue = mapped.get(key);
                Object currentValue = modifications.containsKey(key) ? modifications.get(key) : originalValue;

                boolean hasValue = currentValue != null && !(currentValue instanceof String && ((String) currentValue).trim().isEmpty());
                double confidence = hasValue ? 0.90 : 0.0;
                boolean requiresReview = !hasValue;

                if (!hasValue) {
                    manualRequired++;
                } else {
                    autoFilled++;
                }

                AutoFillFieldStatus status = AutoFillFieldStatus.builder()
                        .fieldName(key)
                        .extractedValue(originalValue)
                        .currentValue(currentValue)
                        .confidence(confidence)
                        .requiresReview(requiresReview)
                        .isMandatory(key.equals("materialNumber") || key.equals("description"))
                        .wizardStage(key.equals("materialNumber") || key.equals("description") || key.equals("baseQuantity") || key.equals("unitOfMeasure") ? "general" : "reason")
                        .build();

                fieldsStatus.put(key, status);
            }

            return AutoFillPreviewDTO.builder()
                    .sessionId(sessionId)
                    .documentId(parseResult.getDocumentId())
                    .domain(session.getWizardType())
                    .fields(fieldsStatus)
                    .totalFields(fieldsStatus.size())
                    .autoFilledCount(autoFilled)
                    .manualRequiredCount(manualRequired)
                    .lowConfidenceCount(lowConfidence)
                    .overallConfidence(parseResult.getOcrConfidence() != null ? parseResult.getOcrConfidence() : 0.85)
                    .canProceed(true)
                    .nextWizardStage("general")
                    .message("Preview loaded successfully")
                    .build();

        } catch (Exception e) {
            log.error("Failed to load auto-fill preview", e);
            throw new RuntimeException("Failed to load auto-fill preview: " + e.getMessage(), e);
        }
    }

    @Override
    @Transactional
    public void updateFieldValue(UUID sessionId, String fieldName, Object newValue) {
        updateUserModifications(sessionId, Map.of(fieldName, newValue));
    }
}
