package com.alphaxine.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.Map;
import com.alphaxine.config.JsonMapConverter;
import com.fasterxml.jackson.annotation.JsonBackReference;

@Entity
@Table(name = "bom_dynamic_items")
public class BomDynamicItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "bom_change_request_id", nullable = false)
    @JsonBackReference
    private BOMChangeRequest bomChangeRequest;

    @Convert(converter = JsonMapConverter.class)
    @Column(name = "item_data", columnDefinition = "json")
    private Map<String, Object> itemData;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public BOMChangeRequest getBomChangeRequest() {
        return bomChangeRequest;
    }

    public void setBomChangeRequest(BOMChangeRequest bomChangeRequest) {
        this.bomChangeRequest = bomChangeRequest;
    }

    public Map<String, Object> getItemData() {
        return itemData;
    }

    public void setItemData(Map<String, Object> itemData) {
        this.itemData = itemData;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
