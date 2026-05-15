package com.alphaxine.repository;

import com.alphaxine.model.GovernanceRuleType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface GovernanceRuleTypeRepository extends JpaRepository<GovernanceRuleType, Long> {
    Optional<GovernanceRuleType> findByTypeName(String typeName);
    List<GovernanceRuleType> findByIsActiveTrue();
}
