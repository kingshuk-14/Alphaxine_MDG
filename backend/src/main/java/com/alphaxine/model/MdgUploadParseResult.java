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
@Table(name = "mdg_upload_parse_result_v2")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MdgUploadParseResult {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    @Column(name = "parse_id", updatable = false, nullable = false, columnDefinition = "VARCHAR(36)")
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.VARCHAR)
    private UUID parseId;

    @Column(name = "document_id", nullable = false, columnDefinition = "VARCHAR(36)")
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.VARCHAR)
    private UUID documentId;

    @Column(name = "domain", nullable = false)
    private String domain;

    @Column(name = "template_id")
    private String templateId;

    @Column(name = "fields_extracted")
    @Builder.Default
    private Integer fieldsExtracted = 0;

    @Column(name = "fields_mapped")
    @Builder.Default
    private Integer fieldsMapped = 0;

    @Column(name = "fields_manual")
    @Builder.Default
    private Integer fieldsManual = 0;

    @Column(name = "ocr_confidence")
    private Double ocrConfidence;

    @CreationTimestamp
    @Column(name = "parsed_at", nullable = false, updatable = false)
    private LocalDateTime parsedAt;

    @Column(name = "parse_status")
    @Builder.Default
    private String parseStatus = "PARSING";

    @Column(name = "raw_extracted_data", columnDefinition = "LONGTEXT")
    private String rawExtractedData; // Store JSON representation of extracted fields

    @Column(name = "error_details", columnDefinition = "LONGTEXT")
    private String errorDetails;
}
