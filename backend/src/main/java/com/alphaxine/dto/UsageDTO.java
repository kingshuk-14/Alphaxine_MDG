package com.alphaxine.dto;

public class UsageDTO {
    private Long id;
    private String usageCode;
    private String usageName;
    private String description;

    // Constructors
    public UsageDTO() {}

    public UsageDTO(Long id, String usageCode, String usageName, String description) {
        this.id = id;
        this.usageCode = usageCode;
        this.usageName = usageName;
        this.description = description;
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getUsageCode() {
        return usageCode;
    }

    public void setUsageCode(String usageCode) {
        this.usageCode = usageCode;
    }

    public String getUsageName() {
        return usageName;
    }

    public void setUsageName(String usageName) {
        this.usageName = usageName;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }
}
