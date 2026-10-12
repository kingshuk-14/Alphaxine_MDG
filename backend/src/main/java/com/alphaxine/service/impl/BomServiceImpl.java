package com.alphaxine.service.impl;

import com.alphaxine.service.BomService;
import com.alphaxine.dto.BOMChangeRequestDTO;
import com.alphaxine.dto.PartDTO;
import com.alphaxine.dto.MaterialDTO;
import com.alphaxine.dto.UsageDTO;
import com.alphaxine.dto.BOMComponentDTO;
import com.alphaxine.model.*;
import com.alphaxine.repository.*;
import com.alphaxine.service.DynamicValidationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.ArrayList;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class BomServiceImpl implements BomService {

    @Autowired
    private BOMChangeRequestRepository bomChangeRequestRepository;

    @Autowired
    private BOMComponentRepository bomComponentRepository;

    @Autowired
    private PartRepository partRepository;

    @Autowired
    private MaterialRepository materialRepository;

    @Autowired
    private UsageRepository usageRepository;

    @Autowired
    private BOMRecordRepository bomRecordRepository;

    @Autowired
    private BOMRecordComponentRepository bomRecordComponentRepository;

    @Autowired
    private DynamicValidationService dynamicValidationService;

    @Autowired
    private BomTemplateRepository bomTemplateRepository;

    @Autowired
    private com.alphaxine.service.AuditTrailService auditTrailService;

    @Autowired
    private com.alphaxine.service.DroolsRuleEngineService droolsRuleEngineService;

    @Override
    public BOMChangeRequestDTO createBom(BOMChangeRequestDTO bomDTO) {
        BOMChangeRequest bomChangeRequest = new BOMChangeRequest();
        
        // Generate request ID
        String requestId = generateRequestId();
        bomChangeRequest.setRequestId(requestId);
        
        bomChangeRequest.setDescription(bomDTO.getDescription());
        bomChangeRequest.setType(bomDTO.getType());
        bomChangeRequest.setDueDate(bomDTO.getDueDate());
        bomChangeRequest.setPriority(bomDTO.getPriority());
        bomChangeRequest.setReason(bomDTO.getReason());
        bomChangeRequest.setChangeExplanation(bomDTO.getChangeExplanation());
        bomChangeRequest.setUnrecognizedNotes(bomDTO.getUnrecognizedNotes());
        bomChangeRequest.setSubmittedBy(bomDTO.getSubmittedBy());

        if (bomDTO.getTemplateId() != null) {
            BomTemplate template = bomTemplateRepository.findById(bomDTO.getTemplateId())
                    .orElseThrow(() -> new IllegalArgumentException("Template not found"));
            bomChangeRequest.setBomTemplate(template);
            bomChangeRequest.setDynamicData(bomDTO.getDynamicData());

            if (bomDTO.getDynamicItems() != null && !bomDTO.getDynamicItems().isEmpty()) {
                List<BomDynamicItem> dynamicItems = bomDTO.getDynamicItems().stream().map(itemData -> {
                    BomDynamicItem item = new BomDynamicItem();
                    item.setBomChangeRequest(bomChangeRequest);
                    item.setItemData(itemData);
                    return item;
                }).collect(Collectors.toList());
                bomChangeRequest.setDynamicItems(dynamicItems);
            }
        } else {
            // Manual workflow: custom columns and items
            if (bomDTO.getCustomColumns() != null && !bomDTO.getCustomColumns().isEmpty()) {
                bomChangeRequest.setCustomColumns(bomDTO.getCustomColumns());
            }

            if (bomDTO.getDynamicItems() != null && !bomDTO.getDynamicItems().isEmpty()) {
                List<BomDynamicItem> dynamicItems = bomDTO.getDynamicItems().stream().map(itemData -> {
                    BomDynamicItem item = new BomDynamicItem();
                    item.setBomChangeRequest(bomChangeRequest);
                    item.setItemData(itemData);
                    return item;
                }).collect(Collectors.toList());
                bomChangeRequest.setDynamicItems(dynamicItems);
            }
        }
        
        if (bomDTO.getPartId() != null) {
            Part part = partRepository.findById(bomDTO.getPartId()).orElse(null);
            bomChangeRequest.setPart(part);
        }
        
        if (bomDTO.getUsageId() != null) {
            Usage usage = usageRepository.findById(bomDTO.getUsageId()).orElse(null);
            bomChangeRequest.setUsage(usage);
        }
        
        if (bomDTO.getMaterialId() != null) {
            if (bomChangeRequestRepository.existsByMaterialIdAndStatus(bomDTO.getMaterialId(), "SUBMITTED")) {
                throw new IllegalStateException("An active Change Request already exists for this Material.");
            }
            Material material = materialRepository.findById(bomDTO.getMaterialId()).orElse(null);
            bomChangeRequest.setMaterial(material);
        }
        
        // Execute Drools rules for BOM Change Request
        if (droolsRuleEngineService != null) {
            droolsRuleEngineService.fireRulesForEntity(bomChangeRequest);
        }
        
        // Save BOM Change Request first
        BOMChangeRequest saved = bomChangeRequestRepository.save(bomChangeRequest);
        
        // Save components if any
        if (bomDTO.getComponents() != null && !bomDTO.getComponents().isEmpty()) {
            List<BOMComponent> components = bomDTO.getComponents().stream().map(compDTO -> {
                BOMComponent component = new BOMComponent();
                component.setBomChangeRequest(saved);
                component.setComponentNumber(compDTO.getComponentNumber());
                component.setDescription(compDTO.getDescription());
                component.setQuantity(compDTO.getQuantity());
                component.setUnitOfMeasure(compDTO.getUnitOfMeasure());
                return component;
            }).collect(Collectors.toList());
            
            bomComponentRepository.saveAll(components);
            saved.setComponents(components);
        }
        
        // Log Audit Trail
        auditTrailService.logStatusChange(saved.getRequestId(), "BOM", "Draft", "SUBMITTED", null);
        
        return convertToDTO(saved);
    }

    @Override
    public BOMChangeRequestDTO getBomById(Long id) {
        return bomChangeRequestRepository.findById(id)
                .map(this::convertToDTO)
                .orElse(null);
    }

    @Override
    public BOMChangeRequestDTO getBomByRequestId(String requestId) {
        return bomChangeRequestRepository.findByRequestId(requestId)
                .map(this::convertToDTO)
                .orElse(null);
    }

    @Override
    public List<BOMChangeRequestDTO> getBomList() {
        return bomChangeRequestRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public BOMChangeRequestDTO updateStatus(Long id, String status) {
        BOMChangeRequest bom = bomChangeRequestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("BOM not found with id: " + id));
        bom.setStatus(status);
        BOMChangeRequest updated = bomChangeRequestRepository.save(bom);
        
        // Log Audit Trail
        String stage = "APPROVED".equals(status) ? "ERP Sync" : "Governance";
        auditTrailService.logStatusChange(updated.getRequestId(), "BOM", stage, status, null);
        
        return convertToDTO(updated);
    }

    @Override
    public BOMChangeRequestDTO updateStatusByRequestId(String requestId, String status) {
        BOMChangeRequest bom = bomChangeRequestRepository.findByRequestId(requestId)
                .orElseThrow(() -> new RuntimeException("BOM not found with requestId: " + requestId));
        bom.setStatus(status);
        BOMChangeRequest updated = bomChangeRequestRepository.save(bom);
        
        if ("APPROVED".equals(status) && updated.getMaterial() != null) {
            Long materialId = updated.getMaterial().getId();
            
            BOMRecord newRecord = new BOMRecord();
            newRecord.setMaterial(updated.getMaterial());
            newRecord.setPart(updated.getPart());
            newRecord.setUsage(updated.getUsage());
            newRecord.setBomTemplate(updated.getBomTemplate());
            newRecord.setDynamicData(updated.getDynamicData());
            
            java.util.Optional<BOMRecord> existingOpt = bomRecordRepository.findByMaterialIdAndIsActiveTrue(materialId);
            if (existingOpt.isPresent()) {
                BOMRecord existing = existingOpt.get();
                existing.setIsActive(false);
                bomRecordRepository.save(existing);
                newRecord.setVersion(existing.getVersion() + 1);
            } else {
                newRecord.setVersion(1);
            }
            newRecord.setIsActive(true);
            
            BOMRecord savedRecord = bomRecordRepository.save(newRecord);
            
            if (updated.getComponents() != null && !updated.getComponents().isEmpty()) {
                List<BOMRecordComponent> recordComponents = updated.getComponents().stream().map(comp -> {
                    BOMRecordComponent rc = new BOMRecordComponent();
                    rc.setBomRecord(savedRecord);
                    rc.setComponentNumber(comp.getComponentNumber());
                    rc.setDescription(comp.getDescription());
                    rc.setQuantity(comp.getQuantity());
                    rc.setUnitOfMeasure(comp.getUnitOfMeasure());
                    return rc;
                }).collect(Collectors.toList());
                bomRecordComponentRepository.saveAll(recordComponents);
            }
        }
        
        // Log Audit Trail
        String stage = "APPROVED".equals(status) ? "ERP Sync" : "Governance";
        auditTrailService.logStatusChange(updated.getRequestId(), "BOM", stage, status, null);
        
        return convertToDTO(updated);
    }

    @Override
    public List<BOMChangeRequestDTO> getApprovedBoms() {
        return bomChangeRequestRepository.findByStatus("APPROVED").stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public Map<String, Object> uploadBom(Map<String, Object> bomData) {
        return new HashMap<>();
    }

    @Override
    public Map<String, Object> getMyChangeRequests(String username) {
        List<BOMChangeRequestDTO> boms = bomChangeRequestRepository.findBySubmittedBy(username).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("data", boms);
        return response;
    }

    @Override
    public List<PartDTO> getAllParts() {
        return partRepository.findByIsActiveTrue().stream()
                .map(part -> new PartDTO(part.getId(), part.getPartNumber(), part.getPartName(), part.getDescription()))
                .collect(Collectors.toList());
    }

    @Override
    public PartDTO savePart(PartDTO partDTO) {
        Part part = new Part();
        part.setPartNumber(partDTO.getPartNumber());
        part.setPartName(partDTO.getPartName());
        part.setDescription(partDTO.getDescription());
        part.setIsActive(true);
        
        Part saved = partRepository.save(part);
        return new PartDTO(saved.getId(), saved.getPartNumber(), saved.getPartName(), saved.getDescription());
    }

    @Override
    public PartDTO updatePart(Long id, PartDTO partDTO) {
        Part part = partRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Part not found with id: " + id));
        
        part.setPartNumber(partDTO.getPartNumber());
        part.setPartName(partDTO.getPartName());
        part.setDescription(partDTO.getDescription());
        
        Part updated = partRepository.save(part);
        return new PartDTO(updated.getId(), updated.getPartNumber(), updated.getPartName(), updated.getDescription());
    }

    @Override
    public List<MaterialDTO> getAllMaterials() {
        return materialRepository.findByIsActiveTrue().stream()
                .map(material -> new MaterialDTO(
                        material.getId(),
                        material.getMaterialCode(),
                        material.getMaterialName(),
                        material.getDescription(),
                        material.getMaterialType() != null ? material.getMaterialType().getId() : null,
                        material.getMaterialType() != null ? material.getMaterialType().getTypeName() : null,
                        material.getMaterialGroup() != null ? material.getMaterialGroup().getId() : null,
                        material.getMaterialGroup() != null ? material.getMaterialGroup().getGroupName() : null,
                        material.getUnitOfMeasure() != null ? material.getUnitOfMeasure().getId() : null,
                        material.getUnitOfMeasure() != null ? material.getUnitOfMeasure().getUomName() : null,
                        material.getIsActive()
                ))
                .collect(Collectors.toList());
    }

    @Override
    public List<MaterialDTO> searchMaterials(String query) {
        List<Material> results = materialRepository.findByMaterialNameContainingIgnoreCaseAndIsActiveTrue(query);
        if (results.isEmpty()) {
            results = materialRepository.findByMaterialCodeContainingIgnoreCaseAndIsActiveTrue(query);
        }
        return results.stream()
                .map(material -> new MaterialDTO(
                        material.getId(),
                        material.getMaterialCode(),
                        material.getMaterialName(),
                        material.getDescription(),
                        material.getMaterialType() != null ? material.getMaterialType().getId() : null,
                        material.getMaterialType() != null ? material.getMaterialType().getTypeName() : null,
                        material.getMaterialGroup() != null ? material.getMaterialGroup().getId() : null,
                        material.getMaterialGroup() != null ? material.getMaterialGroup().getGroupName() : null,
                        material.getUnitOfMeasure() != null ? material.getUnitOfMeasure().getId() : null,
                        material.getUnitOfMeasure() != null ? material.getUnitOfMeasure().getUomName() : null,
                        material.getIsActive()
                ))
                .collect(Collectors.toList());
    }

    @Override
    public List<UsageDTO> getAllUsages() {
        return usageRepository.findByIsActiveTrue().stream()
                .map(usage -> new UsageDTO(usage.getId(), usage.getUsageCode(), usage.getUsageName(), usage.getDescription()))
                .collect(Collectors.toList());
    }

    @Override
    public UsageDTO saveUsage(UsageDTO usageDTO) {
        Usage usage = new Usage();
        usage.setUsageCode(usageDTO.getUsageCode());
        usage.setUsageName(usageDTO.getUsageName());
        usage.setDescription(usageDTO.getDescription());
        usage.setIsActive(true);
        
        Usage saved = usageRepository.save(usage);
        return new UsageDTO(saved.getId(), saved.getUsageCode(), saved.getUsageName(), saved.getDescription());
    }

    @Override
    public UsageDTO updateUsage(Long id, UsageDTO usageDTO) {
        Usage usage = usageRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Usage not found with id: " + id));
        
        usage.setUsageCode(usageDTO.getUsageCode());
        usage.setUsageName(usageDTO.getUsageName());
        usage.setDescription(usageDTO.getDescription());
        
        Usage updated = usageRepository.save(usage);
        return new UsageDTO(updated.getId(), updated.getUsageCode(), updated.getUsageName(), updated.getDescription());
    }

    // Helper methods
    private String generateRequestId() {
        return "BOM-" + java.util.UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }

    private BOMChangeRequestDTO convertToDTO(BOMChangeRequest bom) {
        if (bom == null) return null;
        BOMChangeRequestDTO dto = new BOMChangeRequestDTO();
        dto.setId(bom.getId());
        dto.setRequestId(bom.getRequestId());
        dto.setDescription(bom.getDescription());
        dto.setType(bom.getType());
        dto.setDueDate(bom.getDueDate());
        dto.setPriority(bom.getPriority());
        dto.setReason(bom.getReason());
        
        if (bom.getPart() != null) {
            dto.setPartId(bom.getPart().getId());
            dto.setPartName(bom.getPart().getPartName());
        }
        
        if (bom.getUsage() != null) {
            dto.setUsageId(bom.getUsage().getId());
            dto.setUsageName(bom.getUsage().getUsageName());
        }
        
        if (bom.getMaterial() != null) {
            dto.setMaterialId(bom.getMaterial().getId());
            dto.setMaterialName(bom.getMaterial().getMaterialName());
        }
        
        dto.setChangeExplanation(bom.getChangeExplanation());
        dto.setUnrecognizedNotes(bom.getUnrecognizedNotes());
        dto.setSubmittedBy(bom.getSubmittedBy());
        dto.setStatus(bom.getStatus());
        if (bom.getCreatedAt() != null) {
            dto.setCreatedAt(bom.getCreatedAt().toString());
        }

        if (bom.getBomTemplate() != null) {
            dto.setTemplateId(bom.getBomTemplate().getId());
        } else {
            dto.setCustomColumns(bom.getCustomColumns());
        }
        dto.setDynamicData(bom.getDynamicData());
        
        if (bom.getDynamicItems() != null) {
            dto.setDynamicItems(bom.getDynamicItems().stream()
                .map(BomDynamicItem::getItemData)
                .collect(Collectors.toList()));
        } else {
            dto.setDynamicItems(new ArrayList<>());
        }
        
        if (bom.getComponents() != null) {
            List<BOMComponentDTO> componentDTOs = bom.getComponents().stream()
                    .map(comp -> {
                        BOMComponentDTO cDto = new BOMComponentDTO();
                        cDto.setId(comp.getId());
                        cDto.setComponentNumber(comp.getComponentNumber());
                        cDto.setDescription(comp.getDescription());
                        cDto.setQuantity(comp.getQuantity());
                        cDto.setUnitOfMeasure(comp.getUnitOfMeasure());
                        return cDto;
                    })
                    .collect(Collectors.toList());
            dto.setComponents(componentDTOs);
        } else {
            dto.setComponents(new ArrayList<>());
        }
        
        return dto;
    }
}

