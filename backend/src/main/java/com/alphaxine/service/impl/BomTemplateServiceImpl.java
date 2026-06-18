package com.alphaxine.service.impl;

import com.alphaxine.dto.BomTemplateDTO;
import com.alphaxine.dto.BomTemplateFieldDTO;
import com.alphaxine.model.BomTemplate;
import com.alphaxine.model.BomTemplateField;
import com.alphaxine.repository.BomTemplateRepository;
import com.alphaxine.service.BomTemplateService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class BomTemplateServiceImpl implements BomTemplateService {

    @Autowired
    private BomTemplateRepository bomTemplateRepository;

    // ── Get all ──────────────────────────────────────────────────────────────

    @Override
    @Transactional(readOnly = true)
    public List<BomTemplateDTO> getAllTemplates() {
        return bomTemplateRepository.findAll()
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    // ── Get one ──────────────────────────────────────────────────────────────

    @Override
    @Transactional(readOnly = true)
    public BomTemplateDTO getTemplateById(Long id) {
        BomTemplate template = bomTemplateRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("BOM template not found with id: " + id));
        return toDTO(template);
    }

    // ── Create ───────────────────────────────────────────────────────────────

    @Override
    public BomTemplateDTO createTemplate(BomTemplateDTO dto) {
        // Unique name check
        if (bomTemplateRepository.existsByTemplateName(dto.getTemplateName())) {
            throw new RuntimeException("A template with the name '" + dto.getTemplateName() + "' already exists.");
        }

        BomTemplate template = new BomTemplate();
        template.setTemplateName(dto.getTemplateName().trim());
        template.setDescription(dto.getDescription() != null ? dto.getDescription().trim() : null);

        // Build and attach fields
        List<BomTemplateField> fields = buildFields(dto.getFields(), template);
        template.setFields(fields);

        BomTemplate saved = bomTemplateRepository.save(template);
        return toDTO(saved);
    }

    // ── Update ───────────────────────────────────────────────────────────────

    @Override
    public BomTemplateDTO updateTemplate(Long id, BomTemplateDTO dto) {
        BomTemplate template = bomTemplateRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("BOM template not found with id: " + id));

        // Unique name check (exclude self)
        if (bomTemplateRepository.existsByTemplateNameAndIdNot(dto.getTemplateName(), id)) {
            throw new RuntimeException("A template with the name '" + dto.getTemplateName() + "' already exists.");
        }

        template.setTemplateName(dto.getTemplateName().trim());
        template.setDescription(dto.getDescription() != null ? dto.getDescription().trim() : null);

        // Replace all fields (orphanRemoval on entity handles the DELETE)
        template.getFields().clear();
        List<BomTemplateField> newFields = buildFields(dto.getFields(), template);
        template.getFields().addAll(newFields);

        BomTemplate updated = bomTemplateRepository.save(template);
        return toDTO(updated);
    }

    // ── Delete ───────────────────────────────────────────────────────────────

    @Override
    public void deleteTemplate(Long id) {
        BomTemplate template = bomTemplateRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("BOM template not found with id: " + id));
        bomTemplateRepository.delete(template);
    }

    // ── Private helpers ───────────────────────────────────────────────────────

    private List<BomTemplateField> buildFields(List<BomTemplateFieldDTO> fieldDTOs, BomTemplate parent) {
        if (fieldDTOs == null) return new ArrayList<>();
        List<BomTemplateField> fields = new ArrayList<>();
        for (int i = 0; i < fieldDTOs.size(); i++) {
            BomTemplateFieldDTO fdto = fieldDTOs.get(i);
            BomTemplateField field = new BomTemplateField();
            field.setBomTemplate(parent);
            field.setFieldName(fdto.getFieldName().trim());
            field.setFieldType(fdto.getFieldType() != null ? fdto.getFieldType() : "TEXT");
            field.setRequired(fdto.getRequired() != null && fdto.getRequired());
            field.setSortOrder(fdto.getSortOrder() != null ? fdto.getSortOrder() : i + 1);
            fields.add(field);
        }
        return fields;
    }

    private BomTemplateDTO toDTO(BomTemplate template) {
        BomTemplateDTO dto = new BomTemplateDTO();
        dto.setId(template.getId());
        dto.setTemplateName(template.getTemplateName());
        dto.setDescription(template.getDescription());
        dto.setCreatedAt(template.getCreatedAt());
        dto.setUpdatedAt(template.getUpdatedAt());

        if (template.getFields() != null) {
            List<BomTemplateFieldDTO> fieldDTOs = template.getFields().stream()
                    .map(f -> {
                        BomTemplateFieldDTO fdto = new BomTemplateFieldDTO();
                        fdto.setId(f.getId());
                        fdto.setFieldName(f.getFieldName());
                        fdto.setFieldType(f.getFieldType());
                        fdto.setRequired(f.getRequired());
                        fdto.setSortOrder(f.getSortOrder());
                        return fdto;
                    })
                    .collect(Collectors.toList());
            dto.setFields(fieldDTOs);
        }

        return dto;
    }
}
