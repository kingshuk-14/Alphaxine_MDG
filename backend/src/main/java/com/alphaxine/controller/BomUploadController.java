package com.alphaxine.controller;

import com.alphaxine.dto.BomUploadRequestDTO;
import com.alphaxine.dto.BomFileUploadDTO;
import com.alphaxine.service.BomUploadService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/bom/uploads")
public class BomUploadController {

    @Autowired
    private BomUploadService bomUploadService;

    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
        "application/pdf",
        "text/csv",
        "application/csv",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    );

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of(
        ".pdf", ".csv", ".xlsx", ".docx"
    );

    private static final long MAX_FILE_SIZE = 25 * 1024 * 1024; // 25MB per SRS

    // ── Create upload request (unchanged) ────────────────────────────────────
    @PostMapping
    public ResponseEntity<?> createUploadRequest(
        @RequestParam(value = "description", required = false) String description,
        @RequestParam(value = "requestedBy", defaultValue = "System") String requestedBy
    ) {
        try {
            BomUploadRequestDTO request = bomUploadService.createUploadRequest(description, requestedBy);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "data", request,
                "id", request.getId(),
                "requestId", request.getRequestId()
            ));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of(
                "success", false,
                "message", "Error creating upload request: " + e.getMessage()
            ));
        }
    }

    @GetMapping
    public ResponseEntity<?> getAllUploadRequests() {
        try {
            List<BomUploadRequestDTO> requests = bomUploadService.getAllUploadRequests();
            return ResponseEntity.ok(Map.of("success", true, "data", requests, "total", requests.size()));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<?> getUploadRequestsByStatus(@PathVariable String status) {
        try {
            List<BomUploadRequestDTO> requests = bomUploadService.getUploadRequestsByStatus(status);
            return ResponseEntity.ok(Map.of("success", true, "data", requests, "total", requests.size()));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @GetMapping("/pending")
    public ResponseEntity<?> getPendingUploadRequests() {
        try {
            List<BomUploadRequestDTO> requests = bomUploadService.getUploadRequestsByStatus("PENDING");
            return ResponseEntity.ok(Map.of("success", true, "data", requests, "total", requests.size()));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @GetMapping("/all-files")
    public ResponseEntity<?> getAllUploadedFiles() {
        try {
            List<BomFileUploadDTO> files = bomUploadService.getAllUploadedFiles();
            return ResponseEntity.ok(Map.of("success", true, "data", files, "total", files.size()));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getUploadRequestDetails(@PathVariable Long id) {
        try {
            Map<String, Object> details = bomUploadService.getUploadRequestDetails(id);
            return ResponseEntity.ok(Map.of("success", true, "data", details));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    /**
     * Upload a file (PDF/CSV/XLSX/DOCX).
     * ── NEW: also accepts optional templateId — the BOM template the user
     *    selected before uploading, stored alongside the file record.
     */
    @PostMapping("/{id}/files")
    public ResponseEntity<?> uploadFile(
        @PathVariable Long id,
        @RequestParam("file") MultipartFile file,
        @RequestParam(value = "uploadedBy", defaultValue = "System") String uploadedBy,
        @RequestParam(value = "templateId", required = false) Long templateId   // ── NEW ──
    ) {
        try {
            if (file.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of(
                    "success", false, "message", "File is empty"));
            }
            if (!isValidFileType(file)) {
                return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", "Invalid file type. Supported formats: PDF, CSV, XLSX, DOCX"));
            }
            if (file.getSize() > MAX_FILE_SIZE) {
                return ResponseEntity.badRequest().body(Map.of(
                    "success", false, "message", "File size exceeds 25MB limit"));
            }

            System.out.println("[CONTROLLER] Uploading file: " + file.getOriginalFilename()
                + " | templateId: " + templateId + " | requestId: " + id);

            // Pass templateId to service
            BomFileUploadDTO uploadedFile = bomUploadService.uploadFile(id, file, uploadedBy, templateId);

            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "File uploaded successfully",
                "data", uploadedFile,
                "templateId", templateId != null ? templateId : ""
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", "Error uploading file: " + e.getMessage()
            ));
        }
    }

    @GetMapping("/{id}/files")
    public ResponseEntity<?> getUploadFiles(@PathVariable Long id) {
        try {
            List<BomFileUploadDTO> files = bomUploadService.getFilesByUploadRequest(id);
            return ResponseEntity.ok(Map.of("success", true, "data", files, "total", files.size()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @GetMapping("/files/{fileUploadId}/extraction")
    public ResponseEntity<?> getExtractionResult(@PathVariable Long fileUploadId) {
        try {
            Map<String, Object> result = bomUploadService.getExtractionResult(fileUploadId);
            return ResponseEntity.ok(Map.of("success", true, "data", result));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @PostMapping("/{id}/approve")
    public ResponseEntity<?> approveUploadRequest(
        @PathVariable Long id,
        @RequestParam(value = "approvalNotes", required = false) String approvalNotes
    ) {
        try {
            BomUploadRequestDTO request = bomUploadService.approveUploadRequest(id, approvalNotes);
            return ResponseEntity.ok(Map.of("success", true, "message", "Upload request approved", "data", request));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @PostMapping("/{id}/reject")
    public ResponseEntity<?> rejectUploadRequest(
        @PathVariable Long id,
        @RequestParam(value = "rejectionNotes", required = false) String rejectionNotes
    ) {
        try {
            BomUploadRequestDTO request = bomUploadService.rejectUploadRequest(id, rejectionNotes);
            return ResponseEntity.ok(Map.of("success", true, "message", "Upload request rejected", "data", request));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    private boolean isValidFileType(MultipartFile file) {
        String contentType = file.getContentType();
        String fileName    = file.getOriginalFilename();
        if (contentType != null && ALLOWED_CONTENT_TYPES.contains(contentType)) return true;
        if (fileName != null) {
            String lower = fileName.toLowerCase();
            return ALLOWED_EXTENSIONS.stream().anyMatch(lower::endsWith);
        }
        return false;
    }
}