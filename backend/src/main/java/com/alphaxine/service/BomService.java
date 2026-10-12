package com.alphaxine.service;

import com.alphaxine.dto.BOMChangeRequestDTO;
import com.alphaxine.dto.PartDTO;
import com.alphaxine.dto.MaterialDTO;
import com.alphaxine.dto.UsageDTO;
import java.util.List;
import java.util.Map;

public interface BomService {
    BOMChangeRequestDTO createBom(BOMChangeRequestDTO bomDTO);
    BOMChangeRequestDTO getBomById(Long id);
    BOMChangeRequestDTO getBomByRequestId(String requestId);
    List<BOMChangeRequestDTO> getBomList();
    BOMChangeRequestDTO updateStatus(Long id, String status);
    BOMChangeRequestDTO updateStatusByRequestId(String requestId, String status);
    List<BOMChangeRequestDTO> getApprovedBoms();
    Map<String, Object> uploadBom(Map<String, Object> bomData);
    Map<String, Object> getMyChangeRequests(String username);
    
    // Dropdown data methods
    List<PartDTO> getAllParts();
    PartDTO savePart(PartDTO partDTO);
    PartDTO updatePart(Long id, PartDTO partDTO);
    
    List<MaterialDTO> getAllMaterials();
    List<MaterialDTO> searchMaterials(String query);
    
    List<UsageDTO> getAllUsages();
    UsageDTO saveUsage(UsageDTO usageDTO);
    UsageDTO updateUsage(Long id, UsageDTO usageDTO);
}
