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

    @Autowired(required = false)
    private RestTemplate restTemplate;

    @Value("${redmine.url:http://localhost:3000}")
    private String redmineUrl;

    @Value("${redmine.api.key:your-redmine-api-key-here}")
    private String redmineApiKey;

    @Value("${redmine.project.id:bom-uploads}")
    private String redmineProjectId;

    @Value("${app.file-storage.mode:local}")
    private String fileStorageMode;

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

        // Upload to Redmine (or local fallback — unchanged)
        String redmineFileUrl = uploadToRedmine(file);
        Long redmineFileId    = extractRedmineFileId(redmineFileUrl);

        // Save file metadata — now including templateId
        BomFileUpload fileUpload = BomFileUpload.builder()
            .uploadRequestId(uploadRequestId)
            .fileName(file.getOriginalFilename())
            .fileType(file.getContentType())
            .fileSize(file.getSize())
            .redmineFileId(redmineFileId)
            .redmineUrl(redmineFileUrl)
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
        return uploadToRedmine(file);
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
        return mapToDTO(uploadRequestRepository.save(request));
    }

    @Override
    public BomUploadRequestDTO rejectUploadRequest(Long id, String rejectionNotes) {
        BomUploadRequest request = uploadRequestRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Upload request not found"));
        request.setStatus("REJECTED");
        request.setApprovalNotes(rejectionNotes);
        request.setUpdatedAt(LocalDateTime.now());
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

    // ── Redmine / local storage (completely unchanged) ────────────────────────

    private String uploadToRedmine(MultipartFile file) throws Exception {
        boolean isRedmineConfigured = redmineApiKey != null
            && !redmineApiKey.isEmpty()
            && !redmineApiKey.contains("your-")
            && redmineUrl != null
            && !redmineUrl.isEmpty();

        if (!isRedmineConfigured || restTemplate == null) {
            System.out.println("[DEV MODE] Redmine not configured. Using local file storage.");
            return uploadToLocalStorage(file);
        }

        try {
            byte[] fileBytes = file.getBytes();
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            headers.set("X-Redmine-API-Key", redmineApiKey);
            HttpEntity<byte[]> entity = new HttpEntity<>(fileBytes, headers);
            String uploadUrl = redmineUrl + "/uploads.json";

            org.springframework.http.ResponseEntity<String> response =
                restTemplate.postForEntity(uploadUrl, entity, String.class);

            if (response.getStatusCode().is2xxSuccessful()) {
                String token = parseRedmineUploadResponse(response.getBody());
                return redmineUrl + "/files/" + token;
            }
            throw new RuntimeException("Failed to upload to Redmine: " + response.getStatusCode());
        } catch (Exception e) {
            System.out.println("[FALLBACK] Redmine upload failed: " + e.getMessage() + ". Using local storage.");
            return uploadToLocalStorage(file);
        }
    }

    private String uploadToLocalStorage(MultipartFile file) throws Exception {
        String fileName  = file.getOriginalFilename();
        String timestamp = System.currentTimeMillis() + "";
        String localId   = fileName.replaceAll("[^a-zA-Z0-9.-]", "_") + "_" + timestamp;
        System.out.println("[DEV MODE] File stored locally with ID: " + localId);
        return "local://uploads/" + localId;
    }

    private String parseRedmineUploadResponse(String response) {
        try {
            int tokenStart = response.indexOf("\"token\":\"") + 9;
            int tokenEnd   = response.indexOf("\"", tokenStart);
            return response.substring(tokenStart, tokenEnd);
        } catch (Exception e) {
            throw new RuntimeException("Failed to parse Redmine response: " + response);
        }
    }

    private Long extractRedmineFileId(String url) {
        try {
            String[] parts = url.split("/");
            return Long.parseLong(parts[parts.length - 1]);
        } catch (Exception e) {
            return 0L;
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