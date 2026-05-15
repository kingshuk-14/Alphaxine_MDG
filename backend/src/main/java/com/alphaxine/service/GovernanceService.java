package com.alphaxine.service;

import com.alphaxine.dto.GovernanceRuleDTO;
import com.alphaxine.model.GovernanceDomain;
import com.alphaxine.model.GovernanceRuleType;
import com.alphaxine.model.GovernanceSeverity;
import com.alphaxine.model.GovernanceStatus;

import java.util.List;
import java.util.Map;

public interface GovernanceService {
    Map<String, Object> getRules();
    Map<String, Object> getErpMonitor();
    
    // Governance Rule methods
    GovernanceRuleDTO createGovernanceRule(GovernanceRuleDTO governanceRuleDTO);
    GovernanceRuleDTO updateGovernanceRule(Long id, GovernanceRuleDTO governanceRuleDTO);
    void deleteGovernanceRule(Long id);
    GovernanceRuleDTO getGovernanceRuleById(Long id);
    List<GovernanceRuleDTO> getAllGovernanceRules();
    List<GovernanceRuleDTO> getGovernanceRulesByDomain(String domain);
    Map<String, Object> getGovernanceRulesWithStatistics();

    // Master Data methods - Domains
    List<GovernanceDomain> getAllDomains();
    GovernanceDomain createDomain(String domainName, String description);

    // Master Data methods - Rule Types
    List<GovernanceRuleType> getAllRuleTypes();
    GovernanceRuleType createRuleType(String typeName, String description);

    // Master Data methods - Severities
    List<GovernanceSeverity> getAllSeverities();
    GovernanceSeverity createSeverity(String severityName, String description);

    // Master Data methods - Statuses
    List<GovernanceStatus> getAllStatuses();
    GovernanceStatus createStatus(String statusName, String description);
}
