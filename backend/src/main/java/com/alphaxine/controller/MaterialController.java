package com.alphaxine.controller;

import com.alphaxine.dto.*;
import com.alphaxine.service.MaterialService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/material")
public class MaterialController {

    @Autowired
    private MaterialService materialService;

    @Autowired
    private com.alphaxine.service.ErpIntegrationService erpIntegrationService;

    @PostMapping("/create")
    public ResponseEntity<Map<String, Object>> createMaterialChangeRequest(@RequestBody MaterialChangeRequestDTO dto) {
        try {
            MaterialChangeRequestDTO createdRequest = materialService.createMaterialChangeRequest(dto);
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Material change request created successfully");
            response.put("data", createdRequest);
            response.put("requestId", createdRequest.getRequestId());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    @GetMapping("/change-request/{requestId}")
    public ResponseEntity<Map<String, Object>> getMaterialChangeRequest(@PathVariable String requestId) {
        try {
            MaterialChangeRequestDTO changeRequest = materialService.getMaterialChangeRequestByRequestId(requestId);
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", changeRequest);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    @GetMapping("/change-requests/all")
    public ResponseEntity<Map<String, Object>> getAllMaterialChangeRequests() {
        try {
            List<MaterialChangeRequestDTO> changeRequests = materialService.getAllMaterialChangeRequests();
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", changeRequests);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    @GetMapping("/my-change-requests")
    public ResponseEntity<Map<String, Object>> getMyMaterialChangeRequests(@RequestParam String username) {
        try {
            List<MaterialChangeRequestDTO> changeRequests = materialService.getMyMaterialChangeRequests(username);
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", changeRequests);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    @PostMapping("/change-request/{requestId}/approve")
    public ResponseEntity<Map<String, Object>> approveRequest(@PathVariable String requestId) {
        try {
            MaterialChangeRequestDTO updated = materialService.updateRequestStatus(requestId, "APPROVED");
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", updated);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @PostMapping("/change-request/{requestId}/reject")
    public ResponseEntity<Map<String, Object>> rejectRequest(@PathVariable String requestId) {
        try {
            MaterialChangeRequestDTO updated = materialService.updateRequestStatus(requestId, "REJECTED");
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", updated);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @GetMapping("/dropdown/types")
    public ResponseEntity<Map<String, Object>> getMaterialTypes() {
        try {
            List<MaterialTypeDTO> types = materialService.getMaterialTypes();
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", types);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    @GetMapping("/dropdown/groups")
    public ResponseEntity<Map<String, Object>> getMaterialGroups() {
        try {
            List<MaterialGroupDTO> groups = materialService.getMaterialGroups();
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", groups);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    @GetMapping("/dropdown/uom")
    public ResponseEntity<Map<String, Object>> getUnitOfMeasures() {
        try {
            List<UnitOfMeasureDTO> uoms = materialService.getUnitOfMeasures();
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", uoms);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    @GetMapping("/list/all")
    public ResponseEntity<Map<String, Object>> getAllMaterials() {
        try {
            List<MaterialDTO> materials = materialService.getAllMaterials();
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", materials);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @GetMapping("/search")
    public ResponseEntity<Map<String, Object>> searchMaterials(@RequestParam String query) {
        try {
            List<MaterialDTO> materials = materialService.searchMaterials(query);
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", materials);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    @PostMapping("/sync-from-erp")
    public ResponseEntity<Map<String, Object>> syncFromErp() {
        try {
            List<com.alphaxine.model.MaterialChangeRequest> synced = erpIntegrationService.syncMaterialsFromErp();
            return ResponseEntity.ok(Map.of("success", true, "message", "Synced " + synced.size() + " materials from ERP into Change Requests"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @PostMapping("/sync-to-erp")
    public ResponseEntity<Map<String, Object>> syncToErp() {
        try {
            erpIntegrationService.syncMaterialsToErp();
            return ResponseEntity.ok(Map.of("success", true, "message", "Pushed materials to ERP"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }
}
