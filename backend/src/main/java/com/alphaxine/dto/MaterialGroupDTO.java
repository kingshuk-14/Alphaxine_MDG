package com.alphaxine.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MaterialGroupDTO {
    private Long id;
    private String groupName;
    private String description;
    private Boolean isActive;
}
