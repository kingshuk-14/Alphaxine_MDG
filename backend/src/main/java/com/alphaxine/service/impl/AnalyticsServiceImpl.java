package com.alphaxine.service.impl;

import com.alphaxine.service.AnalyticsService;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
public class AnalyticsServiceImpl implements AnalyticsService {

    @Override
    public Map<String, Object> getAnalyticsData() {
        return new HashMap<>();
    }
}
