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
public class ParseResultDTO {
    private UUID documentId;
    private UUID parseId;
    private UUID sessionId;
    private String domain;
    private String filename;
    private int fieldsExtracted;
    private int fieldsMapped;
    private int fieldsRequiringManual;
    private int lowConfidenceFields;
    private double averageConfidence;
    private Map<String, ?> extractedData;
    private Map<String, Object> mappedData;
    private String mappingTemplate;
    private boolean autoFillAvailable;
    private String status;
}
