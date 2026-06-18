package com.alphaxine.repository;

import com.alphaxine.model.BomExtractedFieldValue;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BomExtractedFieldValueRepository extends JpaRepository<BomExtractedFieldValue, Long> {
    List<BomExtractedFieldValue> findByFileUploadId(Long fileUploadId);
    void deleteByFileUploadId(Long fileUploadId);
}
