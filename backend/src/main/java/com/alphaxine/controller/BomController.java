package com.alphaxine.controller;

import com.alphaxine.service.BomService;
import com.alphaxine.dto.BOMChangeRequestDTO;
import com.alphaxine.dto.PartDTO;
import com.alphaxine.dto.MaterialDTO;
import com.alphaxine.dto.UsageDTO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bom")
public class BomController {

    @Autowired
    private BomService bomService;

    @PostMapping("/create")
    public ResponseEntity<Map<String, Object>> createBom(@RequestBody BOMChangeRequestDTO bomDTO) {
        try {
            BOMChangeRequestDTO result = bomService.createBom(bomDTO);
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", result);
            return ResponseEntity.ok(response);
        } catch (IllegalStateException e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    @PostMapping("/upload")
    public ResponseEntity<Map<String, Object>> uploadBom(@RequestBody Map<String, Object> bomData) {
        return ResponseEntity.ok(bomService.uploadBom(bomData));
    }

    @GetMapping("/my-change-requests")
    public ResponseEntity<Map<String, Object>> getMyChangeRequests(@RequestParam String username) {
        return ResponseEntity.ok(bomService.getMyChangeRequests(username));
    }

    @GetMapping("/list")
    public ResponseEntity<Map<String, Object>> getBomList() {
        List<BOMChangeRequestDTO> boms = bomService.getBomList();
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("data", boms);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/approved")
    public ResponseEntity<Map<String, Object>> getApprovedBoms() {
        List<BOMChangeRequestDTO> boms = bomService.getApprovedBoms();
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("data", boms);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<Map<String, Object>> updateStatus(@PathVariable Long id, @RequestParam String status) {
        BOMChangeRequestDTO bom = bomService.updateStatus(id, status);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("data", bom);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getBomById(@PathVariable Long id) {
        BOMChangeRequestDTO bom = bomService.getBomById(id);
        Map<String, Object> response = new HashMap<>();
        response.put("success", bom != null);
        response.put("data", bom);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/request/{requestId}")
    public ResponseEntity<Map<String, Object>> getBomByRequestId(@PathVariable String requestId) {
        BOMChangeRequestDTO bom = bomService.getBomByRequestId(requestId);
        Map<String, Object> response = new HashMap<>();
        response.put("success", bom != null);
        response.put("data", bom);
        return ResponseEntity.ok(response);
    }

    // Dropdown endpoints
    @GetMapping("/dropdown/parts")
    public ResponseEntity<Map<String, Object>> getParts() {
        List<PartDTO> parts = bomService.getAllParts();
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("data", parts);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/parts")
    public ResponseEntity<Map<String, Object>> createPart(@RequestBody PartDTO partDTO) {
        PartDTO result = bomService.savePart(partDTO);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("data", result);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/parts/{id}")
    public ResponseEntity<Map<String, Object>> updatePart(@PathVariable Long id, @RequestBody PartDTO partDTO) {
        PartDTO result = bomService.updatePart(id, partDTO);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("data", result);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/dropdown/materials")
    public ResponseEntity<Map<String, Object>> getMaterials() {
        List<MaterialDTO> materials = bomService.getAllMaterials();
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("data", materials);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/dropdown/materials/search")
    public ResponseEntity<Map<String, Object>> searchMaterials(@RequestParam String query) {
        List<MaterialDTO> materials = bomService.searchMaterials(query);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("data", materials);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/dropdown/usages")
    public ResponseEntity<Map<String, Object>> getUsages() {
        List<UsageDTO> usages = bomService.getAllUsages();
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("data", usages);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/usages")
    public ResponseEntity<Map<String, Object>> createUsage(@RequestBody UsageDTO usageDTO) {
        UsageDTO result = bomService.saveUsage(usageDTO);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("data", result);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/usages/{id}")
    public ResponseEntity<Map<String, Object>> updateUsage(@PathVariable Long id, @RequestBody UsageDTO usageDTO) {
        UsageDTO result = bomService.updateUsage(id, usageDTO);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("data", result);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/request/{requestId}/approve")
    public ResponseEntity<Map<String, Object>> approveBomRequest(@PathVariable String requestId) {
        try {
            BOMChangeRequestDTO result = bomService.updateStatusByRequestId(requestId, "APPROVED");
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "BOM request approved successfully");
            response.put("data", result);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    @PostMapping("/request/{requestId}/reject")
    public ResponseEntity<Map<String, Object>> rejectBomRequest(@PathVariable String requestId) {
        try {
            BOMChangeRequestDTO result = bomService.updateStatusByRequestId(requestId, "REJECTED");
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "BOM request rejected successfully");
            response.put("data", result);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }
}
