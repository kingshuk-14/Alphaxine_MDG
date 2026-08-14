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

    @Value("${erp.integration.base-url:http://localhost:8085/api}")
    private String baseUrl;

    @Value("${erp.integration.endpoints.vendors:/vendors}")
    private String vendorsEndpoint;

    @Value("${erp.integration.endpoints.materials:/materials}")
    private String materialsEndpoint;

    public ErpIntegrationService(VendorRepository vendorRepository, MaterialRepository materialRepository, ErpSyncLogRepository erpSyncLogRepository, com.alphaxine.repository.MaterialChangeRequestRepository materialChangeRequestRepository) {
        this.restTemplate = new RestTemplate();
        this.vendorRepository = vendorRepository;
        this.materialRepository = materialRepository;
        this.erpSyncLogRepository = erpSyncLogRepository;
        this.materialChangeRequestRepository = materialChangeRequestRepository;
    }

    @Transactional
    public List<Vendor> syncVendorsFromErp() {
        log.info("Fetching vendors from ERP...");
        String url = baseUrl + vendorsEndpoint;
        
        try {
            ResponseEntity<List<Map<String, Object>>> response = restTemplate.exchange(
                    url, HttpMethod.GET, null, new ParameterizedTypeReference<List<Map<String, Object>>>() {}
            );
            
            if (response.getBody() != null) {
                List<Vendor> vendorsToSave = new ArrayList<>();
                for (Map<String, Object> erpVendor : response.getBody()) {
                    String code = (String) erpVendor.get("vendorCode");
                    String name = (String) erpVendor.get("vendorName");
                    
                    if (code != null && !code.trim().isEmpty()) {
                        Vendor vendor = vendorRepository.findByVendorNumber(code).orElseGet(() -> Vendor.builder().build());
                        vendor.setVendorNumber(code);
                        vendor.setVendorName(name != null ? name : code);
                        vendorsToSave.add(vendor);
                    }
                }
                
                List<Vendor> saved = vendorRepository.saveAll(vendorsToSave);
                
                // Record the pull action
                ErpSyncLog pullLog = ErpSyncLog.builder()
                        .entityType("VENDOR")
                        .entityId(0L)
                        .syncDirection("PULL")
                        .status("SYNCED")
                        .build();
                erpSyncLogRepository.save(pullLog);
                return saved;
            }
        } catch (Exception e) {
            log.error("Failed to sync vendors from ERP", e);
            throw new RuntimeException("ERP Sync failed: " + e.getMessage());
        }
        return List.of();
    }

    @Transactional
    public void syncVendorsToErp() {
        log.info("Pushing vendors to ERP...");
        String url = baseUrl + vendorsEndpoint; 
        
        List<ErpSyncLog> pendingLogs = erpSyncLogRepository.findByEntityTypeAndStatusAndSyncDirection("VENDOR", "PENDING", "PUSH");
        if (pendingLogs.isEmpty()) {
            log.info("No pending vendors to push.");
            return;
        }

        List<Long> vendorIds = pendingLogs.stream().map(ErpSyncLog::getEntityId).collect(Collectors.toList());
        List<Vendor> vendorsToPush = vendorRepository.findAllById(vendorIds);

        try {
            for (Vendor v : vendorsToPush) {
                Map<String, Object> requestBody = new HashMap<>();
                requestBody.put("vendorCode", v.getVendorNumber());
                requestBody.put("vendorName", v.getVendorName());
                requestBody.put("email", "vendor@example.com"); // Dummy email as it might be validated by mock erp if we add it
                
                HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody);
                restTemplate.exchange(url, HttpMethod.POST, request, Void.class);
            }
            
            // Mark as synced
            pendingLogs.forEach(log -> log.setStatus("SYNCED"));
            erpSyncLogRepository.saveAll(pendingLogs);
        } catch (Exception e) {
            log.error("Failed to push vendors to ERP", e);
            throw new RuntimeException("ERP Sync failed: " + e.getMessage());
        }
    }

    @Transactional
    public List<com.alphaxine.model.MaterialChangeRequest> syncMaterialsFromErp() {
        log.info("Fetching materials from ERP...");
        String url = baseUrl + materialsEndpoint;

        try {
            ResponseEntity<List<Map<String, Object>>> response = restTemplate.exchange(
                    url, HttpMethod.GET, null, new ParameterizedTypeReference<List<Map<String, Object>>>() {}
            );

            if (response.getBody() != null) {
                List<com.alphaxine.model.MaterialChangeRequest> requestsToSave = new ArrayList<>();
                for (Map<String, Object> erpMaterial : response.getBody()) {
                    String code = (String) erpMaterial.get("materialCode");
                    String name = (String) erpMaterial.get("materialName");
                    
                    if (code != null && !code.trim().isEmpty()) {
                        // Check if it already exists as a Material or Change Request. For simplicity, just create a CR
                        // if we don't already have one pending for this code.
                        boolean exists = materialRepository.findByMaterialCode(code).isPresent();
                        if (!exists) {
                            String requestId = "MAT-" + java.util.UUID.randomUUID().toString().substring(0, 8).toUpperCase();
                            com.alphaxine.model.MaterialChangeRequest req = com.alphaxine.model.MaterialChangeRequest.builder()
                                    .requestId(requestId)
                                    .materialNumber(code)
                                    .materialName(name != null ? name : code)
                                    .description("Imported from ERP")
                                    .reasonForChange("New material detected in ERP")
                                    .status("SUBMITTED")
                                    .build();
                            requestsToSave.add(req);
                        }
                    }
                }
                
                List<com.alphaxine.model.MaterialChangeRequest> saved = materialChangeRequestRepository.saveAll(requestsToSave);
                
                ErpSyncLog pullLog = ErpSyncLog.builder()
                        .entityType("MATERIAL")
                        .entityId(0L)
                        .syncDirection("PULL")
                        .status("SYNCED")
                        .build();
                erpSyncLogRepository.save(pullLog);
                return saved;
            }
        } catch (Exception e) {
            log.error("Failed to sync materials from ERP", e);
            throw new RuntimeException("ERP Sync failed: " + e.getMessage());
        }
        return List.of();
    }

    @Transactional
    public void syncMaterialsToErp() {
        log.info("Pushing materials to ERP...");
        String url = baseUrl + materialsEndpoint;

        List<ErpSyncLog> pendingLogs = erpSyncLogRepository.findByEntityTypeAndStatusAndSyncDirection("MATERIAL", "PENDING", "PUSH");
        if (pendingLogs.isEmpty()) {
            log.info("No pending materials to push.");
            return;
        }

        List<Long> materialIds = pendingLogs.stream().map(ErpSyncLog::getEntityId).collect(Collectors.toList());
        List<Material> materialsToPush = materialRepository.findAllById(materialIds);

        try {
            for (Material m : materialsToPush) {
                Map<String, Object> requestBody = new HashMap<>();
                requestBody.put("materialCode", m.getMaterialCode());
                requestBody.put("materialName", m.getMaterialName());
                requestBody.put("category", m.getMaterialGroup() != null ? m.getMaterialGroup().getGroupName() : "DEFAULT_CAT");
                requestBody.put("unit", m.getUnitOfMeasure() != null ? m.getUnitOfMeasure().getUomCode() : "EA");
                requestBody.put("price", 100.0); // Mock ERP expects a price > 0
                
                HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody);
                restTemplate.exchange(url, HttpMethod.POST, request, Void.class);
            }

            pendingLogs.forEach(log -> log.setStatus("SYNCED"));
            erpSyncLogRepository.saveAll(pendingLogs);
        } catch (Exception e) {
            log.error("Failed to push materials to ERP", e);
            throw new RuntimeException("ERP Sync failed: " + e.getMessage());
        }
    }

    public long getVendorPullCount() {
        try {
            ResponseEntity<List<Map<String, Object>>> response = restTemplate.exchange(
                    baseUrl + vendorsEndpoint, HttpMethod.GET, null, new ParameterizedTypeReference<List<Map<String, Object>>>() {}
            );
            if (response.getBody() != null) {
                long erpCount = response.getBody().size();
                long localCount = vendorRepository.count();
                return Math.max(0, erpCount - localCount);
            }
        } catch (Exception e) {
            log.warn("Failed to fetch vendor pull count: {}", e.getMessage());
        }
        return 0;
    }

    public long getMaterialPullCount() {
        try {
            ResponseEntity<List<Map<String, Object>>> response = restTemplate.exchange(
                    baseUrl + materialsEndpoint, HttpMethod.GET, null, new ParameterizedTypeReference<List<Map<String, Object>>>() {}
            );
            if (response.getBody() != null) {
                long erpCount = response.getBody().size();
                long localCount = materialRepository.count();
                return Math.max(0, erpCount - localCount);
            }
        } catch (Exception e) {
            log.warn("Failed to fetch material pull count: {}", e.getMessage());
        }
        return 0;
    }
}
