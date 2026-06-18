package com.alphaxine.model;

import jakarta.persistence.*;

@Entity
@Table(name = "bom_template_fields")
public class BomTemplateField {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "template_id", nullable = false)
    private BomTemplate bomTemplate;

    @Column(name = "field_name", nullable = false, length = 100)
    private String fieldName;

    // TEXT | NUMBER | DATE | BOOLEAN | DROPDOWN
    @Column(name = "field_type", nullable = false, length = 20)
    private String fieldType;

    @Column(name = "required", nullable = false)
    private Boolean required = false;

    @Column(name = "sort_order", nullable = false)
    private Integer sortOrder;

    // ── Getters & Setters ──────────────────────────────────────────────────

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public BomTemplate getBomTemplate() { return bomTemplate; }
    public void setBomTemplate(BomTemplate bomTemplate) { this.bomTemplate = bomTemplate; }

    public String getFieldName() { return fieldName; }
    public void setFieldName(String fieldName) { this.fieldName = fieldName; }

    public String getFieldType() { return fieldType; }
    public void setFieldType(String fieldType) { this.fieldType = fieldType; }

    public Boolean getRequired() { return required; }
    public void setRequired(Boolean required) { this.required = required; }

    public Integer getSortOrder() { return sortOrder; }
    public void setSortOrder(Integer sortOrder) { this.sortOrder = sortOrder; }
}
