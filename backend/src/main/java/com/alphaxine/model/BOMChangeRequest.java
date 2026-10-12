package com.alphaxine.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import com.alphaxine.config.JsonMapConverter;

@Entity
@Table(name = "bom_change_requests", indexes = {
    @Index(name = "idx_bcr_status", columnList = "status"),
    @Index(name = "idx_bcr_submitted_by", columnList = "submitted_by"),
    @Index(name = "idx_bcr_mat_stat", columnList = "material_id, status"),
    @Index(name = "idx_bcr_created_at", columnList = "created_at"),
    @Index(name = "idx_bcr_updated_at", columnList = "updated_at")
})
public class BOMChangeRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "request_id", unique = true, nullable = false)
    private String requestId;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "type", nullable = false)
    private String type;

    @Column(name = "due_date")
    private String dueDate;

    @Column(name = "priority")
    private String priority;

    @Column(name = "reason", columnDefinition = "TEXT")
    private String reason;

    @ManyToOne
    @JoinColumn(name = "part_id")
    private Part part;

    @ManyToOne
    @JoinColumn(name = "usage_id")
    private Usage usage;

    @ManyToOne
    @JoinColumn(name = "material_id")
    private Material material;

    @Column(name = "change_explanation", columnDefinition = "TEXT")
    private String changeExplanation;

    @Column(name = "unrecognized_notes", columnDefinition = "TEXT")
    private String unrecognizedNotes;

    @Column(name = "submitted_by", length = 100)
    private String submittedBy;

    @Column(name = "status", nullable = false)
    private String status;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @OneToMany(mappedBy = "bomChangeRequest", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<BOMComponent> components;

    @ManyToOne
    @JoinColumn(name = "template_id")
    private BomTemplate bomTemplate;

    @Convert(converter = JsonMapConverter.class)
    @Column(name = "dynamic_data", columnDefinition = "json")
    private Map<String, Object> dynamicData;

    @OneToMany(mappedBy = "bomChangeRequest", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<BomDynamicItem> dynamicItems;

    @Convert(converter = com.alphaxine.config.JsonListConverter.class)
    @Column(name = "custom_columns", columnDefinition = "json")
    private List<String> customColumns;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        status = "SUBMITTED";
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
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

    public Part getPart() {
        return part;
    }

    public void setPart(Part part) {
        this.part = part;
    }

    public Usage getUsage() {
        return usage;
    }

    public void setUsage(Usage usage) {
        this.usage = usage;
    }

    public Material getMaterial() {
        return material;
    }

    public void setMaterial(Material material) {
        this.material = material;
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

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public List<BOMComponent> getComponents() {
        return components;
    }

    public void setComponents(List<BOMComponent> components) {
        this.components = components;
    }

    public BomTemplate getBomTemplate() {
        return bomTemplate;
    }

    public void setBomTemplate(BomTemplate bomTemplate) {
        this.bomTemplate = bomTemplate;
    }

    public Map<String, Object> getDynamicData() {
        return dynamicData;
    }

    public void setDynamicData(Map<String, Object> dynamicData) {
        this.dynamicData = dynamicData;
    }

    public List<BomDynamicItem> getDynamicItems() {
        return dynamicItems;
    }

    public void setDynamicItems(List<BomDynamicItem> dynamicItems) {
        this.dynamicItems = dynamicItems;
    }

    public List<String> getCustomColumns() {
        return customColumns;
    }

    public void setCustomColumns(List<String> customColumns) {
        this.customColumns = customColumns;
    }
}
