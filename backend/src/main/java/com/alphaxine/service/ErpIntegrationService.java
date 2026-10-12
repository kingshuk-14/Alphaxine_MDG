package com.alphaxine.service;

import com.alphaxine.model.ErpSyncLog;
import com.alphaxine.model.Material;
import com.alphaxine.model.Vendor;
import com.alphaxine.repository.ErpSyncLogRepository;
import com.alphaxine.repository.MaterialRepository;
import com.alphaxine.repository.VendorRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@Slf4j
public class ErpIntegrationService {

    private final RestTemplate restTemplate;
    private final VendorRepository vendorRepository;
    private final MaterialRepository materialRepository;
    private final ErpSyncLogRepository erpSyncLogRepository;
    private final com.alphaxine.repository.MaterialChangeRequestRepository materialChangeRequestRepository;


    @Value("${mcp.server.url:http://mcp-sap-server:8103}")
    private String mcpServerUrl;

    public ErpIntegrationService(VendorRepository vendorRepository, MaterialRepository materialRepository, ErpSyncLogRepository erpSyncLogRepository, com.alphaxine.repository.MaterialChangeRequestRepository materialChangeRequestRepository) {
        this.restTemplate = new RestTemplate();
        this.vendorRepository = vendorRepository;
        this.materialRepository = materialRepository;
        this.erpSyncLogRepository = erpSyncLogRepository;
        this.materialChangeRequestRepository = materialChangeRequestRepository;
    }

    @Transactional
    public List<Vendor> syncVendorsFromErp() {
        log.info("Fetching vendors from ERP (mocked via MCP)...");
        try {
            // Mock pull: we just pretend there's nothing new to pull to avoid Connection Refused
            return List.of();
        } catch (Exception e) {
            log.error("Failed to sync vendors from ERP", e);
            throw new RuntimeException("ERP Sync failed: " + e.getMessage());
        }
    }

    @Transactional
    public void syncVendorsToErp() {
        log.info("Pushing vendors to ERP (via SAP MCP)...");
        
        List<ErpSyncLog> pendingLogs = erpSyncLogRepository.findByEntityTypeAndStatusAndSyncDirection("VENDOR", "PENDING", "PUSH");
        if (pendingLogs.isEmpty()) {
            log.info("No pending vendors to push.");
            return;
        }

        List<Long> vendorIds = pendingLogs.stream().map(ErpSyncLog::getEntityId).collect(Collectors.toList());
        List<Vendor> vendorsToPush = vendorRepository.findAllById(vendorIds);

        try {
            for (Vendor v : vendorsToPush) {
                // Call MCP Server
                String mcpUrl = mcpServerUrl + "/rest/sync-vendor";
                Map<String, Object> requestBody = new HashMap<>();
                requestBody.put("vendorNumber", v.getVendorNumber());
                requestBody.put("vendorName", v.getVendorName());
                
                HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody);
                ResponseEntity<Map> response = restTemplate.exchange(mcpUrl, HttpMethod.POST, request, Map.class);
                
                if (response.getBody() != null && Boolean.TRUE.equals(response.getBody().get("success"))) {
                    v.setSapVendorId((String) response.getBody().get("sapId"));
                    v.setLastSapSync(java.time.LocalDateTime.now());
                    vendorRepository.save(v);
                }
            }
            
            // Mark as synced
            pendingLogs.forEach(log -> log.setStatus("SYNCED"));
            erpSyncLogRepository.saveAll(pendingLogs);
        } catch (Exception e) {
            log.error("Failed to push vendors to SAP via MCP", e);
            throw new RuntimeException("SAP Sync failed: " + e.getMessage());
        }
    }

    @Transactional
    public List<com.alphaxine.model.MaterialChangeRequest> syncMaterialsFromErp() {
        log.info("Fetching materials from ERP (mocked via MCP)...");
        try {
            return List.of();
        } catch (Exception e) {
            log.error("Failed to sync materials from ERP", e);
            throw new RuntimeException("ERP Sync failed: " + e.getMessage());
        }
    }

    @Transactional
    public void syncMaterialsToErp() {
        log.info("Pushing materials to ERP (via SAP MCP)...");

        List<ErpSyncLog> pendingLogs = erpSyncLogRepository.findByEntityTypeAndStatusAndSyncDirection("MATERIAL", "PENDING", "PUSH");
        if (pendingLogs.isEmpty()) {
            log.info("No pending materials to push.");
            return;
        }

        List<Long> materialIds = pendingLogs.stream().map(ErpSyncLog::getEntityId).collect(Collectors.toList());
        List<Material> materialsToPush = materialRepository.findAllById(materialIds);

        try {
            for (Material m : materialsToPush) {
                String mcpUrl = mcpServerUrl + "/rest/sync-material";
                Map<String, Object> requestBody = new HashMap<>();
                requestBody.put("materialCode", m.getMaterialCode());
                requestBody.put("materialName", m.getMaterialName());
                
                HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody);
                ResponseEntity<Map> response = restTemplate.exchange(mcpUrl, HttpMethod.POST, request, Map.class);

                if (response.getBody() != null && Boolean.TRUE.equals(response.getBody().get("success"))) {
                    m.setSapMaterialId((String) response.getBody().get("sapId"));
                    m.setLastSapSync(java.time.LocalDateTime.now());
                    materialRepository.save(m);
                }
            }

            pendingLogs.forEach(log -> log.setStatus("SYNCED"));
            erpSyncLogRepository.saveAll(pendingLogs);
        } catch (Exception e) {
            log.error("Failed to push materials to SAP via MCP", e);
            throw new RuntimeException("SAP Sync failed: " + e.getMessage());
        }
    }

    public long getVendorPullCount() {
        return 0;
    }

    public long getMaterialPullCount() {
        return 0;
    }
}
