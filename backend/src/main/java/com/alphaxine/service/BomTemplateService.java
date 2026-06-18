package com.alphaxine.service;

import com.alphaxine.dto.BomTemplateDTO;
import java.util.List;

public interface BomTemplateService {
    List<BomTemplateDTO> getAllTemplates();
    BomTemplateDTO getTemplateById(Long id);
    BomTemplateDTO createTemplate(BomTemplateDTO dto);
    BomTemplateDTO updateTemplate(Long id, BomTemplateDTO dto);
    void deleteTemplate(Long id);
}
