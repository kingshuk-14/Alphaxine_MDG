package com.alphaxine.service;

import com.alphaxine.dto.BomUploadRequestDTO;
import com.alphaxine.dto.BomFileUploadDTO;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;
import java.util.Map;

public interface BomUploadService {
    BomUploadRequestDTO createUploadRequest(String description, String requestedBy);
    BomUploadRequestDTO getUploadRequestById(Long id);
    BomUploadRequestDTO getUploadRequestByRequestId(String requestId);
    List<BomUploadRequestDTO> getAllUploadRequests();
    List<BomUploadRequestDTO> getUploadRequestsByStatus(String status);

    // templateId added — which BOM template the user selected before uploading
    BomFileUploadDTO uploadFile(Long uploadRequestId, MultipartFile file, String uploadedBy, Long templateId) throws Exception;

    List<BomFileUploadDTO> getFilesByUploadRequest(Long uploadRequestId);
    List<BomFileUploadDTO> getAllUploadedFiles();

    BomUploadRequestDTO approveUploadRequest(Long id, String approvalNotes);
    BomUploadRequestDTO rejectUploadRequest(Long id, String rejectionNotes);

    Map<String, Object> getUploadRequestDetails(Long id);
    Map<String, Object> getExtractionResult(Long fileUploadId);

    /**
     * Upload a raw file to Redmine and return the stored URL.
     * Falls back to local storage if Redmine is not configured.
     */
    String storeFileInRedmine(MultipartFile file) throws Exception;
}