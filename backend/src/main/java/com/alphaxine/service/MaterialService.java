package com.alphaxine.service;

import com.alphaxine.dto.*;
import java.util.List;

public interface MaterialService {
    MaterialChangeRequestDTO createMaterialChangeRequest(MaterialChangeRequestDTO dto);
    MaterialChangeRequestDTO getMaterialChangeRequestById(Long id);
    MaterialChangeRequestDTO getMaterialChangeRequestByRequestId(String requestId);
    List<MaterialChangeRequestDTO> getAllMaterialChangeRequests();
    List<MaterialChangeRequestDTO> getMyMaterialChangeRequests(String username);
    MaterialChangeRequestDTO updateRequestStatus(String requestId, String status);
    List<MaterialTypeDTO> getMaterialTypes();
    List<MaterialGroupDTO> getMaterialGroups();
    List<UnitOfMeasureDTO> getUnitOfMeasures();
    List<MaterialDTO> getAllMaterials();
    List<MaterialDTO> searchMaterials(String query);
}
