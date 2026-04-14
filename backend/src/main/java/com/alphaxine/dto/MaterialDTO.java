package com.alphaxine.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MaterialDTO {
    private Long id;
    private String materialCode;
    private String materialName;
    private String description;
    private Long materialTypeId;
    private String materialTypeName;
    private Long materialGroupId;
    private String materialGroupName;
    private Long unitOfMeasureId;
    private String unitOfMeasureName;
    private Boolean isActive;
}
