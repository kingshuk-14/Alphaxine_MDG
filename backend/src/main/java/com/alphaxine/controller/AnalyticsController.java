package com.alphaxine.controller;

import com.alphaxine.service.AnalyticsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    @Autowired
    private AnalyticsService analyticsService;

    @GetMapping
    public ResponseEntity<Map<String, Object>> getAnalytics(
            @RequestParam(name = "range", defaultValue = "30d") String range,
            @RequestParam(name = "domain", defaultValue = "all") String domain
    ) {
        return ResponseEntity.ok(analyticsService.getAnalyticsData(range, domain));
    }
}