package com.alphaxine.controller;

import com.alphaxine.service.WorkflowService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/workflow")
public class WorkflowController {

    @Autowired
    private WorkflowService workflowService;

    @GetMapping("/pending-approvals")
    public ResponseEntity<Map<String, Object>> getPendingApprovals() {
        return ResponseEntity.ok(workflowService.getPendingApprovals());
    }

    @GetMapping("/completed-requests")
    public ResponseEntity<Map<String, Object>> getCompletedRequests() {
        return ResponseEntity.ok(workflowService.getCompletedRequests());
    }

    @GetMapping("/change-documents")
    public ResponseEntity<Map<String, Object>> getChangeDocuments() {
        return ResponseEntity.ok(workflowService.getChangeDocuments());
    }
}
