package com.alphaxine.service;

import java.util.Map;

public interface AnalyticsService {
    /**
     * @param range  "7d" | "30d" | "90d" | "custom" — controls the size of the trend windows
     * @param domain "all" | "BOM" | "MATERIAL" | "VENDOR" — narrows domain-specific breakdowns
     */
    Map<String, Object> getAnalyticsData(String range, String domain);
    byte[] exportAnalyticsExcel(String range, String domain);
    byte[] exportAnalyticsPdf(String range, String domain);
}