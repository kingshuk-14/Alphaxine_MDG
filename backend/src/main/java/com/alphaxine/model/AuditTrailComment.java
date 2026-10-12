package com.alphaxine.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Data
@Entity
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "audit_trail_comments")
public class AuditTrailComment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "audit_trail_id", nullable = false)
    private Long auditTrailId;

    @Column(name = "comment_text", nullable = false, columnDefinition = "LONGTEXT")
    private String commentText;

    @Column(name = "author_name", nullable = false)
    private String authorName;

    @Column(name = "author_initials", length = 10)
    private String authorInitials;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}
