package com.alphaxine.dto;

import java.util.List;
import java.util.Map;

public class BOMChangeRequestDTO {
    private Long id;
    private String requestId;
    private String description;
    private String type;
    private String dueDate;
    private String priority;
    private String reason;
    private Long partId;
    private String partName;
    private Long usageId;
    private String usageName;
    private Long materialId;
    private String materialName;
    private String changeExplanation;
    private String unrecognizedNotes;
    private String status;
    private Long templateId;
    private Map<String, Object> dynamicData;
    private List<Map<String, Object>> dynamicItems;
    private List<BOMComponentDTO> components;
    private List<String> customColumns;
    private String submittedBy;
    private String createdAt;

    // Constructors
    public BOMChangeRequestDTO() {}

    public BOMChangeRequestDTO(Long id, String requestId, String description, String type, 
                               String dueDate, String priority, String reason, String status) {
        this.id = id;
        this.requestId = requestId;
        this.description = description;
        this.type = type;
        this.dueDate = dueDate;
        this.priority = priority;
        this.reason = reason;
        this.status = status;
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getRequestId() {
        return requestId;
    }

    public void setRequestId(String requestId) {
        this.requestId = requestId;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getDueDate() {
        return dueDate;
    }

    public void setDueDate(String dueDate) {
        this.dueDate = dueDate;
    }

    public String getPriority() {
        return priority;
    }

    public void setPriority(String priority) {
        this.priority = priority;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }

    public Long getPartId() {
        return partId;
    }

    public void setPartId(Long partId) {
        this.partId = partId;
    }

    public String getPartName() {
        return partName;
    }

    public void setPartName(String partName) {
        this.partName = partName;
    }

    public Long getUsageId() {
        return usageId;
    }

    public void setUsageId(Long usageId) {
        this.usageId = usageId;
    }

    public String getUsageName() {
        return usageName;
    }

    public void setUsageName(String usageName) {
        this.usageName = usageName;
    }

    public Long getMaterialId() {
        return materialId;
    }

    public void setMaterialId(Long materialId) {
        this.materialId = materialId;
    }

    public String getMaterialName() {
        return materialName;
    }

    public void setMaterialName(String materialName) {
        this.materialName = materialName;
    }

    public String getChangeExplanation() {
        return changeExplanation;
    }

    public void setChangeExplanation(String changeExplanation) {
        this.changeExplanation = changeExplanation;
    }

    public String getUnrecognizedNotes() {
        return unrecognizedNotes;
    }

    public void setUnrecognizedNotes(String unrecognizedNotes) {
        this.unrecognizedNotes = unrecognizedNotes;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getSubmittedBy() {
        return submittedBy;
    }

    public void setSubmittedBy(String submittedBy) {
        this.submittedBy = submittedBy;
    }

    public List<BOMComponentDTO> getComponents() {
        return components;
    }

    public void setComponents(List<BOMComponentDTO> components) {
        this.components = components;
    }

    public Long getTemplateId() {
        return templateId;
    }

    public void setTemplateId(Long templateId) {
        this.templateId = templateId;
    }

    public Map<String, Object> getDynamicData() {
        return dynamicData;
    }

    public void setDynamicData(Map<String, Object> dynamicData) {
        this.dynamicData = dynamicData;
    }

    public List<Map<String, Object>> getDynamicItems() {
        return dynamicItems;
    }

    public void setDynamicItems(List<Map<String, Object>> dynamicItems) {
        this.dynamicItems = dynamicItems;
    }

    public List<String> getCustomColumns() {
        return customColumns;
    }

    public void setCustomColumns(List<String> customColumns) {
        this.customColumns = customColumns;
    }

    public String getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(String createdAt) {
        this.createdAt = createdAt;
    }
}
