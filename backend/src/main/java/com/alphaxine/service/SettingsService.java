package com.alphaxine.service;

import java.util.Map;

public interface SettingsService {
    Map<String, Object> getSettings();
    Map<String, Object> updateSettings(Map<String, Object> settings);
}
