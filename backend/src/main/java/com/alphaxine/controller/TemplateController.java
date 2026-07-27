package com.alphaxine.controller;

import com.alphaxine.dto.TemplateDTO;
import com.alphaxine.service.TemplateService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/templates")
public class TemplateController {

    @Autowired
    private TemplateService templateService;

    @Autowired
    private com.alphaxine.service.TemplateExtractionService templateExtractionService;

    @PostMapping("/extract-fields")
    public ResponseEntity<Map<String, Object>> extractFields(@RequestParam("file") org.springframework.web.multipart.MultipartFile file) {
        Map<String, Object> response = new HashMap<>();
        try {
            List<com.alphaxine.dto.TemplateFieldDTO> fields = templateExtractionService.extractFields(file);
            response.put("success", true);
            response.put("data", fields);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to extract fields: " + e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> createTemplate(@RequestBody TemplateDTO dto) {
        try {
            TemplateDTO result = templateService.createTemplate(dto);
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", result);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> getAllTemplates() {
        List<TemplateDTO> templates = templateService.getAllTemplates();
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("data", templates);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/active")
    public ResponseEntity<Map<String, Object>> getActiveTemplates() {
        List<TemplateDTO> templates = templateService.getActiveTemplates();
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("data", templates);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getTemplateById(@PathVariable Long id) {
        TemplateDTO template = templateService.getTemplateById(id);
        Map<String, Object> response = new HashMap<>();
        response.put("success", template != null);
        if (template != null) {
            response.put("data", template);
        } else {
            response.put("message", "Template not found");
        }
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> updateTemplate(@PathVariable Long id, @RequestBody TemplateDTO dto) {
        try {
            TemplateDTO result = templateService.updateTemplate(id, dto);
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", result);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteTemplate(@PathVariable Long id) {
        try {
            templateService.deleteTemplate(id);
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Template marked as inactive");
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
}
