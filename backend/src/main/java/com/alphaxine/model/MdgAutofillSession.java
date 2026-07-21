package com.alphaxine.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "mdg_autofill_session_v2")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MdgAutofillSession {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    @Column(name = "session_id", updatable = false, nullable = false, columnDefinition = "VARCHAR(36)")
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.VARCHAR)
    private UUID sessionId;

    @Column(name = "parse_id", nullable = false, columnDefinition = "VARCHAR(36)")
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.VARCHAR)
    private UUID parseId;

    @Column(name = "wizard_type", nullable = false)
    private String wizardType; // 'BOM', 'MATERIAL', 'VENDOR'

    @Column(name = "record_id")
    private Long recordId;

    @Column(name = "user_id", nullable = false)
    private String userId;

    @CreationTimestamp
    @Column(name = "initiated_at", nullable = false, updatable = false)
    private LocalDateTime initiatedAt;

    @Column(name = "completed_at")
    private LocalDateTime completedAt;

    @Column(name = "session_status")
    @Builder.Default
    private String sessionStatus = "ACTIVE";

    @Column(name = "mapped_data", columnDefinition = "LONGTEXT")
    private String mappedData; // JSON of mapped values

    @Column(name = "user_modifications", columnDefinition = "LONGTEXT")
    private String userModifications; // JSON of user modified values
}
