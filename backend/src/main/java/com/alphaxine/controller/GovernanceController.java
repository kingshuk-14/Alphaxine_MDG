package com.alphaxine.controller;

import com.alphaxine.service.GovernanceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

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

    @GetMapping("/erp-monitor")
    public ResponseEntity<Map<String, Object>> getErpMonitor() {
        return ResponseEntity.ok(governanceService.getErpMonitor());
    }
}
