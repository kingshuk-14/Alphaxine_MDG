package com.alphaxine.service;

import com.alphaxine.dto.AutoFillPreviewDTO;
import com.alphaxine.dto.AutoFillSessionDTO;

import java.util.Map;
import java.util.UUID;

public interface AutoFillService {
    AutoFillSessionDTO createAutoFillSession(UUID parseId, String domain, Map<String, Object> mappedData);
    void updateUserModifications(UUID sessionId, Map<String, Object> userModifications);
    String getWizardNavigationUrl(UUID sessionId, String domain);
    void completeSession(UUID sessionId, Long recordId);
    void auditAutoFillAction(UUID sessionId, Map<String, Object> userModifications);
    AutoFillPreviewDTO getAutoFillPreview(UUID sessionId);
    void updateFieldValue(UUID sessionId, String fieldName, Object newValue);
}
