package com.alphaxine.repository;

import com.alphaxine.model.ErpSyncLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ErpSyncLogRepository extends JpaRepository<ErpSyncLog, Long> {
    List<ErpSyncLog> findByEntityTypeAndStatusAndSyncDirection(String entityType, String status, String syncDirection);
    Long countByEntityTypeAndStatusAndSyncDirection(String entityType, String status, String syncDirection);
    Long countByStatus(String status);
}
