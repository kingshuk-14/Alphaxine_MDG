package com.alphaxine.repository;

import com.alphaxine.model.MaterialChangeRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface MaterialChangeRequestRepository extends JpaRepository<MaterialChangeRequest, Long> {
    Optional<MaterialChangeRequest> findByRequestId(String requestId);
    List<MaterialChangeRequest> findByStatus(String status);
    List<MaterialChangeRequest> findBySubmittedBy(String submittedBy);
    List<MaterialChangeRequest> findAll();
}
