package com.alphaxine.repository;

import com.alphaxine.model.GovernanceRule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface GovernanceRuleRepository extends JpaRepository<GovernanceRule, Long> {
    Optional<GovernanceRule> findByRuleId(String ruleId);
    List<GovernanceRule> findByDomain(String domain);
    List<GovernanceRule> findByStatus(String status);
    List<GovernanceRule> findByDomainAndStatus(String domain, String status);
}
