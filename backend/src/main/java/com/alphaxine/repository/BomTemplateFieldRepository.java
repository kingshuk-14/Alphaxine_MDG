package com.alphaxine.repository;

import com.alphaxine.model.BomTemplateField;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BomTemplateFieldRepository extends JpaRepository<BomTemplateField, Long> {
    List<BomTemplateField> findByBomTemplateIdOrderBySortOrderAsc(Long templateId);
    void deleteByBomTemplateId(Long templateId);
}
