package com.alphaxine.service;

import java.util.Map;

public interface WorkflowService {
    Map<String, Object> getPendingApprovals();
    Map<String, Object> getCompletedRequests();
    Map<String, Object> getChangeDocuments();
}
