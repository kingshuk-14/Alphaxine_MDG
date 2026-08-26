package com.alphaxine.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MaterialChangeRequestDTO {
    private Long id;
    private String requestId;
    private Long materialId;
    private String materialNumber;
    private String materialName;
    private Long materialTypeId;
    private String materialTypeName;
    private Long materialGroupId;
    private String materialGroupName;
    private Long unitOfMeasureId;
    private String unitOfMeasureName;
    private String description;
    private String reasonForChange;
    private String submittedBy;
    private String status;
}
