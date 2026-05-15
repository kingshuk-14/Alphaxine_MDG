package com.alphaxine.repository;

import com.alphaxine.model.GovernanceSeverity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface GovernanceSeverityRepository extends JpaRepository<GovernanceSeverity, Long> {
    Optional<GovernanceSeverity> findBySeverityName(String severityName);
    List<GovernanceSeverity> findByIsActiveTrue();
}
