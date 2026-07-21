package com.alphaxine.service;

import com.alphaxine.model.BomTemplate;
import com.alphaxine.model.TemplateField;
import com.alphaxine.repository.BomTemplateRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.Map;

@Service
public class DynamicValidationService {

    @Autowired
    private BomTemplateRepository templateRepository;

    public void validatePayload(Long templateId, Map<String, Object> payload, java.time.LocalDateTime recordCreatedAt) {
        if (templateId == null) {
            throw new IllegalArgumentException("Template ID is required for validation");
        }

        BomTemplate template = templateRepository.findById(templateId)
                .orElseThrow(() -> new IllegalArgumentException("Template not found with ID: " + templateId));

        if (!"ACTIVE".equals(template.getStatus())) {
            throw new IllegalStateException("Template is inactive and cannot be used");
        }

        for (TemplateField field : template.getFields()) {
            // Only validate fields that are currently active, OR
            // if we are validating an old record, we might theoretically want to validate inactive fields too.
            // But an inactive field shouldn't fail validation if it's missing in a new context.
            // Let's only enforce REQUIRED checks if the field is active, or if it was active when the record was created.
            // For simplicity and safety, we only enforce required checks on fields that are active.
            // Wait, the requirement says "older records shouldn't fail if a NEW field is added and marked required".
            
            String fieldName = field.getFieldName();
            Object value = payload != null ? payload.get(fieldName) : null;

            // Grandfathering logic: If the record is older than the field, the field is NOT required for this record.
            boolean isGrandfathered = recordCreatedAt != null 
                    && field.getCreatedAt() != null 
                    && recordCreatedAt.isBefore(field.getCreatedAt());
                    
            boolean isEffectivelyRequired = Boolean.TRUE.equals(field.getIsRequired()) 
                    && Boolean.TRUE.equals(field.getIsActive())
                    && !isGrandfathered;

            // Check if required
            if (isEffectivelyRequired && (value == null || String.valueOf(value).trim().isEmpty())) {
                throw new IllegalArgumentException("Field '" + fieldName + "' is required");
            }

            if (value != null && !String.valueOf(value).trim().isEmpty()) {
                validateDataType(field, value);
                // Regex and min/max limits could be checked here by parsing field.getValidationRules()
            }
        }
    }

    public void validatePayload(Long templateId, Map<String, Object> payload) {
        // Default to now (no grandfathering) if not specified
        validatePayload(templateId, payload, java.time.LocalDateTime.now());
    }

    private void validateDataType(TemplateField field, Object value) {
        String strValue = String.valueOf(value).trim();
        String dataType = field.getDataType();

        try {
            switch (dataType.toUpperCase()) {
                case "INTEGER":
                    Integer.parseInt(strValue);
                    break;
                case "DECIMAL":
                    Double.parseDouble(strValue);
                    break;
                case "BOOLEAN":
                    if (!strValue.equalsIgnoreCase("true") && !strValue.equalsIgnoreCase("false")) {
                        throw new IllegalArgumentException();
                    }
                    break;
                case "DATE":
                    LocalDate.parse(strValue);
                    break;
                case "STRING":
                case "DROPDOWN":
                    // String is always valid
                    break;
                default:
                    throw new IllegalArgumentException("Unknown data type: " + dataType);
            }
        } catch (DateTimeParseException | IllegalArgumentException e) {
            throw new IllegalArgumentException("Invalid format for field '" + field.getFieldName() + "'. Expected " + dataType);
        }
    }
}
