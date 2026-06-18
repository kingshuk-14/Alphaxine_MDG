package com.alphaxine.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;
import java.time.LocalDateTime;

@Entity
@Table(name = "bom_file_uploads")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BomFileUpload {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "upload_request_id", nullable = false)
    private Long uploadRequestId;

    @Column(name = "file_name", nullable = false)
    private String fileName;

    @Column(name = "file_type")
    private String fileType;

    @Column(name = "file_size")
    private Long fileSize;

    @Column(name = "redmine_file_id")
    private Long redmineFileId;

    @Column(name = "redmine_url", columnDefinition = "LONGTEXT")
    private String redmineUrl;

    @Column(name = "uploaded_by")
    private String uploadedBy;

    // ── NEW: which BOM template was selected when this file was uploaded ──
    @Column(name = "template_id")
    private Long templateId;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
}