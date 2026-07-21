package com.alphaxine.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import com.alphaxine.config.JsonMapConverter;

@Entity
@Table(name = "bom_records")
public class BOMRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "material_id")
    private Material material;

    @ManyToOne
    @JoinColumn(name = "part_id")
    private Part part;

    @ManyToOne
    @JoinColumn(name = "usage_id")
    private Usage usage;

    @Column(name = "version", nullable = false)
    private Integer version;

    @Column(name = "is_active", nullable = false)
    private Boolean isActive;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @OneToMany(mappedBy = "bomRecord", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<BOMRecordComponent> components;

    @ManyToOne
    @JoinColumn(name = "template_id")
    private BomTemplate bomTemplate;

    @Convert(converter = JsonMapConverter.class)
    @Column(name = "dynamic_data", columnDefinition = "json")
    private Map<String, Object> dynamicData;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        if (isActive == null) {
            isActive = true;
        }
        if (version == null) {
            version = 1;
        }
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

    public Material getMaterial() {
        return material;
    }

    public void setMaterial(Material material) {
        this.material = material;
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

    public Integer getVersion() {
        return version;
    }

    public void setVersion(Integer version) {
        this.version = version;
    }

    public Boolean getIsActive() {
        return isActive;
    }

    public void setIsActive(Boolean isActive) {
        this.isActive = isActive;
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

    public List<BOMRecordComponent> getComponents() {
        return components;
    }

    public void setComponents(List<BOMRecordComponent> components) {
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
}
