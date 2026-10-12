package com.alphaxine.controller;

import com.alphaxine.dto.AuditTrailCommentDto;
import com.alphaxine.dto.AuditTrailDto;
import com.alphaxine.service.AuditTrailService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/audit")
@RequiredArgsConstructor
public class AuditTrailController {

    private final AuditTrailService auditTrailService;

    @GetMapping("/{requestId}")
    public ResponseEntity<?> getAuditTrail(@PathVariable String requestId) {
        try {
            AuditTrailDto dto = auditTrailService.getAuditTrailByRequestId(requestId);
            return ResponseEntity.ok(Map.of("success", true, "data", dto));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @PostMapping("/{requestId}/comments")
    public ResponseEntity<?> addComment(
            @PathVariable String requestId,
            @RequestBody Map<String, String> payload
    ) {
        try {
            String commentText = payload.get("commentText");
            String authorName = payload.get("authorName");
            if (commentText == null || commentText.trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("success", false, "message", "Comment text is required"));
            }
            if (authorName == null || authorName.trim().isEmpty()) {
                authorName = "System User";
            }

            AuditTrailCommentDto dto = auditTrailService.addComment(requestId, commentText, authorName);
            return ResponseEntity.ok(Map.of("success", true, "data", dto));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @PutMapping("/{requestId}/stage")
    public ResponseEntity<?> updateStage(@PathVariable String requestId, @RequestBody Map<String, String> body) {
        try {
            String newStage = body.get("stage");
            auditTrailService.updateAuditTrailStage(requestId, newStage);
            return ResponseEntity.ok(Map.of("success", true, "message", "Stage updated successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }
}
