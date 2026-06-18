package com.alphaxine.controller;

import com.alphaxine.dto.BomTemplateDTO;
import com.alphaxine.service.BomTemplateService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bom/templates")
public class BomTemplateController {

    @Autowired
    private BomTemplateService bomTemplateService;

    // ── GET all templates ─────────────────────────────────────────────────────
    @GetMapping
    public ResponseEntity<Map<String, Object>> getAllTemplates() {
        try {
            List<BomTemplateDTO> templates = bomTemplateService.getAllTemplates();
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", templates);
            response.put("total", templates.size());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return buildError("Failed to fetch templates: " + e.getMessage());
        }
    }

    // ── GET single template by ID ─────────────────────────────────────────────
    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getTemplateById(@PathVariable Long id) {
        try {
            BomTemplateDTO template = bomTemplateService.getTemplateById(id);
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", template);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return buildError("Template not found: " + e.getMessage());
        }
    }

    // ── POST create template ──────────────────────────────────────────────────
    @PostMapping
    public ResponseEntity<Map<String, Object>> createTemplate(@RequestBody BomTemplateDTO dto) {
        try {
            if (dto.getTemplateName() == null || dto.getTemplateName().isBlank()) {
                return buildError("Template name is required.");
            }
            if (dto.getFields() == null || dto.getFields().isEmpty()) {
                return buildError("At least one field is required.");
            }

            BomTemplateDTO created = bomTemplateService.createTemplate(dto);
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Template created successfully");
            response.put("data", created);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return buildError(e.getMessage());
        }
    }

    // ── PUT update template ───────────────────────────────────────────────────
    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> updateTemplate(
            @PathVariable Long id,
            @RequestBody BomTemplateDTO dto) {
        try {
            if (dto.getTemplateName() == null || dto.getTemplateName().isBlank()) {
                return buildError("Template name is required.");
            }
            if (dto.getFields() == null || dto.getFields().isEmpty()) {
                return buildError("At least one field is required.");
            }

            BomTemplateDTO updated = bomTemplateService.updateTemplate(id, dto);
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Template updated successfully");
            response.put("data", updated);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return buildError(e.getMessage());
        }
    }

    // ── DELETE template ───────────────────────────────────────────────────────
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteTemplate(@PathVariable Long id) {
        try {
            bomTemplateService.deleteTemplate(id);
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Template deleted successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return buildError(e.getMessage());
        }
    }

    // ── Helper ────────────────────────────────────────────────────────────────
    private ResponseEntity<Map<String, Object>> buildError(String message) {
        Map<String, Object> error = new HashMap<>();
        error.put("success", false);
        error.put("message", message);
        return ResponseEntity.badRequest().body(error);
    }
}
