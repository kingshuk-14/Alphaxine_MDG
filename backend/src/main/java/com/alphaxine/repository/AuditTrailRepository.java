package com.alphaxine.repository;

import com.alphaxine.model.AuditTrail;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface AuditTrailRepository extends JpaRepository<AuditTrail, Long> {
    Optional<AuditTrail> findByRequestId(String requestId);
}
