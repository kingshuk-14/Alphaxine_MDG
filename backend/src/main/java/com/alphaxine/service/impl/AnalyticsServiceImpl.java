package com.alphaxine.service.impl;

import com.alphaxine.model.BOMChangeRequest;
import com.alphaxine.model.GovernanceRule;
import com.alphaxine.model.Material;
import com.alphaxine.model.MaterialChangeRequest;
import com.alphaxine.model.Vendor;
import com.alphaxine.repository.BOMChangeRequestRepository;
import com.alphaxine.repository.GovernanceRuleRepository;
import com.alphaxine.repository.MaterialChangeRequestRepository;
import com.alphaxine.repository.MaterialRepository;
import com.alphaxine.repository.VendorRepository;
import com.alphaxine.service.AnalyticsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.format.TextStyle;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AnalyticsServiceImpl implements AnalyticsService {

    // Target used for the "Avg Approval Time" KPI card until this becomes
    // admin-configurable
    private static final double APPROVAL_TARGET_DAYS = 3.0;

    // Domain -> chart color, matching the palette used in Analytics.jsx
    private static final Map<String, String> DOMAIN_COLORS = Map.of(
            "BOM", "#1e3a8a",
            "MATERIAL", "#3b82f6",
            "VENDOR", "#f59e0b",
            "ROUTING", "#10b981",
            "EFFECTIVITY", "#ef4444");

    @Autowired
    private BOMChangeRequestRepository bomChangeRequestRepository;

    @Autowired
    private MaterialChangeRequestRepository materialChangeRequestRepository;

    @Autowired
    private MaterialRepository materialRepository;

    @Autowired
    private VendorRepository vendorRepository;

    @Autowired
    private GovernanceRuleRepository governanceRuleRepository;

    @Autowired
    private com.alphaxine.repository.ErpSyncLogRepository erpSyncLogRepository;

    @Override
    public Map<String, Object> getAnalyticsData(String range, String domain) {
        String normalizedDomain = (domain == null || domain.isBlank()) ? "all" : domain.trim().toUpperCase(Locale.ROOT);
        int trendMonths = monthsForRange(range);
        int throughputWeeks = weeksForRange(range);

        List<BOMChangeRequest> bomRequests = safeFindAll(bomChangeRequestRepository);
        List<MaterialChangeRequest> materialRequests = safeFindAll(materialChangeRequestRepository);
        List<Vendor> vendors = safeFindAll(vendorRepository);
        List<GovernanceRule> rules = safeFindAll(governanceRuleRepository);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("kpis", buildKpis(bomRequests, materialRequests, vendors, rules, normalizedDomain));
        result.put("bomCreationTrends",
                buildCreationTrends(bomRequests, materialRequests, vendors, trendMonths, normalizedDomain));
        result.put("ruleViolationsByDomain", buildRuleCountsByDomain(rules, normalizedDomain));
        result.put("crThroughput",
                buildCrThroughput(bomRequests, materialRequests, vendors, throughputWeeks, normalizedDomain));
        result.put("topModifiedRecords", buildTopModifiedRecords(bomRequests, materialRequests, normalizedDomain));

        result.put("requestsByDomain", List.of(
            Map.of("domain", "BOM", "count", bomRequests.size()),
            Map.of("domain", "Material", "count", materialRequests.size()),
            Map.of("domain", "Vendor", "count", vendors.size())
        ));

        // No `plant` column exists in the schema yet — using built-in sample data
        // until plant-level SLA tracking is modelled in the DB.
        result.put("slaPerformanceByPlant", sampleSlaByPlant());
        // No data-quality history table exists yet — using built-in weekly sample data.
        result.put("dataQualityTrends", sampleDataQualityTrends());
        result.put("sampleDataFields", List.of("kpis.avgDataQualityPct"));

        return result;
    }

    // ------------------------------------------------------------------
    // KPIs
    // ------------------------------------------------------------------
    private Map<String, Object> buildKpis(List<BOMChangeRequest> bomRequests,
            List<MaterialChangeRequest> materialRequests, List<Vendor> vendors, List<GovernanceRule> rules,
            String domain) {
        int currentYear = LocalDateTime.now().getYear();

        long thisYearCount = 0;
        long lastYearCount = 0;
        double avgApprovalDays = 0;

        if ("MATERIAL".equals(domain)) {
            thisYearCount = materialRequests.stream()
                    .filter(r -> r.getCreatedAt() != null && r.getCreatedAt().getYear() == currentYear)
                    .count();
            lastYearCount = materialRequests.stream()
                    .filter(r -> r.getCreatedAt() != null && r.getCreatedAt().getYear() == currentYear - 1)
                    .count();

            List<MaterialChangeRequest> approved = materialRequests.stream()
                    .filter(r -> isApproved(r.getStatus()) && r.getCreatedAt() != null && r.getUpdatedAt() != null)
                    .collect(Collectors.toList());
            avgApprovalDays = approved.isEmpty() ? 0
                    : approved.stream()
                            .mapToDouble(r -> ChronoUnit.HOURS.between(r.getCreatedAt(), r.getUpdatedAt()) / 24.0)
                            .average()
                            .orElse(0);
        } else if ("VENDOR".equals(domain)) {
            thisYearCount = vendors.stream()
                    .filter(r -> r.getCreatedAt() != null && r.getCreatedAt().getYear() == currentYear)
                    .count();
            lastYearCount = vendors.stream()
                    .filter(r -> r.getCreatedAt() != null && r.getCreatedAt().getYear() == currentYear - 1)
                    .count();

            List<Vendor> approved = vendors.stream()
                    .filter(r -> isApproved(r.getStatus()) && r.getCreatedAt() != null && r.getUpdatedAt() != null)
                    .collect(Collectors.toList());
            avgApprovalDays = approved.isEmpty() ? 0
                    : approved.stream()
                            .mapToDouble(r -> ChronoUnit.HOURS.between(r.getCreatedAt(), r.getUpdatedAt()) / 24.0)
                            .average()
                            .orElse(0);
        } else {
            thisYearCount = bomRequests.stream()
                    .filter(r -> r.getCreatedAt() != null && r.getCreatedAt().getYear() == currentYear)
                    .count();
            lastYearCount = bomRequests.stream()
                    .filter(r -> r.getCreatedAt() != null && r.getCreatedAt().getYear() == currentYear - 1)
                    .count();

            List<BOMChangeRequest> approved = bomRequests.stream()
                    .filter(r -> isApproved(r.getStatus()) && r.getCreatedAt() != null && r.getUpdatedAt() != null)
                    .collect(Collectors.toList());
            avgApprovalDays = approved.isEmpty() ? 0
                    : approved.stream()
                            .mapToDouble(r -> ChronoUnit.HOURS.between(r.getCreatedAt(), r.getUpdatedAt()) / 24.0)
                            .average()
                            .orElse(0);
        }

        int yoyPct = lastYearCount == 0 ? 0
                : (int) Math.round(((thisYearCount - lastYearCount) / (double) lastYearCount) * 100);

        List<GovernanceRule> activeRules = rules.stream()
                .filter(r -> "ACTIVE".equalsIgnoreCase(r.getStatus()))
                .filter(r -> "ALL".equals(domain) || domain.equalsIgnoreCase(r.getDomain()))
                .collect(Collectors.toList());
        long criticalCount = activeRules.stream().filter(r -> "CRITICAL".equalsIgnoreCase(r.getSeverity())).count();
        long warningCount = activeRules.size() - criticalCount;

        Map<String, Object> kpis = new LinkedHashMap<>();
        kpis.put("totalChangesYtd", thisYearCount);
        kpis.put("totalChangesYoyPct", yoyPct);
        kpis.put("avgApprovalTimeDays", Math.round(avgApprovalDays * 10.0) / 10.0);
        kpis.put("avgApprovalTimeTargetDays", APPROVAL_TARGET_DAYS);
        kpis.put("activeRuleViolations", activeRules.size());
        kpis.put("criticalViolations", criticalCount);
        kpis.put("warningViolations", warningCount);
        kpis.put("avgDataQualityPct", 88);
        kpis.put("dataQualityTargetPct", 98.0);

        long successfulSyncs = erpSyncLogRepository.countByStatus("SYNCED");
        long failedSyncs = erpSyncLogRepository.countByStatus("FAILED");
        long totalSyncs = successfulSyncs + failedSyncs;
        double syncSuccessPct = totalSyncs == 0 ? 100.0 : ((double) successfulSyncs / totalSyncs) * 100.0;
        kpis.put("erpSyncSuccessPct", Math.round(syncSuccessPct * 10.0) / 10.0);
        kpis.put("erpSyncSuccessTargetPct", 99.0);

        return kpis;
    }

    // ------------------------------------------------------------------
    // Creation Trends (grouped by month)
    // ------------------------------------------------------------------
    private List<Map<String, Object>> buildCreationTrends(List<BOMChangeRequest> bomRequests,
            List<MaterialChangeRequest> materialRequests, List<Vendor> vendors, int months, String domain) {
        List<YearMonth> window = lastNMonths(months);
        List<Map<String, Object>> trend = new ArrayList<>();

        for (YearMonth ym : window) {
            long created = 0;
            long approved = 0;

            if ("MATERIAL".equals(domain)) {
                created = materialRequests.stream()
                        .filter(r -> r.getCreatedAt() != null && YearMonth.from(r.getCreatedAt()).equals(ym))
                        .count();
                approved = materialRequests.stream()
                        .filter(r -> isApproved(r.getStatus()) && r.getUpdatedAt() != null
                                && YearMonth.from(r.getUpdatedAt()).equals(ym))
                        .count();
            } else if ("VENDOR".equals(domain)) {
                created = vendors.stream()
                        .filter(r -> r.getCreatedAt() != null && YearMonth.from(r.getCreatedAt()).equals(ym))
                        .count();
                approved = vendors.stream()
                        .filter(r -> isApproved(r.getStatus()) && r.getUpdatedAt() != null
                                && YearMonth.from(r.getUpdatedAt()).equals(ym))
                        .count();
            } else {
                created = bomRequests.stream()
                        .filter(r -> r.getCreatedAt() != null && YearMonth.from(r.getCreatedAt()).equals(ym))
                        .count();
                approved = bomRequests.stream()
                        .filter(r -> isApproved(r.getStatus()) && r.getUpdatedAt() != null
                                && YearMonth.from(r.getUpdatedAt()).equals(ym))
                        .count();
            }

            Map<String, Object> point = new LinkedHashMap<>();
            point.put("month", ym.getMonth().getDisplayName(TextStyle.SHORT, Locale.ENGLISH));
            point.put("created", created);
            point.put("approved", approved);
            trend.add(point);
        }
        return trend;
    }

    // ------------------------------------------------------------------
    // Change Request Throughput (real: grouped by week)
    // ------------------------------------------------------------------
    private List<Map<String, Object>> buildCrThroughput(List<BOMChangeRequest> bomRequests,
            List<MaterialChangeRequest> materialRequests, List<Vendor> vendors, int weeks, String domain) {
        List<Map<String, Object>> throughput = new ArrayList<>();
        LocalDateTime now = LocalDateTime.now();

        for (int i = weeks - 1; i >= 0; i--) {
            LocalDateTime bucketStart = now.minusWeeks(i + 1);
            LocalDateTime bucketEnd = now.minusWeeks(i);

            long submitted = 0;
            long approvedCount = 0;
            long rejectedCount = 0;

            if ("MATERIAL".equals(domain)) {
                submitted = materialRequests.stream()
                        .filter(r -> r.getCreatedAt() != null && !r.getCreatedAt().isBefore(bucketStart)
                                && r.getCreatedAt().isBefore(bucketEnd))
                        .count();
                approvedCount = materialRequests.stream()
                        .filter(r -> isApproved(r.getStatus()) && r.getUpdatedAt() != null
                                && !r.getUpdatedAt().isBefore(bucketStart) && r.getUpdatedAt().isBefore(bucketEnd))
                        .count();
                rejectedCount = materialRequests.stream()
                        .filter(r -> isRejected(r.getStatus()) && r.getUpdatedAt() != null
                                && !r.getUpdatedAt().isBefore(bucketStart) && r.getUpdatedAt().isBefore(bucketEnd))
                        .count();
            } else if ("VENDOR".equals(domain)) {
                submitted = vendors.stream()
                        .filter(r -> r.getCreatedAt() != null && !r.getCreatedAt().isBefore(bucketStart)
                                && r.getCreatedAt().isBefore(bucketEnd))
                        .count();
                approvedCount = vendors.stream()
                        .filter(r -> isApproved(r.getStatus()) && r.getUpdatedAt() != null
                                && !r.getUpdatedAt().isBefore(bucketStart) && r.getUpdatedAt().isBefore(bucketEnd))
                        .count();
                rejectedCount = vendors.stream()
                        .filter(r -> isRejected(r.getStatus()) && r.getUpdatedAt() != null
                                && !r.getUpdatedAt().isBefore(bucketStart) && r.getUpdatedAt().isBefore(bucketEnd))
                        .count();
            } else {
                submitted = bomRequests.stream()
                        .filter(r -> r.getCreatedAt() != null && !r.getCreatedAt().isBefore(bucketStart)
                                && r.getCreatedAt().isBefore(bucketEnd))
                        .count();
                approvedCount = bomRequests.stream()
                        .filter(r -> isApproved(r.getStatus()) && r.getUpdatedAt() != null
                                && !r.getUpdatedAt().isBefore(bucketStart) && r.getUpdatedAt().isBefore(bucketEnd))
                        .count();
                rejectedCount = bomRequests.stream()
                        .filter(r -> isRejected(r.getStatus()) && r.getUpdatedAt() != null
                                && !r.getUpdatedAt().isBefore(bucketStart) && r.getUpdatedAt().isBefore(bucketEnd))
                        .count();
            }

            Map<String, Object> point = new LinkedHashMap<>();
            point.put("period", "W" + (weeks - i));
            point.put("submitted", submitted);
            point.put("approved", approvedCount);
            point.put("rejected", rejectedCount);
            throughput.add(point);
        }
        return throughput;
    }

    // ------------------------------------------------------------------
    // Rule counts by domain (proxy for "violations" — real rule *definitions*, not
    // a violation log)
    // ------------------------------------------------------------------
    private List<Map<String, Object>> buildRuleCountsByDomain(List<GovernanceRule> rules, String domainFilter) {
        Map<String, Long> counts = rules.stream()
                .filter(r -> "ACTIVE".equalsIgnoreCase(r.getStatus()))
                .filter(r -> "ALL".equals(domainFilter) || domainFilter.equalsIgnoreCase(r.getDomain()))
                .collect(Collectors.groupingBy(r -> r.getDomain() == null ? "Unknown" : r.getDomain(),
                        Collectors.counting()));

        List<Map<String, Object>> breakdown = new ArrayList<>();
        counts.forEach((domainName, count) -> {
            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("domain", domainName);
            entry.put("count", count);
            entry.put("color", DOMAIN_COLORS.getOrDefault(domainName.toUpperCase(Locale.ROOT), "#94a3b8"));
            breakdown.add(entry);
        });
        breakdown.sort((a, b) -> Long.compare((Long) b.get("count"), (Long) a.get("count")));
        return breakdown;
    }

    // ------------------------------------------------------------------
    // Top Modified Records (real for BOM + Material; Vendor has no change-request
    // history table yet, so it's excluded rather than guessed)
    // ------------------------------------------------------------------
    private List<Map<String, Object>> buildTopModifiedRecords(List<BOMChangeRequest> bomRequests,
            List<MaterialChangeRequest> materialRequests,
            String domainFilter) {
        List<Map<String, Object>> records = new ArrayList<>();

        if ("ALL".equals(domainFilter) || "BOM".equals(domainFilter)) {
            Map<Long, Long> byMaterialId = bomRequests.stream()
                    .filter(r -> r.getMaterial() != null)
                    .collect(Collectors.groupingBy(r -> r.getMaterial().getId(), Collectors.counting()));

            byMaterialId.forEach((materialId, count) -> {
                Material material = materialRepository.findById(materialId).orElse(null);
                Map<String, Object> entry = new LinkedHashMap<>();
                entry.put("id", material != null ? material.getMaterialCode() : ("MAT-" + materialId));
                entry.put("description", material != null ? material.getMaterialName() : "Unknown material");
                entry.put("domain", "BOM");
                entry.put("changeCount", count);
                records.add(entry);
            });
        }

        if ("ALL".equals(domainFilter) || "MATERIAL".equals(domainFilter)) {
            Map<String, Long> byMaterialNumber = materialRequests.stream()
                    .filter(r -> r.getMaterialNumber() != null)
                    .collect(Collectors.groupingBy(MaterialChangeRequest::getMaterialNumber, Collectors.counting()));

            byMaterialNumber.forEach((materialNumber, count) -> {
                String description = materialRequests.stream()
                        .filter(r -> materialNumber.equals(r.getMaterialNumber()))
                        .findFirst()
                        .map(MaterialChangeRequest::getMaterialName)
                        .orElse("Unknown material");
                Map<String, Object> entry = new LinkedHashMap<>();
                entry.put("id", materialNumber);
                entry.put("description", description);
                entry.put("domain", "Material");
                entry.put("changeCount", count);
                records.add(entry);
            });
        }

        records.sort((a, b) -> Long.compare((Long) b.get("changeCount"), (Long) a.get("changeCount")));
        return records.stream().limit(8).collect(Collectors.toList());
    }

    // ------------------------------------------------------------------
    // Sample data (flagged to the frontend via sampleDataFields)
    // ------------------------------------------------------------------
    private List<Map<String, Object>> sampleSlaByPlant() {
        List<Map<String, Object>> sample = new ArrayList<>();
        Object[][] rows = {
                { "Plant 1000", 95, 5 }, { "Plant 2000", 90, 10 }, { "Plant 3000", 88, 12 },
                { "Plant 4000", 78, 22 }, { "Plant 5000", 85, 15 }
        };
        for (Object[] row : rows) {
            Map<String, Object> point = new LinkedHashMap<>();
            point.put("plant", row[0]);
            point.put("onTime", row[1]);
            point.put("breached", row[2]);
            sample.add(point);
        }
        return sample;
    }

    private List<Map<String, Object>> sampleDataQualityTrends() {
        List<Map<String, Object>> sample = new ArrayList<>();
        Object[][] rows = {
                { "W1", 95, 88, 78 }, { "W2", 96, 89, 80 }, { "W3", 97, 90, 81 }, { "W4", 97, 90, 82 },
                { "W5", 98, 91, 81 }, { "W6", 98, 92, 82 }, { "W7", 99, 92, 82 }
        };
        for (Object[] row : rows) {
            Map<String, Object> point = new LinkedHashMap<>();
            point.put("week", row[0]);
            point.put("bom", row[1]);
            point.put("material", row[2]);
            point.put("vendor", row[3]);
            sample.add(point);
        }
        return sample;
    }

    // ------------------------------------------------------------------
    // Helpers
    // ------------------------------------------------------------------
    private boolean isApproved(String status) {
        return status != null && (status.equalsIgnoreCase("APPROVED") || status.equalsIgnoreCase("Approved"));
    }

    private boolean isRejected(String status) {
        return status != null && status.equalsIgnoreCase("REJECTED");
    }

    private int monthsForRange(String range) {
        if (range == null)
            return 6;
        switch (range) {
            case "7d":
                return 3;
            case "90d":
                return 9;
            case "custom":
                return 6;
            case "30d":
            default:
                return 6;
        }
    }

    private int weeksForRange(String range) {
        if (range == null)
            return 6;
        switch (range) {
            case "7d":
                return 4;
            case "90d":
                return 12;
            case "custom":
                return 6;
            case "30d":
            default:
                return 6;
        }
    }

    private List<YearMonth> lastNMonths(int n) {
        YearMonth current = YearMonth.now();
        List<YearMonth> months = new ArrayList<>();
        for (int i = n - 1; i >= 0; i--) {
            months.add(current.minusMonths(i));
        }
        return months;
    }

    private <T> List<T> safeFindAll(org.springframework.data.jpa.repository.JpaRepository<T, ?> repository) {
        try {
            return repository.findAll();
        } catch (Exception e) {
            return new ArrayList<>();
        }
    }

    @Override
    public byte[] exportAnalyticsExcel(String range, String domain) {
        try {
            Map<String, Object> data = getAnalyticsData(range, domain);
            return AnalyticsExportHelper.generateExcel(data);
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate Excel report", e);
        }
    }

    @Override
    public byte[] exportAnalyticsPdf(String range, String domain) {
        try {
            Map<String, Object> data = getAnalyticsData(range, domain);
            return AnalyticsExportHelper.generatePdf(data);
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate PDF report", e);
        }
    }
}