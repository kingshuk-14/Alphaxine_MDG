package com.alphaxine.repository;

import com.alphaxine.model.DynamicRule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DynamicRuleRepository extends JpaRepository<DynamicRule, Long> {
    List<DynamicRule> findByIsActiveTrue();
    List<DynamicRule> findByEntityTypeAndIsActiveTrue(String entityType);
    Optional<DynamicRule> findByRuleName(String ruleName);
}
