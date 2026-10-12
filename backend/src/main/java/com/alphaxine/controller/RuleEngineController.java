package com.alphaxine.controller;

import com.alphaxine.model.DynamicRule;
import com.alphaxine.model.GovernanceRule;
import com.alphaxine.repository.DynamicRuleRepository;
import com.alphaxine.repository.GovernanceRuleRepository;
import com.alphaxine.service.DroolsRuleEngineService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.kie.api.KieServices;
import org.kie.api.builder.KieBuilder;
import org.kie.api.builder.KieFileSystem;
import org.kie.api.builder.Message;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/rules")
@RequiredArgsConstructor
@Slf4j
public class RuleEngineController {

    private final DynamicRuleRepository ruleRepository;
    private final GovernanceRuleRepository governanceRuleRepository;
    private final DroolsRuleEngineService droolsService;
    private final KieServices kieServices;

    @GetMapping
    public ResponseEntity<List<DynamicRule>> getAllRules() {
        return ResponseEntity.ok(ruleRepository.findAll());
    }

    @PostMapping
    public ResponseEntity<DynamicRule> createRule(@RequestBody DynamicRule rule) {
        DynamicRule saved = ruleRepository.save(rule);
        droolsService.reloadRules();
        try {
            syncGovernanceRule(saved);
        } catch (Exception e) {
            log.warn("Could not sync to governance_rules: {}", e.getMessage());
        }
        return ResponseEntity.ok(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<DynamicRule> updateRule(@PathVariable Long id, @RequestBody DynamicRule ruleDetails) {
        return ruleRepository.findById(id).map(rule -> {
            rule.setRuleName(ruleDetails.getRuleName());
            rule.setEntityType(ruleDetails.getEntityType());
            rule.setRuleContent(ruleDetails.getRuleContent());
            rule.setIsActive(ruleDetails.getIsActive());
            DynamicRule updated = ruleRepository.save(rule);
            droolsService.reloadRules();
            try {
                syncGovernanceRule(updated);
            } catch (Exception e) {
                log.warn("Could not sync to governance_rules: {}", e.getMessage());
            }
            return ResponseEntity.ok(updated);
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteRule(@PathVariable Long id) {
        return ruleRepository.findById(id).map(rule -> {
            String ruleIdTag = "RULE-DYN-" + rule.getId();
            ruleRepository.delete(rule);
            droolsService.reloadRules();
            try {
                governanceRuleRepository.findAll().stream()
                        .filter(gr -> ruleIdTag.equals(gr.getRuleId()) || rule.getRuleName().equals(gr.getRuleName()))
                        .findFirst()
                        .ifPresent(governanceRuleRepository::delete);
            } catch (Exception e) {
                log.warn("Could not delete from governance_rules: {}", e.getMessage());
            }
            return ResponseEntity.ok(Map.of("success", (Object) true, "message", "Rule deleted successfully"));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/reload")
    public ResponseEntity<Map<String, Object>> forceReloadRules() {
        droolsService.reloadRules();
        return ResponseEntity.ok(Map.of("success", true, "message", "Rules reloaded successfully"));
    }

    @PostMapping("/test")
    public ResponseEntity<Map<String, Object>> testRuleSimulation(@RequestBody Map<String, Object> payload) {
        String entityType = (String) payload.getOrDefault("entityType", "Vendor");
        String ruleName = (String) payload.getOrDefault("ruleName", "Simulation Rule");
        String ruleContent = (String) payload.getOrDefault("ruleContent", "");

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("success", true);
        result.put("ruleName", ruleName);
        result.put("entityType", entityType);

        if (ruleContent == null || ruleContent.trim().isEmpty()) {
            result.put("compiled", false);
            result.put("message", "Rule content cannot be empty.");
            return ResponseEntity.ok(result);
        }

        try {
            KieFileSystem kfs = kieServices.newKieFileSystem();
            kfs.write("src/main/resources/rules/simulation_test.drl", ruleContent);
            KieBuilder kb = kieServices.newKieBuilder(kfs);
            kb.buildAll();

            if (kb.getResults().hasMessages(Message.Level.ERROR)) {
                result.put("compiled", false);
                result.put("errors", kb.getResults().getMessages(Message.Level.ERROR).stream()
                        .map(Message::getText).toList());
                result.put("message", "Rule syntax has compilation errors.");
            } else {
                result.put("compiled", true);
                result.put("message", "Rule successfully verified and syntax is valid for engine execution.");
            }
        } catch (Exception e) {
            result.put("compiled", false);
            result.put("message", "Compilation exception: " + e.getMessage());
        }

        return ResponseEntity.ok(result);
    }

    private void syncGovernanceRule(DynamicRule dynamicRule) {
        String ruleIdTag = "RULE-DYN-" + dynamicRule.getId();
        GovernanceRule govRule = governanceRuleRepository.findAll().stream()
                .filter(gr -> ruleIdTag.equals(gr.getRuleId()) || dynamicRule.getRuleName().equals(gr.getRuleName()))
                .findFirst()
                .orElse(new GovernanceRule());

        govRule.setRuleId(ruleIdTag);
        govRule.setRuleName(dynamicRule.getRuleName());
        govRule.setDomain(dynamicRule.getEntityType() != null ? dynamicRule.getEntityType().toUpperCase() : "GENERAL");
        govRule.setRuleType("DRL");
        govRule.setSeverity("HIGH");
        govRule.setStatus((dynamicRule.getIsActive() != null && dynamicRule.getIsActive()) ? "ACTIVE" : "INACTIVE");
        governanceRuleRepository.save(govRule);
    }
}
