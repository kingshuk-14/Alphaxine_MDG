package com.alphaxine.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AutoFillPreviewDTO {
    private UUID sessionId;
    private UUID documentId;
    private String domain;
    private Map<String, AutoFillFieldStatus> fields;
    private int totalFields;
    private int autoFilledCount;
    private int manualRequiredCount;
    private int lowConfidenceCount;
    private double overallConfidence;
    private boolean canProceed;
    private String nextWizardStage;
    private String message;
}
