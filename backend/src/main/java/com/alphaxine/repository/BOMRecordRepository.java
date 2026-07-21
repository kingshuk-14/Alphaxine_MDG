package com.alphaxine.repository;

import com.alphaxine.model.BOMRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface BOMRecordRepository extends JpaRepository<BOMRecord, Long> {
    Optional<BOMRecord> findByMaterialIdAndIsActiveTrue(Long materialId);
}
