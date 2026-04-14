package com.alphaxine.dto;

public class PartDTO {
    private Long id;
    private String partNumber;
    private String partName;
    private String description;

    // Constructors
    public PartDTO() {}

    public PartDTO(Long id, String partNumber, String partName, String description) {
        this.id = id;
        this.partNumber = partNumber;
        this.partName = partName;
        this.description = description;
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getPartNumber() {
        return partNumber;
    }

    public void setPartNumber(String partNumber) {
        this.partNumber = partNumber;
    }

    public String getPartName() {
        return partName;
    }

    public void setPartName(String partName) {
        this.partName = partName;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }
}
