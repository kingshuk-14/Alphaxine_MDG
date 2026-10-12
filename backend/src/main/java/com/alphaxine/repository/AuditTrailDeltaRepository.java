package com.alphaxine.repository;

import com.alphaxine.model.AuditTrailDelta;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AuditTrailDeltaRepository extends JpaRepository<AuditTrailDelta, Long> {
    List<AuditTrailDelta> findByAuditTrailId(Long auditTrailId);
}
