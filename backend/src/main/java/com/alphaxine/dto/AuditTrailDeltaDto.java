package com.alphaxine.dto;

import lombok.Data;

@Data
public class AuditTrailDeltaDto {
    private Long id;
    private Long auditTrailId;
    private String fieldName;
    private String beforeValue;
    private String afterValue;
    private String impact;
}
