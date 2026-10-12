package com.alphaxine.dto;

import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
public class AuditTrailDto {
    private Long id;
    private String requestId;
    private String requestType;
    private String currentStage;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<AuditTrailDeltaDto> deltas;
    private List<AuditTrailCommentDto> comments;
}
