package com.alphaxine.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AutoFillFieldStatus {
    private String fieldName;
    private Object extractedValue;
    private Object currentValue;
    private double confidence;
    private boolean requiresReview;
    private boolean isMandatory;
    private String warningMessage;
    private String wizardStage;
}
