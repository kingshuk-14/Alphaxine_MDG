package com.alphaxine.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "erp_sync_log")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ErpSyncLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String entityType; // VENDOR or MATERIAL

    @Column(nullable = false)
    private Long entityId;

    @Column(nullable = false)
    private String syncDirection; // PUSH (Ahead) or PULL (Behind)

    @Column(nullable = false)
    private String status; // PENDING, SYNCED, FAILED

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
