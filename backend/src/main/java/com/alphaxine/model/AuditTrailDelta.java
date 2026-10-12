package com.alphaxine.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Entity
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "audit_trail_deltas")
public class AuditTrailDelta {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "audit_trail_id", nullable = false)
    private Long auditTrailId;

    @Column(name = "field_name", nullable = false)
    private String fieldName;

    @Column(name = "before_value", columnDefinition = "LONGTEXT")
    private String beforeValue;

    @Column(name = "after_value", columnDefinition = "LONGTEXT")
    private String afterValue;

    @Column(name = "impact")
    private String impact;
}
