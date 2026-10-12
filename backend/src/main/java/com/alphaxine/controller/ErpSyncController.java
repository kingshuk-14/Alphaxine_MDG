package com.alphaxine.controller;

import com.alphaxine.model.ErpSyncLog;
import com.alphaxine.repository.ErpSyncLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/erp-sync")
@RequiredArgsConstructor
public class ErpSyncController {

    private final ErpSyncLogRepository erpSyncLogRepository;
    private final com.alphaxine.service.ErpIntegrationService erpIntegrationService;

    @GetMapping("/status")
    public ResponseEntity<Map<String, Object>> getSyncStatus() {
        Long vendorPushPending = erpSyncLogRepository.countByEntityTypeAndStatusAndSyncDirection("VENDOR", "PENDING", "PUSH");
        Long materialPushPending = erpSyncLogRepository.countByEntityTypeAndStatusAndSyncDirection("MATERIAL", "PENDING", "PUSH");
        
        Long vendorPullPending = erpIntegrationService.getVendorPullCount();
        Long materialPullPending = erpIntegrationService.getMaterialPullCount();

        Map<String, Object> response = new HashMap<>();
        response.put("vendorPushPending", vendorPushPending);
        response.put("vendorPullPending", vendorPullPending);
        response.put("materialPushPending", materialPushPending);
        response.put("materialPullPending", materialPullPending);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/logs")
    public ResponseEntity<List<ErpSyncLog>> getSyncLogs() {
        List<ErpSyncLog> logs = erpSyncLogRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"));
        return ResponseEntity.ok(logs);
    }

    @org.springframework.web.bind.annotation.PostMapping("/sync-vendors")
    public ResponseEntity<Map<String, String>> triggerVendorSync() {
        erpIntegrationService.syncVendorsToErp();
        Map<String, String> res = new HashMap<>();
        res.put("message", "Vendor sync completed.");
        return ResponseEntity.ok(res);
    }

    @org.springframework.web.bind.annotation.PostMapping("/sync-materials")
    public ResponseEntity<Map<String, String>> triggerMaterialSync() {
        erpIntegrationService.syncMaterialsToErp();
        Map<String, String> res = new HashMap<>();
        res.put("message", "Material sync completed.");
        return ResponseEntity.ok(res);
    }
}
