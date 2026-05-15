package com.alphaxine.repository;

import com.alphaxine.model.BomUploadRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface BomUploadRequestRepository extends JpaRepository<BomUploadRequest, Long> {
    Optional<BomUploadRequest> findByRequestId(String requestId);
    List<BomUploadRequest> findByStatus(String status);
    List<BomUploadRequest> findAllByOrderByCreatedAtDesc();
}
