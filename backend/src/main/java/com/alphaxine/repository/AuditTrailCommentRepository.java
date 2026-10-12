package com.alphaxine.repository;

import com.alphaxine.model.AuditTrailComment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AuditTrailCommentRepository extends JpaRepository<AuditTrailComment, Long> {
    List<AuditTrailComment> findByAuditTrailIdOrderByCreatedAtDesc(Long auditTrailId);
}
