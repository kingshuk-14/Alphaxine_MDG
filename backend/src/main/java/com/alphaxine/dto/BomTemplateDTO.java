package com.alphaxine.dto;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

public class BomTemplateDTO {

    private Long id;
    private String templateName;
    private String description;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<BomTemplateFieldDTO> fields = new ArrayList<>();

    // ── Getters & Setters ──────────────────────────────────────────────────

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTemplateName() { return templateName; }
    public void setTemplateName(String templateName) { this.templateName = templateName; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    public List<BomTemplateFieldDTO> getFields() { return fields; }
    public void setFields(List<BomTemplateFieldDTO> fields) { this.fields = fields; }
}