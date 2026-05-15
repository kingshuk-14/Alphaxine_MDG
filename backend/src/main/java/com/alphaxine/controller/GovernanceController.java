package com.alphaxine.controller;

import com.alphaxine.dto.GovernanceRuleDTO;
import com.alphaxine.model.GovernanceDomain;
import com.alphaxine.model.GovernanceRuleType;
import com.alphaxine.model.GovernanceSeverity;
import com.alphaxine.model.GovernanceStatus;
import com.alphaxine.service.GovernanceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/governance")
public class GovernanceController {

    @Autowired
    private GovernanceService governanceService;

    @GetMapping("/rules")
    public ResponseEntity<Map<String, Object>> getRules() {
        return ResponseEntity.ok(governanceService.getRules());
    }

    @GetMapping("/rules/statistics")
    public ResponseEntity<Map<String, Object>> getGovernanceRulesWithStatistics() {
        return ResponseEntity.ok(governanceService.getGovernanceRulesWithStatistics());
    }

    @GetMapping("/rules/all")
    public ResponseEntity<List<GovernanceRuleDTO>> getAllGovernanceRules() {
        return ResponseEntity.ok(governanceService.getAllGovernanceRules());
    }

    @GetMapping("/rules/domain/{domain}")
    public ResponseEntity<List<GovernanceRuleDTO>> getGovernanceRulesByDomain(@PathVariable String domain) {
        return ResponseEntity.ok(governanceService.getGovernanceRulesByDomain(domain));
    }

    @GetMapping("/rules/{id}")
    public ResponseEntity<GovernanceRuleDTO> getGovernanceRuleById(@PathVariable Long id) {
        return ResponseEntity.ok(governanceService.getGovernanceRuleById(id));
    }

    @PostMapping("/rules")
    public ResponseEntity<GovernanceRuleDTO> createGovernanceRule(@RequestBody GovernanceRuleDTO governanceRuleDTO) {
        return ResponseEntity.ok(governanceService.createGovernanceRule(governanceRuleDTO));
    }

    @PutMapping("/rules/{id}")
    public ResponseEntity<GovernanceRuleDTO> updateGovernanceRule(@PathVariable Long id, @RequestBody GovernanceRuleDTO governanceRuleDTO) {
        return ResponseEntity.ok(governanceService.updateGovernanceRule(id, governanceRuleDTO));
    }

    @DeleteMapping("/rules/{id}")
    public ResponseEntity<Map<String, String>> deleteGovernanceRule(@PathVariable Long id) {
        governanceService.deleteGovernanceRule(id);
        return ResponseEntity.ok(Map.of("message", "Governance Rule deleted successfully"));
    }

    // Master Data Endpoints - Domains
    @GetMapping("/master-data/domains")
    public ResponseEntity<List<GovernanceDomain>> getAllDomains() {
        return ResponseEntity.ok(governanceService.getAllDomains());
    }

    @PostMapping("/master-data/domains")
    public ResponseEntity<GovernanceDomain> createDomain(@RequestBody Map<String, String> request) {
        String domainName = request.get("domainName");
        String description = request.get("description");
        return ResponseEntity.ok(governanceService.createDomain(domainName, description));
    }

    // Master Data Endpoints - Rule Types
    @GetMapping("/master-data/rule-types")
    public ResponseEntity<List<GovernanceRuleType>> getAllRuleTypes() {
        return ResponseEntity.ok(governanceService.getAllRuleTypes());
    }

    @PostMapping("/master-data/rule-types")
    public ResponseEntity<GovernanceRuleType> createRuleType(@RequestBody Map<String, String> request) {
        String typeName = request.get("typeName");
        String description = request.get("description");
        return ResponseEntity.ok(governanceService.createRuleType(typeName, description));
    }

    // Master Data Endpoints - Severities
    @GetMapping("/master-data/severities")
    public ResponseEntity<List<GovernanceSeverity>> getAllSeverities() {
        return ResponseEntity.ok(governanceService.getAllSeverities());
    }

    @PostMapping("/master-data/severities")
    public ResponseEntity<GovernanceSeverity> createSeverity(@RequestBody Map<String, String> request) {
        String severityName = request.get("severityName");
        String description = request.get("description");
        return ResponseEntity.ok(governanceService.createSeverity(severityName, description));
    }

    // Master Data Endpoints - Statuses
    @GetMapping("/master-data/statuses")
    public ResponseEntity<List<GovernanceStatus>> getAllStatuses() {
        return ResponseEntity.ok(governanceService.getAllStatuses());
    }

    @PostMapping("/master-data/statuses")
    public ResponseEntity<GovernanceStatus> createStatus(@RequestBody Map<String, String> request) {
        String statusName = request.get("statusName");
        String description = request.get("description");
        return ResponseEntity.ok(governanceService.createStatus(statusName, description));
    }

    @GetMapping("/erp-monitor")
    public ResponseEntity<Map<String, Object>> getErpMonitor() {
        return ResponseEntity.ok(governanceService.getErpMonitor());
    }
}
