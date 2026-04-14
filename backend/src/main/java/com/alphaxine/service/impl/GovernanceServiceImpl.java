package com.alphaxine.service.impl;

import com.alphaxine.service.GovernanceService;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
public class GovernanceServiceImpl implements GovernanceService {

    @Override
    public Map<String, Object> getRules() {
        return new HashMap<>();
    }

    @Override
    public Map<String, Object> getErpMonitor() {
        return new HashMap<>();
    }
}
