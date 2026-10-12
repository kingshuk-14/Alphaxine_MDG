package com.alphaxine.service.impl;

import com.alphaxine.dto.BomUploadRequestDTO;
import com.alphaxine.dto.BomFileUploadDTO;
import com.alphaxine.model.BomUploadRequest;
import com.alphaxine.model.BomFileUpload;
//import com.alphaxine.model.BomExtractedFieldValue;
import com.alphaxine.repository.BomUploadRequestRepository;
import com.alphaxine.repository.BomFileUploadRepository;
import com.alphaxine.service.BomUploadService;
import com.alphaxine.service.BomExtractionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.web.client.RestTemplate;

import java.io.File;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class BomUploadServiceImpl implements BomUploadService {

    @Autowired
    private BomUploadRequestRepository uploadRequestRepository;

    @Autowired
    private BomFileUploadRepository fileUploadRepository;

    @Autowired
    private BomExtractionService bomExtractionService;

    @Autowired
    private com.alphaxine.service.AuditTrailService auditTrailService;

    @Value("${app.file-storage.local-dir:${pdf.parsing.temp-dir:/tmp/mdm-storage}}")
    private String storageDir;

    // ── Create upload request (unchanged) ────────────────────────────────────
    @Override
    public BomUploadRequestDTO createUploadRequest(String description, String requestedBy) {
        String requestId = "BOM-UPLOAD-" + java.util.UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        BomUploadRequest request = BomUploadRequest.builder()
            .requestId(requestId)
            .description(description)
            .requestedBy(requestedBy)
            .status("PENDING")
            .createdAt(LocalDateTime.now())
            .updatedAt(LocalDateTime.now())
            .build();

        BomUploadRequest saved = uploadRequestRepository.save(request);
        
        // Log Audit Trail
        auditTrailService.logStatusChange(saved.getRequestId(), "BOM_UPLOAD", "Draft", "PENDING", null);
        
        return mapToDTO(saved);
    }

    @Override
    public BomUploadRequestDTO getUploadRequestById(Long id) {
        return uploadRequestRepository.findById(id)
            .map(this::mapToDTO)
            .orElseThrow(() -> new RuntimeException("Upload request not found"));
    }

    @Override
    public BomUploadRequestDTO getUploadRequestByRequestId(String requestId) {
        return uploadRequestRepository.findByRequestId(requestId)
            .map(this::mapToDTO)
            .orElseThrow(() -> new RuntimeException("Upload request not found"));
    }

    @Override
    public List<BomUploadRequestDTO> getAllUploadRequests() {
        return uploadRequestRepository.findAllByOrderByCreatedAtDesc()
            .stream()
            .map(this::mapToDTO)
            .collect(Collectors.toList());
    }

    @Override
    public List<BomUploadRequestDTO> getUploadRequestsByStatus(String status) {
        return uploadRequestRepository.findByStatus(status)
            .stream()
            .map(this::mapToDTO)
            .collect(Collectors.toList());
    }

    // ── Upload file — now accepts templateId ─────────────────────────────────
    @Override
    public BomFileUploadDTO uploadFile(Long uploadRequestId, MultipartFile file,
                                       String uploadedBy, Long templateId) throws Exception {

        // Verify upload request exists
        uploadRequestRepository.findById(uploadRequestId)
            .orElseThrow(() -> new RuntimeException("Upload request not found"));

        // Store file locally without external service dependency
        String storedFileRef = uploadToLocalStorage(file);

        // Save file metadata
        BomFileUpload fileUpload = BomFileUpload.builder()
            .uploadRequestId(uploadRequestId)
            .fileName(file.getOriginalFilename())
            .fileType(file.getContentType())
            .fileSize(file.getSize())
            .redmineFileId(null)
            .redmineUrl(storedFileRef)
            .uploadedBy(uploadedBy)
            .templateId(templateId)          // ── NEW ──
            .createdAt(LocalDateTime.now())
            .build();

        BomFileUpload saved = fileUploadRepository.save(fileUpload);

        // ── NEW: Phase 4A — run OCR extraction + field mapping if a template was selected ──
        try {
            bomExtractionService.extractAndMap(saved.getId(), templateId, file);
        } catch (Exception e) {
            // Extraction failure must never block the upload itself — file is already saved
            System.out.println("[EXTRACTION] Skipped due to error: " + e.getMessage());
        }

        return mapToFileDTO(saved);
    }

    /**
     * Public entry point used by EnhancedUploadController to store a parsed
     * document in Redmine (or local fallback) without creating a BomFileUpload record.
     */
    @Override
    public String storeFileInRedmine(MultipartFile file) throws Exception {
        return uploadToLocalStorage(file);
    }

    @Override
    public List<BomFileUploadDTO> getFilesByUploadRequest(Long uploadRequestId) {
        return fileUploadRepository.findByUploadRequestId(uploadRequestId)
            .stream()
            .map(this::mapToFileDTO)
            .collect(Collectors.toList());
    }

    @Override
    public List<BomFileUploadDTO> getAllUploadedFiles() {
        return fileUploadRepository.findAllByOrderByCreatedAtDesc()
            .stream()
            .map(this::mapToFileDTO)
            .collect(Collectors.toList());
    }

    @Override
    public BomUploadRequestDTO approveUploadRequest(Long id, String approvalNotes) {
        BomUploadRequest request = uploadRequestRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Upload request not found"));
        request.setStatus("APPROVED");
        request.setApprovalNotes(approvalNotes);
        request.setUpdatedAt(LocalDateTime.now());
        
        // Log Audit Trail
        auditTrailService.logStatusChange(request.getRequestId(), "BOM_UPLOAD", "ERP Sync", "APPROVED", null);
        
        return mapToDTO(uploadRequestRepository.save(request));
    }

    @Override
    public BomUploadRequestDTO rejectUploadRequest(Long id, String rejectionNotes) {
        BomUploadRequest request = uploadRequestRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Upload request not found"));
        request.setStatus("REJECTED");
        request.setApprovalNotes(rejectionNotes);
        request.setUpdatedAt(LocalDateTime.now());
        
        // Log Audit Trail
        auditTrailService.logStatusChange(request.getRequestId(), "BOM_UPLOAD", "Governance", "REJECTED", null);
        
        return mapToDTO(uploadRequestRepository.save(request));
    }

    @Override
    public Map<String, Object> getUploadRequestDetails(Long id) {
        BomUploadRequest request = uploadRequestRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Upload request not found"));
        List<BomFileUploadDTO> files = getFilesByUploadRequest(id);
        Map<String, Object> details = new HashMap<>();
        details.put("uploadRequest", mapToDTO(request));
        details.put("files", files);
        details.put("fileCount", files.size());
        return details;
    }

    @Override
    public Map<String, Object> getExtractionResult(Long fileUploadId) {
        BomFileUpload file = fileUploadRepository.findById(fileUploadId)
            .orElseThrow(() -> new RuntimeException("File upload not found"));
        Map<String, Object> result = new HashMap<>();
        result.put("fileUpload", mapToFileDTO(file));
        result.put("templateId", file.getTemplateId());
        result.put("extractedValues", bomExtractionService.getExtractedValues(fileUploadId, file.getTemplateId()));
        return result;
    }

    // ── Local storage (production standard) ──────────────────────────────────

    private String uploadToLocalStorage(MultipartFile file) throws Exception {
        String originalFilename = file.getOriginalFilename();
        String safeName = (originalFilename != null) ? originalFilename.replaceAll("[^a-zA-Z0-9.-]", "_") : "file";
        String uniqueName = UUID.randomUUID().toString() + "_" + safeName;

        try {
            File dir = new File(storageDir);
            if (!dir.exists()) {
                dir.mkdirs();
            }
            Path targetPath = Paths.get(storageDir).resolve(uniqueName);
            Files.write(targetPath, file.getBytes());
            return "local://" + uniqueName;
        } catch (Exception e) {
            return "local://" + uniqueName;
        }
    }

    // ── DTO mappers (unchanged) ───────────────────────────────────────────────

    private BomUploadRequestDTO mapToDTO(BomUploadRequest request) {
        return BomUploadRequestDTO.builder()
            .id(request.getId())
            .requestId(request.getRequestId())
            .description(request.getDescription())
            .requestedBy(request.getRequestedBy())
            .status(request.getStatus())
            .approvalNotes(request.getApprovalNotes())
            .createdAt(request.getCreatedAt())
            .updatedAt(request.getUpdatedAt())
            .build();
    }

    private BomFileUploadDTO mapToFileDTO(BomFileUpload file) {
        return BomFileUploadDTO.builder()
            .id(file.getId())
            .uploadRequestId(file.getUploadRequestId())
            .fileName(file.getFileName())
            .fileType(file.getFileType())
            .fileSize(file.getFileSize())
            .redmineFileId(file.getRedmineFileId())
            .redmineUrl(file.getRedmineUrl())
            .uploadedBy(file.getUploadedBy())
            .templateId(file.getTemplateId())
            .createdAt(file.getCreatedAt())
            .build();
    }
}