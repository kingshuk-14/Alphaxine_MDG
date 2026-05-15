package com.alphaxine.controller;

import com.alphaxine.dto.BomUploadRequestDTO;
import com.alphaxine.dto.BomFileUploadDTO;
import com.alphaxine.service.BomUploadService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bom/uploads")
public class BomUploadController {

    @Autowired
    private BomUploadService bomUploadService;

    @PostMapping
    public ResponseEntity<?> createUploadRequest(
        @RequestParam(value = "description", required = false) String description,
        @RequestParam(value = "requestedBy", defaultValue = "System") String requestedBy
    ) {
        try {
            System.out.println("[CONTROLLER] Creating upload request. Description: " + description + ", User: " + requestedBy);
            BomUploadRequestDTO request = bomUploadService.createUploadRequest(description, requestedBy);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "data", request,
                "id", request.getId(),
                "requestId", request.getRequestId()
            ));
        } catch (Exception e) {
            System.out.println("[CONTROLLER] Error creating upload request: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of(
                "success", false,
                "message", "Error creating upload request: " + e.getMessage()
            ));
        }
    }

    @GetMapping
    public ResponseEntity<?> getAllUploadRequests() {
        try {
            System.out.println("[CONTROLLER] Fetching all upload requests");
            List<BomUploadRequestDTO> requests = bomUploadService.getAllUploadRequests();
            return ResponseEntity.ok(Map.of(
                "success", true,
                "data", requests,
                "total", requests.size()
            ));
        } catch (Exception e) {
            System.out.println("[CONTROLLER] Error fetching requests: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of(
                "success", false,
                "message", "Error fetching requests: " + e.getMessage()
            ));
        }
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<?> getUploadRequestsByStatus(@PathVariable String status) {
        try {
            System.out.println("[CONTROLLER] Fetching requests with status: " + status);
            List<BomUploadRequestDTO> requests = bomUploadService.getUploadRequestsByStatus(status);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "status", status,
                "data", requests,
                "total", requests.size()
            ));
        } catch (Exception e) {
            System.out.println("[CONTROLLER] Error fetching " + status + " requests: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of(
                "success", false,
                "message", "Error fetching " + status + " requests: " + e.getMessage()
            ));
        }
    }

    @GetMapping("/pending")
    public ResponseEntity<?> getPendingUploadRequests() {
        try {
            System.out.println("[CONTROLLER] Fetching pending upload requests");
            List<BomUploadRequestDTO> requests = bomUploadService.getUploadRequestsByStatus("PENDING");
            return ResponseEntity.ok(Map.of(
                "success", true,
                "status", "PENDING",
                "data", requests,
                "total", requests.size()
            ));
        } catch (Exception e) {
            System.out.println("[CONTROLLER] Error fetching pending requests: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of(
                "success", false,
                "message", "Error fetching pending requests: " + e.getMessage()
            ));
        }
    }

    @GetMapping("/all-files")
    public ResponseEntity<?> getAllUploadedFiles() {
        try {
            System.out.println("[CONTROLLER] Fetching all uploaded files");
            List<BomFileUploadDTO> files = bomUploadService.getAllUploadedFiles();
            return ResponseEntity.ok(Map.of(
                "success", true,
                "data", files,
                "total", files.size()
            ));
        } catch (Exception e) {
            System.out.println("[CONTROLLER] Error fetching files: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of(
                "success", false,
                "message", "Error fetching files: " + e.getMessage()
            ));
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getUploadRequestDetails(@PathVariable Long id) {
        try {
            Map<String, Object> details = bomUploadService.getUploadRequestDetails(id);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "data", details
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", e.getMessage()
            ));
        }
    }

    @PostMapping("/{id}/files")
    public ResponseEntity<?> uploadFile(
        @PathVariable Long id,
        @RequestParam("file") MultipartFile file,
        @RequestParam(value = "uploadedBy", defaultValue = "System") String uploadedBy
    ) {
        try {
            if (file.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", "File is empty"
                ));
            }

            if (!isValidFileType(file)) {
                return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", "Invalid file type. Only PDF files are allowed"
                ));
            }

            if (file.getSize() > 10_485_760) { // 10MB limit
                return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "message", "File size exceeds 10MB limit"
                ));
            }

            BomFileUploadDTO uploadedFile = bomUploadService.uploadFile(id, file, uploadedBy);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "File uploaded successfully",
                "data", uploadedFile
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
            return ResponseEntity.ok(Map.of(
                "success", true,
                "uploadRequestId", id,
                "data", files,
                "total", files.size()
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", e.getMessage()
            ));
        }
    }

    @PostMapping("/{id}/approve")
    public ResponseEntity<?> approveUploadRequest(
        @PathVariable Long id,
        @RequestParam(value = "approvalNotes", required = false) String approvalNotes
    ) {
        try {
            BomUploadRequestDTO request = bomUploadService.approveUploadRequest(id, approvalNotes);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Upload request approved",
                "data", request
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", e.getMessage()
            ));
        }
    }

    @PostMapping("/{id}/reject")
    public ResponseEntity<?> rejectUploadRequest(
        @PathVariable Long id,
        @RequestParam(value = "rejectionNotes", required = false) String rejectionNotes
    ) {
        try {
            BomUploadRequestDTO request = bomUploadService.rejectUploadRequest(id, rejectionNotes);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Upload request rejected",
                "data", request
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "message", e.getMessage()
            ));
        }
    }

    private boolean isValidFileType(MultipartFile file) {
        String contentType = file.getContentType();
        String fileName = file.getOriginalFilename();
        
        return (contentType != null && contentType.equals("application/pdf")) ||
               (fileName != null && fileName.toLowerCase().endsWith(".pdf"));
    }
}
