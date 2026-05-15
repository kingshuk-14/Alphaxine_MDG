package com.alphaxine.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import java.time.LocalDateTime;

@Entity
@Table(name = "bom_upload_requests")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BomUploadRequest {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "request_id", nullable = false, unique = true)
    private String requestId;

    @Column(name = "description", columnDefinition = "LONGTEXT")
    private String description;

    @Column(name = "requested_by")
    private String requestedBy;

    @Column(name = "status", nullable = false)
    private String status;

    @Column(name = "approval_notes", columnDefinition = "LONGTEXT")
    private String approvalNotes;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;
}
