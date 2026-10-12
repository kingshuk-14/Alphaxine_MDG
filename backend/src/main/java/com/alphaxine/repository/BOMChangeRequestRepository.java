package com.alphaxine.repository;

import com.alphaxine.model.BOMChangeRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BOMChangeRequestRepository extends JpaRepository<BOMChangeRequest, Long> {
    Optional<BOMChangeRequest> findByRequestId(String requestId);
    List<BOMChangeRequest> findByStatus(String status);
    List<BOMChangeRequest> findBySubmittedBy(String submittedBy);
    boolean existsByMaterialIdAndStatus(Long materialId, String status);
}
