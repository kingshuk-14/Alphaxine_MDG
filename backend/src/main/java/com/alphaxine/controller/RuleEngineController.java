package com.alphaxine.controller;

import com.alphaxine.model.DynamicRule;
import com.alphaxine.repository.DynamicRuleRepository;
import com.alphaxine.service.DroolsRuleEngineService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/rules")
@RequiredArgsConstructor
public class RuleEngineController {

    private final DynamicRuleRepository ruleRepository;
    private final DroolsRuleEngineService droolsService;

    @GetMapping
    public ResponseEntity<List<DynamicRule>> getAllRules() {
        return ResponseEntity.ok(ruleRepository.findAll());
    }

    @PostMapping
    public ResponseEntity<DynamicRule> createRule(@RequestBody DynamicRule rule) {
        DynamicRule saved = ruleRepository.save(rule);
        droolsService.reloadRules();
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
            return ResponseEntity.ok(updated);
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteRule(@PathVariable Long id) {
        return ruleRepository.findById(id).map(rule -> {
            ruleRepository.delete(rule);
            droolsService.reloadRules();
            return ResponseEntity.ok(Map.of("success", (Object) true, "message", "Rule deleted successfully"));
        }).orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping("/reload")
    public ResponseEntity<Map<String, Object>> forceReloadRules() {
        droolsService.reloadRules();
        return ResponseEntity.ok(Map.of("success", true, "message", "Rules reloaded successfully"));
    }
}
