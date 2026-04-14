package com.alphaxine.model;

import jakarta.persistence.*;

@Entity
@Table(name = "bom_components")
public class BOMComponent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "bom_change_request_id", nullable = false)
    private BOMChangeRequest bomChangeRequest;

    @Column(name = "component_number")
    private String componentNumber;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "quantity")
    private Integer quantity;

    @Column(name = "unit_of_measure")
    private String unitOfMeasure;

    // Getters and Setters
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

    public String getComponentNumber() {
        return componentNumber;
    }

    public void setComponentNumber(String componentNumber) {
        this.componentNumber = componentNumber;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }

    public String getUnitOfMeasure() {
        return unitOfMeasure;
    }

    public void setUnitOfMeasure(String unitOfMeasure) {
        this.unitOfMeasure = unitOfMeasure;
    }
}
