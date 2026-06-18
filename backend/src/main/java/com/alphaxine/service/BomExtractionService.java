package com.alphaxine.service;

import com.alphaxine.dto.BomExtractedFieldValueDTO;
import com.alphaxine.model.BomExtractedFieldValue;
import com.alphaxine.model.BomTemplate;
import com.alphaxine.model.BomTemplateField;
import com.alphaxine.repository.BomExtractedFieldValueRepository;
import com.alphaxine.repository.BomTemplateRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Orchestrates Phase 4A: "File uploaded → OCR maps file text to template fields only
 * → Only template fields saved, no null/empty values."
 */
@Service
public class BomExtractionService {

    @Autowired
    private PdfTextExtractionService pdfTextExtractionService;

    @Autowired
    private FieldMappingService fieldMappingService;

    @Autowired
    private BomTemplateRepository bomTemplateRepository;

    @Autowired
    private BomExtractedFieldValueRepository extractedFieldValueRepository;

    /**
     * Runs the full extraction pipeline for a single uploaded file against a chosen template.
     * Only fields that were successfully matched (above confidence threshold) and have a
     * non-blank extracted value are persisted — guaranteeing no null/empty rows are saved.
     *
     * @return the list of saved BomExtractedFieldValue rows (only matched + non-empty ones)
     */
    public List<BomExtractedFieldValue> extractAndMap(Long fileUploadId, Long templateId, MultipartFile file) {
        List<BomExtractedFieldValue> saved = new ArrayList<>();

        if (templateId == null) {
            // No template selected — nothing to map against (Phase 3 made template optional)
            return saved;
        }

        BomTemplate template = bomTemplateRepository.findById(templateId).orElse(null);
        if (template == null || template.getFields() == null || template.getFields().isEmpty()) {
            return saved;
        }

        // Only attempt OCR/text extraction for PDF files
        String contentType = file.getContentType();
        boolean isPdf = (contentType != null && contentType.equals("application/pdf"))
                || (file.getOriginalFilename() != null && file.getOriginalFilename().toLowerCase().endsWith(".pdf"));

        if (!isPdf) {
            return saved; // CSV/XLSX/DOCX handled by a separate path (not part of Phase 4A scope)
        }

        String rawText;
        try {
            rawText = pdfTextExtractionService.extractText(file);
        } catch (Exception e) {
            System.out.println("[EXTRACTION] Failed to extract PDF text: " + e.getMessage());
            return saved;
        }

        if (rawText == null || rawText.isBlank()) {
            System.out.println("[EXTRACTION] No extractable text found (possibly a scanned/image-only PDF).");
            return saved;
        }

        List<BomTemplateField> templateFields = template.getFields();
        List<FieldMappingService.FieldMatchResult> matches =
                fieldMappingService.mapFieldsToValues(templateFields, rawText);

        for (FieldMappingService.FieldMatchResult match : matches) {
            // Skip anything unmatched or with a blank value — guarantees no null/empty saved rows
            if (match.matchedLabel == null || match.extractedValue == null || match.extractedValue.isBlank()) {
                continue;
            }

            BomExtractedFieldValue entity = new BomExtractedFieldValue();
            entity.setFileUploadId(fileUploadId);
            entity.setTemplateId(templateId);
            entity.setTemplateFieldId(match.field.getId());
            entity.setFieldName(match.field.getFieldName());
            entity.setFieldType(match.field.getFieldType());
            entity.setExtractedValue(match.extractedValue);
            entity.setMatchConfidence(match.confidence);
            entity.setMatchedLabel(match.matchedLabel);
            entity.setCreatedAt(LocalDateTime.now());

            saved.add(extractedFieldValueRepository.save(entity));
        }

        System.out.println("[EXTRACTION] Mapped " + saved.size() + " / " + templateFields.size()
                + " template fields for fileUploadId=" + fileUploadId);

        return saved;
    }

    /**
     * Returns extracted values for a file, including unmatched template fields as empty rows
     * so the frontend can show the full picture (matched + unmatched).
     */
    public List<BomExtractedFieldValueDTO> getExtractedValues(Long fileUploadId, Long templateId) {
        List<BomExtractedFieldValue> savedValues = extractedFieldValueRepository.findByFileUploadId(fileUploadId);

        List<BomExtractedFieldValueDTO> result = savedValues.stream().map(v -> {
            BomExtractedFieldValueDTO dto = new BomExtractedFieldValueDTO();
            dto.setId(v.getId());
            dto.setTemplateFieldId(v.getTemplateFieldId());
            dto.setFieldName(v.getFieldName());
            dto.setFieldType(v.getFieldType());
            dto.setExtractedValue(v.getExtractedValue());
            dto.setMatchConfidence(v.getMatchConfidence());
            dto.setMatchedLabel(v.getMatchedLabel());
            dto.setMatched(true);
            return dto;
        }).collect(Collectors.toList());

        // Include template fields that were NOT matched, so the user sees what's missing
        if (templateId != null) {
            BomTemplate template = bomTemplateRepository.findById(templateId).orElse(null);
            if (template != null && template.getFields() != null) {
                List<Long> matchedFieldIds = result.stream()
                        .map(BomExtractedFieldValueDTO::getTemplateFieldId)
                        .collect(Collectors.toList());

                for (BomTemplateField field : template.getFields()) {
                    if (!matchedFieldIds.contains(field.getId())) {
                        BomExtractedFieldValueDTO dto = new BomExtractedFieldValueDTO();
                        dto.setTemplateFieldId(field.getId());
                        dto.setFieldName(field.getFieldName());
                        dto.setFieldType(field.getFieldType());
                        dto.setMatched(false);
                        result.add(dto);
                    }
                }
            }
        }

        return result;
    }
}
