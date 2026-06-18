package com.alphaxine.repository;

import com.alphaxine.model.BomTemplate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface BomTemplateRepository extends JpaRepository<BomTemplate, Long> {
    Optional<BomTemplate> findByTemplateName(String templateName);
    boolean existsByTemplateName(String templateName);
    boolean existsByTemplateNameAndIdNot(String templateName, Long id);
}
