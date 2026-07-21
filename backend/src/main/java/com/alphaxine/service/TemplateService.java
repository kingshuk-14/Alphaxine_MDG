package com.alphaxine.service;

import com.alphaxine.dto.TemplateDTO;
import com.alphaxine.dto.TemplateFieldDTO;
import com.alphaxine.model.BomTemplate;
import com.alphaxine.model.TemplateField;
import com.alphaxine.repository.BomTemplateRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class TemplateService {

    @Autowired
    private BomTemplateRepository templateRepository;

    @Transactional
    public TemplateDTO createTemplate(TemplateDTO dto) {
        if (templateRepository.findByTemplateName(dto.getTemplateName()).isPresent()) {
            throw new IllegalArgumentException("Template name already exists");
        }

        BomTemplate template = new BomTemplate();
        template.setTemplateName(dto.getTemplateName());
        template.setDescription(dto.getDescription());
        template.setStatus("ACTIVE");

        if (dto.getFields() != null) {
            for (TemplateFieldDTO fieldDto : dto.getFields()) {
                TemplateField field = mapToField(fieldDto, template);
                template.getFields().add(field);
            }
        }

        BomTemplate saved = templateRepository.save(template);
        return mapToDTO(saved);
    }

    public List<TemplateDTO> getAllTemplates() {
        return templateRepository.findAll().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public List<TemplateDTO> getActiveTemplates() {
        return templateRepository.findByStatus("ACTIVE").stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public TemplateDTO getTemplateById(Long id) {
        return templateRepository.findById(id)
                .map(this::mapToDTO)
                .orElse(null);
    }

    @Transactional
    public TemplateDTO updateTemplate(Long id, TemplateDTO dto) {
        BomTemplate template = templateRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Template not found"));

        template.setTemplateName(dto.getTemplateName());
        template.setDescription(dto.getDescription());
        
        if (dto.getFields() != null) {
            List<TemplateField> existingFields = template.getFields();
            
            // Soft delete fields that are not in the DTO
            existingFields.stream()
                    .filter(existing -> dto.getFields().stream()
                            .noneMatch(f -> f.getId() != null && f.getId().equals(existing.getId())))
                    .forEach(existing -> existing.setIsActive(false));
                    
            // Update existing or add new
            for (TemplateFieldDTO fieldDto : dto.getFields()) {
                if (fieldDto.getId() != null) {
                    existingFields.stream()
                            .filter(f -> f.getId().equals(fieldDto.getId()))
                            .findFirst()
                            .ifPresent(existing -> {
                                existing.setFieldName(fieldDto.getFieldName());
                                existing.setDataType(fieldDto.getDataType());
                                existing.setIsRequired(fieldDto.getIsRequired());
                                existing.setValidationRules(fieldDto.getValidationRules());
                                existing.setIsActive(true); // Ensure it's active
                            });
                } else {
                    existingFields.add(mapToField(fieldDto, template));
                }
            }
        } else {
            template.getFields().forEach(f -> f.setIsActive(false));
        }

        BomTemplate saved = templateRepository.save(template);
        return mapToDTO(saved);
    }

    @Transactional
    public void deleteTemplate(Long id) {
        BomTemplate template = templateRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Template not found"));
        // Soft delete
        template.setStatus("INACTIVE");
        templateRepository.save(template);
    }

    private TemplateField mapToField(TemplateFieldDTO dto, BomTemplate template) {
        TemplateField field = new TemplateField();
        field.setBomTemplate(template);
        field.setFieldName(dto.getFieldName());
        field.setDataType(dto.getDataType());
        field.setIsRequired(dto.getIsRequired());
        field.setValidationRules(dto.getValidationRules());
        field.setIsActive(true);
        return field;
    }

    private TemplateDTO mapToDTO(BomTemplate template) {
        TemplateDTO dto = new TemplateDTO();
        dto.setId(template.getId());
        dto.setTemplateName(template.getTemplateName());
        dto.setDescription(template.getDescription());
        dto.setStatus(template.getStatus());
        dto.setCreatedAt(template.getCreatedAt());
        dto.setUpdatedAt(template.getUpdatedAt());

        List<TemplateFieldDTO> fieldDTOs = template.getFields().stream()
                .filter(field -> Boolean.TRUE.equals(field.getIsActive()))
                .map(field -> {
                    TemplateFieldDTO fdto = new TemplateFieldDTO();
                    fdto.setId(field.getId());
                    fdto.setTemplateId(template.getId());
                    fdto.setFieldName(field.getFieldName());
                    fdto.setDataType(field.getDataType());
                    fdto.setIsRequired(field.getIsRequired());
                    fdto.setValidationRules(field.getValidationRules());
                    fdto.setIsActive(field.getIsActive());
                    fdto.setCreatedAt(field.getCreatedAt());
                    return fdto;
                }).collect(Collectors.toList());

        dto.setFields(fieldDTOs);
        return dto;
    }
}
