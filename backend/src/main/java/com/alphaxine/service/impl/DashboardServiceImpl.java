package com.alphaxine.service.impl;

import com.alphaxine.service.DashboardService;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
public class DashboardServiceImpl implements DashboardService {

    @Override
    public Map<String, Object> getDashboardData() {
        return new HashMap<>();
    }
}
