package com.alphaxine.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "bom_extracted_field_values")
public class BomExtractedFieldValue {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "file_upload_id", nullable = false)
    private Long fileUploadId;

    @Column(name = "template_id", nullable = false)
    private Long templateId;

    @Column(name = "template_field_id", nullable = false)
    private Long templateFieldId;

    @Column(name = "field_name", nullable = false, length = 100)
    private String fieldName;

    @Column(name = "field_type", length = 20)
    private String fieldType;

    @Column(name = "extracted_value", columnDefinition = "TEXT")
    private String extractedValue;

    // How confident the fuzzy matcher was that the OCR label maps to this field (0-100)
    @Column(name = "match_confidence")
    private Integer matchConfidence;

    // The raw label text found in the PDF that was matched to this field
    @Column(name = "matched_label", length = 255)
    private String matchedLabel;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    // ── Getters & Setters ──────────────────────────────────────────────────

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getFileUploadId() { return fileUploadId; }
    public void setFileUploadId(Long fileUploadId) { this.fileUploadId = fileUploadId; }

    public Long getTemplateId() { return templateId; }
    public void setTemplateId(Long templateId) { this.templateId = templateId; }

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

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
