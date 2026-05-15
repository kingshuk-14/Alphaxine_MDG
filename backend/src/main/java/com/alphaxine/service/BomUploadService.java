package com.alphaxine.service;

import com.alphaxine.dto.BomUploadRequestDTO;
import com.alphaxine.dto.BomFileUploadDTO;
import com.alphaxine.model.BomUploadRequest;
import com.alphaxine.model.BomFileUpload;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;
import java.util.Map;

public interface BomUploadService {
    BomUploadRequestDTO createUploadRequest(String description, String requestedBy);
    BomUploadRequestDTO getUploadRequestById(Long id);
    BomUploadRequestDTO getUploadRequestByRequestId(String requestId);
    List<BomUploadRequestDTO> getAllUploadRequests();
    List<BomUploadRequestDTO> getUploadRequestsByStatus(String status);
    
    BomFileUploadDTO uploadFile(Long uploadRequestId, MultipartFile file, String uploadedBy) throws Exception;
    List<BomFileUploadDTO> getFilesByUploadRequest(Long uploadRequestId);
    List<BomFileUploadDTO> getAllUploadedFiles();
    
    BomUploadRequestDTO approveUploadRequest(Long id, String approvalNotes);
    BomUploadRequestDTO rejectUploadRequest(Long id, String rejectionNotes);
    
    Map<String, Object> getUploadRequestDetails(Long id);
}
