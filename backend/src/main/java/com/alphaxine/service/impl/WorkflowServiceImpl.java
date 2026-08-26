package com.alphaxine.service.impl;

import com.alphaxine.dto.BOMChangeRequestDTO;
import com.alphaxine.dto.MaterialChangeRequestDTO;
import com.alphaxine.dto.VendorDTO;
import com.alphaxine.model.BOMChangeRequest;
import com.alphaxine.model.MaterialChangeRequest;
import com.alphaxine.model.Vendor;
import com.alphaxine.repository.BOMChangeRequestRepository;
import com.alphaxine.repository.MaterialChangeRequestRepository;
import com.alphaxine.repository.VendorRepository;
import com.alphaxine.service.WorkflowService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class WorkflowServiceImpl implements WorkflowService {

    @Autowired
    private MaterialChangeRequestRepository materialChangeRequestRepository;

    @Autowired
    private BOMChangeRequestRepository bomChangeRequestRepository;

    @Autowired
    private VendorRepository vendorRepository;

    @Override
    public Map<String, Object> getPendingApprovals() {
        Map<String, Object> response = new HashMap<>();
        
        try {
            // Fetch pending material requests (SUBMITTED status)
            List<MaterialChangeRequest> pendingMaterialRequests = 
                materialChangeRequestRepository.findByStatus("SUBMITTED");
            
            // Fetch pending BOM requests (SUBMITTED status)
            List<BOMChangeRequest> pendingBomRequests = 
                bomChangeRequestRepository.findByStatus("SUBMITTED");
            
            // Fetch pending vendor requests (PENDING status)
            List<Vendor> pendingVendorRequests = 
                vendorRepository.findByStatus("PENDING");
            
            // Convert to DTOs
            List<Map<String, Object>> allPendingRequests = new ArrayList<>();
            
            // Add material requests
            for (MaterialChangeRequest materialRequest : pendingMaterialRequests) {
                Map<String, Object> requestMap = new HashMap<>();
                requestMap.put("id", materialRequest.getId());
                requestMap.put("requestId", materialRequest.getRequestId());
                requestMap.put("type", "MATERIAL");
                requestMap.put("materialName", materialRequest.getMaterialName());
                requestMap.put("materialNumber", materialRequest.getMaterialNumber());
                requestMap.put("materialTypeName", materialRequest.getMaterialType() != null ? 
                    materialRequest.getMaterialType().getTypeName() : "");
                requestMap.put("materialGroupName", materialRequest.getMaterialGroup() != null ? 
                    materialRequest.getMaterialGroup().getGroupName() : "");
                requestMap.put("description", materialRequest.getDescription());
                requestMap.put("reasonForChange", materialRequest.getReasonForChange());
                requestMap.put("status", materialRequest.getStatus());
                requestMap.put("submittedBy", materialRequest.getSubmittedBy());
                requestMap.put("createdAt", materialRequest.getCreatedAt());
                requestMap.put("updatedAt", materialRequest.getUpdatedAt());
                allPendingRequests.add(requestMap);
            }
            
            // Add BOM requests
            for (BOMChangeRequest bomRequest : pendingBomRequests) {
                Map<String, Object> requestMap = new HashMap<>();
                requestMap.put("id", bomRequest.getId());
                requestMap.put("requestId", bomRequest.getRequestId());
                requestMap.put("type", "BOM");
                requestMap.put("partName", bomRequest.getPart() != null ? 
                    bomRequest.getPart().getPartName() : "");
                requestMap.put("description", bomRequest.getDescription());
                requestMap.put("dueDate", bomRequest.getDueDate());
                requestMap.put("priority", bomRequest.getPriority());
                requestMap.put("reason", bomRequest.getReason());
                requestMap.put("changeExplanation", bomRequest.getChangeExplanation());
                requestMap.put("status", bomRequest.getStatus());
                requestMap.put("submittedBy", bomRequest.getSubmittedBy());
                requestMap.put("createdAt", bomRequest.getCreatedAt());
                requestMap.put("updatedAt", bomRequest.getUpdatedAt());
                allPendingRequests.add(requestMap);
            }
            
            // Add Vendor requests
            for (Vendor vendorRequest : pendingVendorRequests) {
                Map<String, Object> requestMap = new HashMap<>();
                requestMap.put("id", vendorRequest.getId());
                requestMap.put("type", "VENDOR");
                requestMap.put("vendorName", vendorRequest.getVendorName());
                requestMap.put("vendorNumber", vendorRequest.getVendorNumber());
                requestMap.put("vendorTypeName", vendorRequest.getVendorType() != null ? 
                    vendorRequest.getVendorType().getTypeName() : "");
                requestMap.put("countryName", vendorRequest.getCountry() != null ? 
                    vendorRequest.getCountry().getCountryName() : "");
                requestMap.put("currencyName", vendorRequest.getCurrency() != null ? 
                    vendorRequest.getCurrency().getCurrencyCode() : "");
                requestMap.put("reasonForChange", vendorRequest.getReasonForChange());
                requestMap.put("status", vendorRequest.getStatus());
                requestMap.put("submittedBy", vendorRequest.getSubmittedBy());
                requestMap.put("createdAt", vendorRequest.getCreatedAt());
                requestMap.put("updatedAt", vendorRequest.getUpdatedAt());
                allPendingRequests.add(requestMap);
            }
            
            response.put("success", true);
            response.put("data", allPendingRequests);
            response.put("materialPendingCount", pendingMaterialRequests.size());
            response.put("bomPendingCount", pendingBomRequests.size());
            response.put("vendorPendingCount", pendingVendorRequests.size());
            response.put("totalPendingCount", allPendingRequests.size());
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error fetching pending approvals: " + e.getMessage());
            response.put("data", new ArrayList<>());
        }
        
        return response;
    }

    @Override
    public Map<String, Object> getCompletedRequests() {
        Map<String, Object> response = new HashMap<>();
        
        try {
            // Fetch completed material requests (APPROVED status)
            List<MaterialChangeRequest> completedMaterialRequests = 
                materialChangeRequestRepository.findByStatus("APPROVED");
            
            // Fetch completed BOM requests (APPROVED status)
            List<BOMChangeRequest> completedBomRequests = 
                bomChangeRequestRepository.findByStatus("APPROVED");
            
            // Fetch completed vendor requests (APPROVED status)
            List<Vendor> completedVendorRequests = 
                vendorRepository.findByStatus("APPROVED");
            
            // Convert to DTOs
            List<Map<String, Object>> allCompletedRequests = new ArrayList<>();
            
            // Add material requests
            for (MaterialChangeRequest materialRequest : completedMaterialRequests) {
                Map<String, Object> requestMap = new HashMap<>();
                requestMap.put("id", materialRequest.getId());
                requestMap.put("requestId", materialRequest.getRequestId());
                requestMap.put("type", "MATERIAL");
                requestMap.put("materialName", materialRequest.getMaterialName());
                requestMap.put("materialNumber", materialRequest.getMaterialNumber());
                requestMap.put("materialTypeName", materialRequest.getMaterialType() != null ? 
                    materialRequest.getMaterialType().getTypeName() : "");
                requestMap.put("materialGroupName", materialRequest.getMaterialGroup() != null ? 
                    materialRequest.getMaterialGroup().getGroupName() : "");
                requestMap.put("description", materialRequest.getDescription());
                requestMap.put("reasonForChange", materialRequest.getReasonForChange());
                requestMap.put("status", materialRequest.getStatus());
                requestMap.put("submittedBy", materialRequest.getSubmittedBy());
                requestMap.put("createdAt", materialRequest.getCreatedAt());
                requestMap.put("updatedAt", materialRequest.getUpdatedAt());
                allCompletedRequests.add(requestMap);
            }
            
            // Add BOM requests
            for (BOMChangeRequest bomRequest : completedBomRequests) {
                Map<String, Object> requestMap = new HashMap<>();
                requestMap.put("id", bomRequest.getId());
                requestMap.put("requestId", bomRequest.getRequestId());
                requestMap.put("type", "BOM");
                requestMap.put("partName", bomRequest.getPart() != null ? 
                    bomRequest.getPart().getPartName() : "");
                requestMap.put("description", bomRequest.getDescription());
                requestMap.put("dueDate", bomRequest.getDueDate());
                requestMap.put("priority", bomRequest.getPriority());
                requestMap.put("reason", bomRequest.getReason());
                requestMap.put("changeExplanation", bomRequest.getChangeExplanation());
                requestMap.put("status", bomRequest.getStatus());
                requestMap.put("submittedBy", bomRequest.getSubmittedBy());
                requestMap.put("createdAt", bomRequest.getCreatedAt());
                requestMap.put("updatedAt", bomRequest.getUpdatedAt());
                allCompletedRequests.add(requestMap);
            }
            
            // Add Vendor requests
            for (Vendor vendorRequest : completedVendorRequests) {
                Map<String, Object> requestMap = new HashMap<>();
                requestMap.put("id", vendorRequest.getId());
                requestMap.put("type", "VENDOR");
                requestMap.put("vendorName", vendorRequest.getVendorName());
                requestMap.put("vendorNumber", vendorRequest.getVendorNumber());
                requestMap.put("vendorTypeName", vendorRequest.getVendorType() != null ? 
                    vendorRequest.getVendorType().getTypeName() : "");
                requestMap.put("countryName", vendorRequest.getCountry() != null ? 
                    vendorRequest.getCountry().getCountryName() : "");
                requestMap.put("currencyName", vendorRequest.getCurrency() != null ? 
                    vendorRequest.getCurrency().getCurrencyCode() : "");
                requestMap.put("reasonForChange", vendorRequest.getReasonForChange());
                requestMap.put("status", vendorRequest.getStatus());
                requestMap.put("submittedBy", vendorRequest.getSubmittedBy());
                requestMap.put("createdAt", vendorRequest.getCreatedAt());
                requestMap.put("updatedAt", vendorRequest.getUpdatedAt());
                allCompletedRequests.add(requestMap);
            }
            
            response.put("success", true);
            response.put("data", allCompletedRequests);
            response.put("materialCompletedCount", completedMaterialRequests.size());
            response.put("bomCompletedCount", completedBomRequests.size());
            response.put("vendorCompletedCount", completedVendorRequests.size());
            response.put("totalCompletedCount", allCompletedRequests.size());
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error fetching completed requests: " + e.getMessage());
            response.put("data", new ArrayList<>());
        }
        
        return response;
    }

    @Override
    public Map<String, Object> getChangeDocuments() {
        return new HashMap<>();
    }
}
