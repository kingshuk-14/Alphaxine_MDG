package com.alphaxine.service.impl;

import com.alphaxine.dto.GovernanceRuleDTO;
import com.alphaxine.model.*;
import com.alphaxine.repository.*;
import com.alphaxine.service.GovernanceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class GovernanceServiceImpl implements GovernanceService {

    @Autowired
    private GovernanceRuleRepository governanceRuleRepository;

    @Autowired
    private GovernanceDomainRepository governanceDomainRepository;

    @Autowired
    private GovernanceRuleTypeRepository governanceRuleTypeRepository;

    @Autowired
    private GovernanceSeverityRepository governanceSeverityRepository;

    @Autowired
    private GovernanceStatusRepository governanceStatusRepository;

    @Override
    public Map<String, Object> getRules() {
        List<GovernanceRule> allRules = governanceRuleRepository.findAll();
        
        Map<String, Object> result = new HashMap<>();
        result.put("totalRules", allRules.size());
        result.put("activeRules", allRules.stream()
                .filter(rule -> "Active".equals(rule.getStatus()))
                .count());
        result.put("criticalRules", allRules.stream()
                .filter(rule -> "Critical".equals(rule.getSeverity()))
                .count());
        result.put("violationsToday", 0); // Placeholder for violations count
        result.put("rules", allRules.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList()));
        
        return result;
    }

    @Override
    public Map<String, Object> getErpMonitor() {
        return new HashMap<>();
    }

    @Override
    public GovernanceRuleDTO createGovernanceRule(GovernanceRuleDTO governanceRuleDTO) {
        GovernanceRule governanceRule = new GovernanceRule();
        governanceRule.setRuleId(governanceRuleDTO.getRuleId());
        governanceRule.setRuleName(governanceRuleDTO.getRuleName());
        governanceRule.setDomain(governanceRuleDTO.getDomain());
        governanceRule.setRuleType(governanceRuleDTO.getRuleType());
        governanceRule.setSeverity(governanceRuleDTO.getSeverity());
        governanceRule.setStatus(governanceRuleDTO.getStatus());
        governanceRule.setCreatedAt(LocalDateTime.now());
        governanceRule.setLastModified(LocalDateTime.now());
        
        GovernanceRule savedRule = governanceRuleRepository.save(governanceRule);
        return convertToDTO(savedRule);
    }

    @Override
    public GovernanceRuleDTO updateGovernanceRule(Long id, GovernanceRuleDTO governanceRuleDTO) {
        Optional<GovernanceRule> existingRule = governanceRuleRepository.findById(id);
        
        if (existingRule.isPresent()) {
            GovernanceRule rule = existingRule.get();
            rule.setRuleName(governanceRuleDTO.getRuleName());
            rule.setDomain(governanceRuleDTO.getDomain());
            rule.setRuleType(governanceRuleDTO.getRuleType());
            rule.setSeverity(governanceRuleDTO.getSeverity());
            rule.setStatus(governanceRuleDTO.getStatus());
            rule.setLastModified(LocalDateTime.now());
            
            GovernanceRule updatedRule = governanceRuleRepository.save(rule);
            return convertToDTO(updatedRule);
        }
        
        throw new RuntimeException("Governance Rule not found with id: " + id);
    }

    @Override
    public void deleteGovernanceRule(Long id) {
        governanceRuleRepository.deleteById(id);
    }

    @Override
    public GovernanceRuleDTO getGovernanceRuleById(Long id) {
        Optional<GovernanceRule> rule = governanceRuleRepository.findById(id);
        return rule.map(this::convertToDTO)
                .orElseThrow(() -> new RuntimeException("Governance Rule not found with id: " + id));
    }

    @Override
    public List<GovernanceRuleDTO> getAllGovernanceRules() {
        return governanceRuleRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<GovernanceRuleDTO> getGovernanceRulesByDomain(String domain) {
        return governanceRuleRepository.findByDomain(domain).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public Map<String, Object> getGovernanceRulesWithStatistics() {
        List<GovernanceRule> allRules = governanceRuleRepository.findAll();
        
        Map<String, Object> statistics = new HashMap<>();
        statistics.put("totalRules", allRules.size());
        statistics.put("activeRules", allRules.stream()
                .filter(rule -> "Active".equals(rule.getStatus()))
                .count());
        statistics.put("inactiveRules", allRules.stream()
                .filter(rule -> "Inactive".equals(rule.getStatus()))
                .count());
        statistics.put("draftRules", allRules.stream()
                .filter(rule -> "Draft".equals(rule.getStatus()))
                .count());
        
        statistics.put("criticalRules", allRules.stream()
                .filter(rule -> "Critical".equals(rule.getSeverity()))
                .count());
        statistics.put("highRules", allRules.stream()
                .filter(rule -> "High".equals(rule.getSeverity()))
                .count());
        statistics.put("mediumRules", allRules.stream()
                .filter(rule -> "Medium".equals(rule.getSeverity()))
                .count());
        
        statistics.put("rules", allRules.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList()));
        
        return statistics;
    }

    @Override
    public List<GovernanceDomain> getAllDomains() {
        return governanceDomainRepository.findByIsActiveTrue();
    }

    @Override
    public GovernanceDomain createDomain(String domainName, String description) {
        if (governanceDomainRepository.findByDomainName(domainName).isPresent()) {
            throw new RuntimeException("Domain with name '" + domainName + "' already exists");
        }
        GovernanceDomain domain = GovernanceDomain.builder()
                .domainName(domainName)
                .description(description)
                .isActive(true)
                .build();
        return governanceDomainRepository.save(domain);
    }

    @Override
    public List<GovernanceRuleType> getAllRuleTypes() {
        return governanceRuleTypeRepository.findByIsActiveTrue();
    }

    @Override
    public GovernanceRuleType createRuleType(String typeName, String description) {
        if (governanceRuleTypeRepository.findByTypeName(typeName).isPresent()) {
            throw new RuntimeException("Rule Type with name '" + typeName + "' already exists");
        }
        GovernanceRuleType ruleType = GovernanceRuleType.builder()
                .typeName(typeName)
                .description(description)
                .isActive(true)
                .build();
        return governanceRuleTypeRepository.save(ruleType);
    }

    @Override
    public List<GovernanceSeverity> getAllSeverities() {
        return governanceSeverityRepository.findByIsActiveTrue();
    }

    @Override
    public GovernanceSeverity createSeverity(String severityName, String description) {
        if (governanceSeverityRepository.findBySeverityName(severityName).isPresent()) {
            throw new RuntimeException("Severity with name '" + severityName + "' already exists");
        }
        GovernanceSeverity severity = GovernanceSeverity.builder()
                .severityName(severityName)
                .description(description)
                .isActive(true)
                .build();
        return governanceSeverityRepository.save(severity);
    }

    @Override
    public List<GovernanceStatus> getAllStatuses() {
        return governanceStatusRepository.findByIsActiveTrue();
    }

    @Override
    public GovernanceStatus createStatus(String statusName, String description) {
        if (governanceStatusRepository.findByStatusName(statusName).isPresent()) {
            throw new RuntimeException("Status with name '" + statusName + "' already exists");
        }
        GovernanceStatus status = GovernanceStatus.builder()
                .statusName(statusName)
                .description(description)
                .isActive(true)
                .build();
        return governanceStatusRepository.save(status);
    }

    private GovernanceRuleDTO convertToDTO(GovernanceRule governanceRule) {
        GovernanceRuleDTO dto = new GovernanceRuleDTO();
        dto.setId(governanceRule.getId());
        dto.setRuleId(governanceRule.getRuleId());
        dto.setRuleName(governanceRule.getRuleName());
        dto.setDomain(governanceRule.getDomain());
        dto.setRuleType(governanceRule.getRuleType());
        dto.setSeverity(governanceRule.getSeverity());
        dto.setStatus(governanceRule.getStatus());
        dto.setLastModified(governanceRule.getLastModified());
        dto.setCreatedAt(governanceRule.getCreatedAt());
        return dto;
    }
}
