package com.alphaxine.service;

import java.util.Map;

public interface DashboardService {
    Map<String, Object> getDashboardData();
    Map<String, Object> getUserDashboardData(String username);
}
