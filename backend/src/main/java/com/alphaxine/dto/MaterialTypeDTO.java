package com.alphaxine.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MaterialTypeDTO {
    private Long id;
    private String typeName;
    private String description;
    private Boolean isActive;
}
