package com.alphaxine.dto;

public class BOMComponentDTO {
    private Long id;
    private String componentNumber;
    private String description;
    private Integer quantity;
    private String unitOfMeasure;

    // Constructors
    public BOMComponentDTO() {}

    public BOMComponentDTO(Long id, String componentNumber, String description, 
                          Integer quantity, String unitOfMeasure) {
        this.id = id;
        this.componentNumber = componentNumber;
        this.description = description;
        this.quantity = quantity;
        this.unitOfMeasure = unitOfMeasure;
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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
