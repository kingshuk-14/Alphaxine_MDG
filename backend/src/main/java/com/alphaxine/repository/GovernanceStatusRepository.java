package com.alphaxine.repository;

import com.alphaxine.model.GovernanceStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface GovernanceStatusRepository extends JpaRepository<GovernanceStatus, Long> {
    Optional<GovernanceStatus> findByStatusName(String statusName);
    List<GovernanceStatus> findByIsActiveTrue();
}
