package com.alphaxine.service;

import com.alphaxine.dto.AuditTrailCommentDto;
import com.alphaxine.dto.AuditTrailDto;
import com.alphaxine.model.AuditTrailDelta;

import java.util.List;

public interface AuditTrailService {
    AuditTrailDto getAuditTrailByRequestId(String requestId);
    void logStatusChange(String requestId, String requestType, String currentStage, String status, List<AuditTrailDelta> deltas);
    AuditTrailCommentDto addComment(String requestId, String commentText, String authorName);

    /**
     * Updates the current stage of the audit trail manually.
     */
    void updateAuditTrailStage(String requestId, String newStage);
}
