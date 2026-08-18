package com.alphaxine.controller;

import com.alphaxine.dto.AutoFillFieldStatus;
import com.alphaxine.dto.AutoFillPreviewDTO;
import com.alphaxine.dto.AutoFillSessionDTO;
import com.alphaxine.dto.ParseResultDTO;
import com.alphaxine.dto.UploadResponseDTO;
import com.alphaxine.model.MdgDocumentUpload;
import com.alphaxine.repository.MdgDocumentUploadRepository;
import com.alphaxine.service.AutoFillService;
import com.alphaxine.service.BomUploadService;
import com.alphaxine.service.DocumentStorageService;
import com.alphaxine.service.PDFParsingService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;
import java.util.UUID;

@Slf4j
@RestController
@RequestMapping("/api/enhanced-upload")
@RequiredArgsConstructor
public class EnhancedUploadController {

    private final PDFParsingService pdfParsingService;
    private final DocumentStorageService documentStorageService;
    private final AutoFillService autoFillService;
    private final BomUploadService bomUploadService;
    private final MdgDocumentUploadRepository mdgDocumentUploadRepository;

    /**
     * Upload and parse document with auto-fill support (CR-UPL-01, CR-UPL-02)
     */
    @PostMapping("/parse")
    public ResponseEntity<ParseResultDTO> uploadAndParse(
            @RequestParam("file") MultipartFile file,
            @RequestParam("domain") String domain, // BOM, MATERIAL, VENDOR
            @RequestParam(value = "templateId", required = false) String templateId) {
        
        log.info("Enhanced upload request: file={}, domain={}", file.getOriginalFilename(), domain);
        
        try {
            // Step 1: Validate file
            validateFile(file);
            
            // Step 2: Store document locally and in Redmine
            UUID documentId = documentStorageService.storeDocument(file, domain);

            // Step 2b: Also push file to Redmine for persistent storage
            try {
                String redmineUrl = bomUploadService.storeFileInRedmine(file);
                // Update the document record with the Redmine URL
                mdgDocumentUploadRepository.findById(documentId).ifPresent(doc -> {
                    doc.setRedmineUrl(redmineUrl);
                    mdgDocumentUploadRepository.save(doc);
                });
                log.info("File stored in Redmine: {}", redmineUrl);
            } catch (Exception redmineEx) {
                log.warn("Redmine upload failed (non-fatal): {}", redmineEx.getMessage());
            }
            
            // Step 3: Parse PDF and extract data
            PDFParsingService.ParseResult parseResult = pdfParsingService.parsePDF(file, domain, templateId);
            
            // Step 4: Store parse results in SQL Server
            UUID parseId = documentStorageService.storeParseResult(documentId, parseResult, templateId);
            
            // Step 5: Create auto-fill session
            AutoFillSessionDTO session = autoFillService.createAutoFillSession(
                parseId, domain, parseResult.getMappedData()
            );
            
            // Step 6: Build response
            ParseResultDTO response = ParseResultDTO.builder()
                .documentId(documentId)
                .parseId(parseId)
                .sessionId(session.getSessionId())
                .domain(domain)
                .filename(file.getOriginalFilename())
                .fieldsExtracted(parseResult.getFieldsExtracted())
                .fieldsMapped(parseResult.getFieldsMapped())
                .fieldsRequiringManual(parseResult.getFieldsManual())
                .lowConfidenceFields(parseResult.getLowConfidenceFields())
                .averageConfidence(parseResult.getAverageConfidence())
                .extractedData(parseResult.getExtractedData())
                .mappedData(parseResult.getMappedData())
                .mappingTemplate(templateId)
                .autoFillAvailable(parseResult.getFieldsMapped() > 0)
                .status("PARSING_COMPLETE")
                .build();
            
            // Log audit (CR-UPL-07)
            log.info("Auto-parse completed: document={}, fields={}/{} mapped with {:.2f}% confidence",
                documentId, parseResult.getFieldsMapped(), parseResult.getFieldsExtracted(),
                parseResult.getAverageConfidence() * 100);
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            log.error("Failed to process upload", e);
            return ResponseEntity.internalServerError().build();
        }
    }
    
    /**
     * Confirm auto-fill and navigate to wizard (CR-UPL-03, CR-UPL-04)
     */
    @PostMapping("/confirm-autofill")
    public ResponseEntity<Map<String, Object>> confirmAutoFill(
            @RequestBody AutoFillConfirmRequest request) {
        
        log.info("Confirming auto-fill for session: {}", request.getSessionId());
        
        try {
            // Update session with user modifications
            if (request.getUserModifications() != null && !request.getUserModifications().isEmpty()) {
                autoFillService.updateUserModifications(
                    request.getSessionId(), 
                    request.getUserModifications()
                );
            }
            
            // Get wizard navigation target
            String wizardUrl = autoFillService.getWizardNavigationUrl(
                request.getSessionId(),
                request.getDomain().toLowerCase()
            );
            
            // Mark session as completed
            autoFillService.completeSession(request.getSessionId(), request.getRecordId());
            
            // Audit auto-fill action (CR-UPL-07)
            autoFillService.auditAutoFillAction(
                request.getSessionId(),
                request.getUserModifications()
            );
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "wizardUrl", wizardUrl,
                "sessionId", request.getSessionId(),
                "message", "Auto-fill confirmed. Redirecting to wizard."
            ));
            
        } catch (Exception e) {
            log.error("Failed to confirm auto-fill", e);
            return ResponseEntity.internalServerError().build();
        }
    }
    
    /**
     * Get auto-fill preview for review (Shows fields before confirmation)
     */
    @GetMapping("/preview/{sessionId}")
    public ResponseEntity<?> getAutoFillPreview(@PathVariable UUID sessionId) {
        try {
            AutoFillPreviewDTO preview = autoFillService.getAutoFillPreview(sessionId);
            return ResponseEntity.ok(preview);
        } catch (IllegalArgumentException e) {
            log.warn("Preview request for missing session: {}", sessionId);
            return ResponseEntity.status(404).body(Map.of(
                "error", true,
                "message", e.getMessage()
            ));
        } catch (Exception e) {
            log.error("Failed to load preview for session: {}", sessionId, e);
            return ResponseEntity.internalServerError().body(Map.of(
                "error", true,
                "message", "Failed to load preview: " + e.getMessage()
            ));
        }
    }
    
    /**
     * Update specific field value during review
     */
    @PatchMapping("/update-field")
    public ResponseEntity<Void> updateFieldValue(
            @RequestParam UUID sessionId,
            @RequestParam String fieldName,
            @RequestBody Object newValue) {
        
        autoFillService.updateFieldValue(sessionId, fieldName, newValue);
        return ResponseEntity.ok().build();
    }
    
    /**
     * Get document by record ID
     */
    @GetMapping("/document-by-record/{recordId}")
    public ResponseEntity<org.springframework.core.io.Resource> getDocumentByRecordId(@PathVariable Long recordId) {
        try {
            java.nio.file.Path filePath = documentStorageService.getDocumentFileByRecordId(recordId);
            if (filePath == null) {
                return ResponseEntity.notFound().build();
            }
            
            org.springframework.core.io.Resource resource = new org.springframework.core.io.UrlResource(filePath.toUri());
            if (!resource.exists() || !resource.isReadable()) {
                return ResponseEntity.notFound().build();
            }
            
            return ResponseEntity.ok()
                    .contentType(org.springframework.http.MediaType.APPLICATION_PDF)
                    .header(org.springframework.http.HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"document.pdf\"")
                    .body(resource);
        } catch (Exception e) {
            log.error("Failed to load document for record: {}", recordId, e);
            return ResponseEntity.internalServerError().build();
        }
    }
    
    private void validateFile(MultipartFile file) {
        if (file.isEmpty()) {
            throw new IllegalArgumentException("File is empty");
        }
        
        String contentType = file.getContentType();
        if (contentType == null) {
            throw new IllegalArgumentException("Unsupported file type");
        }
        
        if (file.getSize() > 25 * 1024 * 1024) { // 25MB
            throw new IllegalArgumentException("File size exceeds 25MB limit");
        }
    }
    
    // Inner DTOs
    @lombok.Data
    public static class AutoFillConfirmRequest {
        private UUID sessionId;
        private String domain;
        private Long recordId;
        private Map<String, Object> userModifications;
    }
}
