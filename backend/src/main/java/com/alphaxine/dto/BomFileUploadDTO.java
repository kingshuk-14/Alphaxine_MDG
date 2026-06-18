package com.alphaxine.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BomFileUploadDTO {
    private Long id;
    private Long uploadRequestId;
    private String fileName;
    private String fileType;
    private Long fileSize;
    private Long redmineFileId;
    private String redmineUrl;
    private String uploadedBy;

    // ── NEW: which BOM template was selected for this upload (Phase 3 / 4A) ──
    private Long templateId;

    private LocalDateTime createdAt;
}