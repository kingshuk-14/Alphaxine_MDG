package com.alphaxine.service.impl;

import com.alphaxine.service.SettingsService;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
public class SettingsServiceImpl implements SettingsService {

    @Override
    public Map<String, Object> getSettings() {
        return new HashMap<>();
    }

    @Override
    public Map<String, Object> updateSettings(Map<String, Object> settings) {
        return new HashMap<>();
    }
}
