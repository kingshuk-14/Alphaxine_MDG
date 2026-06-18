package com.alphaxine.dto;

public class BomExtractedFieldValueDTO {

    private Long id;
    private Long templateFieldId;
    private String fieldName;
    private String fieldType;
    private String extractedValue;
    private Integer matchConfidence;
    private String matchedLabel;
    private boolean matched;

    // ── Getters & Setters ──────────────────────────────────────────────────

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getTemplateFieldId() { return templateFieldId; }
    public void setTemplateFieldId(Long templateFieldId) { this.templateFieldId = templateFieldId; }

    public String getFieldName() { return fieldName; }
    public void setFieldName(String fieldName) { this.fieldName = fieldName; }

    public String getFieldType() { return fieldType; }
    public void setFieldType(String fieldType) { this.fieldType = fieldType; }

    public String getExtractedValue() { return extractedValue; }
    public void setExtractedValue(String extractedValue) { this.extractedValue = extractedValue; }

    public Integer getMatchConfidence() { return matchConfidence; }
    public void setMatchConfidence(Integer matchConfidence) { this.matchConfidence = matchConfidence; }

    public String getMatchedLabel() { return matchedLabel; }
    public void setMatchedLabel(String matchedLabel) { this.matchedLabel = matchedLabel; }

    public boolean isMatched() { return matched; }
    public void setMatched(boolean matched) { this.matched = matched; }
}
