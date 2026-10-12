package com.alphaxine.dto;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class AuditTrailCommentDto {
    private Long id;
    private Long auditTrailId;
    private String commentText;
    private String authorName;
    private String authorInitials;
    private LocalDateTime createdAt;
}
