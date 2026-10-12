package com.alphaxine.service.impl;

import com.alphaxine.dto.*;
import com.alphaxine.model.*;
import com.alphaxine.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;
import java.util.UUID;

@Service
@Transactional
public class MaterialServiceImpl implements com.alphaxine.service.MaterialService {

    @Autowired
    private MaterialChangeRequestRepository materialChangeRequestRepository;

    @Autowired
    private MaterialTypeRepository materialTypeRepository;

    @Autowired
    private MaterialGroupRepository materialGroupRepository;

    @Autowired
    private UnitOfMeasureRepository unitOfMeasureRepository;

    @Autowired
    private MaterialRepository materialRepository;

    @Autowired
    private com.alphaxine.repository.ErpSyncLogRepository erpSyncLogRepository;
    
    @Autowired
    private com.alphaxine.service.DroolsRuleEngineService droolsRuleEngineService;

    @Autowired
    private com.alphaxine.service.AuditTrailService auditTrailService;

    @Override
    public MaterialChangeRequestDTO createMaterialChangeRequest(MaterialChangeRequestDTO dto) {
        // Generate unique request ID
        String requestId = "MAT-" + UUID.randomUUID().toString().substring(0, 7).toUpperCase();

        MaterialChangeRequest changeRequest = MaterialChangeRequest.builder()
                .requestId(requestId)
                .materialNumber(dto.getMaterialNumber())
                .materialName(dto.getMaterialName())
                .description(dto.getDescription())
                .reasonForChange(dto.getReasonForChange())
                .submittedBy(dto.getSubmittedBy())
                .status("SUBMITTED")
                .build();

        // Set relationships if IDs are provided
        if (dto.getMaterialTypeId() != null) {
            MaterialType materialType = materialTypeRepository.findById(dto.getMaterialTypeId()).orElse(null);
            changeRequest.setMaterialType(materialType);
        }

        if (dto.getMaterialGroupId() != null) {
            MaterialGroup materialGroup = materialGroupRepository.findById(dto.getMaterialGroupId()).orElse(null);
            changeRequest.setMaterialGroup(materialGroup);
        }

        if (dto.getUnitOfMeasureId() != null) {
            UnitOfMeasure unitOfMeasure = unitOfMeasureRepository.findById(dto.getUnitOfMeasureId()).orElse(null);
            changeRequest.setUnitOfMeasure(unitOfMeasure);
        }

        // Apply rules before saving
        droolsRuleEngineService.fireRulesForEntity(changeRequest);

        MaterialChangeRequest savedChangeRequest = materialChangeRequestRepository.save(changeRequest);
        
        // Log Audit Trail
        auditTrailService.logStatusChange(savedChangeRequest.getRequestId(), "MATERIAL", "Draft", "SUBMITTED", null);

        return entityToDto(savedChangeRequest);
    }

    @Override
    public MaterialChangeRequestDTO getMaterialChangeRequestById(Long id) {
        MaterialChangeRequest changeRequest = materialChangeRequestRepository.findById(id).orElse(null);
        return changeRequest != null ? entityToDto(changeRequest) : null;
    }

    @Override
    public MaterialChangeRequestDTO getMaterialChangeRequestByRequestId(String requestId) {
        MaterialChangeRequest changeRequest = materialChangeRequestRepository.findByRequestId(requestId).orElse(null);
        return changeRequest != null ? entityToDto(changeRequest) : null;
    }

    @Override
    public List<MaterialChangeRequestDTO> getAllMaterialChangeRequests() {
        List<MaterialChangeRequest> changeRequests = materialChangeRequestRepository.findAll();
        // Sort by createdAt descending
        return changeRequests.stream()
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                .map(this::entityToDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<MaterialChangeRequestDTO> getMyMaterialChangeRequests(String username) {
        List<MaterialChangeRequest> changeRequests = materialChangeRequestRepository.findBySubmittedBy(username);
        // Sort by createdAt descending
        return changeRequests.stream()
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                .map(this::entityToDto)
                .collect(Collectors.toList());
    }

    @Override
    public MaterialChangeRequestDTO updateRequestStatus(String requestId, String status) {
        MaterialChangeRequest request = materialChangeRequestRepository.findByRequestId(requestId)
                .orElseThrow(() -> new RuntimeException("Request not found: " + requestId));
        
        request.setStatus(status);
        
        // If approved, create a Material record in the 'materials' table
        if ("APPROVED".equals(status)) {
            Material material = Material.builder()
                    .materialCode(request.getMaterialNumber())
                    .materialName(request.getMaterialName())
                    .description(request.getDescription())
                    .materialType(request.getMaterialType())
                    .materialGroup(request.getMaterialGroup())
                    .unitOfMeasure(request.getUnitOfMeasure())
                    .isActive(true)
                    .build();
            
            // Apply rules before saving
            droolsRuleEngineService.fireRulesForEntity(material);

            Material savedMaterial = materialRepository.save(material);
            request.setMaterial(savedMaterial);

            com.alphaxine.model.ErpSyncLog log = com.alphaxine.model.ErpSyncLog.builder()
                    .entityType("MATERIAL")
                    .entityId(savedMaterial.getId())
                    .syncDirection("PUSH")
                    .status("PENDING")
                    .build();
            erpSyncLogRepository.save(log);
        }
        
        MaterialChangeRequest saved = materialChangeRequestRepository.save(request);
        
        // Log Audit Trail
        String stage = "APPROVED".equals(status) ? "ERP Sync" : "Governance";
        auditTrailService.logStatusChange(saved.getRequestId(), "MATERIAL", stage, status, null);

        return entityToDto(saved);
    }

    @Override
    public List<MaterialTypeDTO> getMaterialTypes() {
        List<MaterialType> materialTypes = materialTypeRepository.findByIsActiveTrue();
        return materialTypes.stream()
                .map(mt -> new MaterialTypeDTO(mt.getId(), mt.getTypeName(), mt.getDescription(), mt.getIsActive()))
                .collect(Collectors.toList());
    }

    @Override
    public List<MaterialGroupDTO> getMaterialGroups() {
        List<MaterialGroup> materialGroups = materialGroupRepository.findByIsActiveTrue();
        return materialGroups.stream()
                .map(mg -> new MaterialGroupDTO(mg.getId(), mg.getGroupName(), mg.getDescription(), mg.getIsActive()))
                .collect(Collectors.toList());
    }

    @Override
    public List<UnitOfMeasureDTO> getUnitOfMeasures() {
        List<UnitOfMeasure> unitOfMeasures = unitOfMeasureRepository.findByIsActiveTrue();
        return unitOfMeasures.stream()
                .map(uom -> new UnitOfMeasureDTO(uom.getId(), uom.getUomCode(), uom.getUomName(), uom.getDescription(), uom.getIsActive()))
                .collect(Collectors.toList());
    }

    @Override
    public List<MaterialDTO> getAllMaterials() {
        List<Material> materials = materialRepository.findAll();
        return materials.stream()
                .map(this::materialEntityToDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<MaterialDTO> searchMaterials(String query) {
        List<Material> materials = materialRepository.findByMaterialNameContainingIgnoreCaseAndIsActiveTrue(query);
        if (materials.isEmpty()) {
            materials = materialRepository.findByMaterialCodeContainingIgnoreCaseAndIsActiveTrue(query);
        }
        return materials.stream()
                .map(this::materialEntityToDto)
                .collect(Collectors.toList());
    }

    private MaterialChangeRequestDTO entityToDto(MaterialChangeRequest entity) {
        MaterialChangeRequestDTO dto = new MaterialChangeRequestDTO();
        dto.setId(entity.getId());
        dto.setRequestId(entity.getRequestId());
        dto.setMaterialId(entity.getMaterial() != null ? entity.getMaterial().getId() : null);
        dto.setMaterialNumber(entity.getMaterialNumber());
        dto.setMaterialName(entity.getMaterialName());
        dto.setMaterialTypeId(entity.getMaterialType() != null ? entity.getMaterialType().getId() : null);
        dto.setMaterialTypeName(entity.getMaterialType() != null ? entity.getMaterialType().getTypeName() : null);
        dto.setMaterialGroupId(entity.getMaterialGroup() != null ? entity.getMaterialGroup().getId() : null);
        dto.setMaterialGroupName(entity.getMaterialGroup() != null ? entity.getMaterialGroup().getGroupName() : null);
        dto.setUnitOfMeasureId(entity.getUnitOfMeasure() != null ? entity.getUnitOfMeasure().getId() : null);
        dto.setUnitOfMeasureName(entity.getUnitOfMeasure() != null ? entity.getUnitOfMeasure().getUomName() : null);
        dto.setDescription(entity.getDescription());
        dto.setReasonForChange(entity.getReasonForChange());
        dto.setSubmittedBy(entity.getSubmittedBy());
        dto.setStatus(entity.getStatus());
        return dto;
    }

    private MaterialDTO materialEntityToDto(Material entity) {
        MaterialDTO dto = new MaterialDTO();
        dto.setId(entity.getId());
        dto.setMaterialCode(entity.getMaterialCode());
        dto.setMaterialName(entity.getMaterialName());
        dto.setDescription(entity.getDescription());
        dto.setMaterialTypeId(entity.getMaterialType() != null ? entity.getMaterialType().getId() : null);
        dto.setMaterialTypeName(entity.getMaterialType() != null ? entity.getMaterialType().getTypeName() : null);
        dto.setMaterialGroupId(entity.getMaterialGroup() != null ? entity.getMaterialGroup().getId() : null);
        dto.setMaterialGroupName(entity.getMaterialGroup() != null ? entity.getMaterialGroup().getGroupName() : null);
        dto.setUnitOfMeasureId(entity.getUnitOfMeasure() != null ? entity.getUnitOfMeasure().getId() : null);
        dto.setUnitOfMeasureName(entity.getUnitOfMeasure() != null ? entity.getUnitOfMeasure().getUomName() : null);
        dto.setIsActive(entity.getIsActive());
        return dto;
    }
}
