package com.alphaxine.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UnitOfMeasureDTO {
    private Long id;
    private String uomCode;
    private String uomName;
    private String description;
    private Boolean isActive;
}
