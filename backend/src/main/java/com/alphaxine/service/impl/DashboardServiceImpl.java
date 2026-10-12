package com.alphaxine.service.impl;

import com.alphaxine.model.BOMChangeRequest;
import com.alphaxine.model.GovernanceRule;
import com.alphaxine.model.MaterialChangeRequest;
import com.alphaxine.model.Vendor;
import com.alphaxine.repository.BOMChangeRequestRepository;
import com.alphaxine.repository.ErpSyncLogRepository;
import com.alphaxine.repository.GovernanceRuleRepository;
import com.alphaxine.repository.MaterialChangeRequestRepository;
import com.alphaxine.repository.VendorRepository;
import com.alphaxine.service.DashboardService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class DashboardServiceImpl implements DashboardService {

    private static final int SLA_REVIEW_WINDOW_DAYS = 14;
    private static final int ACTIVITY_FEED_LIMIT = 20;

    @Autowired
    private BOMChangeRequestRepository bomChangeRequestRepository;

    @Autowired
    private MaterialChangeRequestRepository materialChangeRequestRepository;

    @Autowired
    private VendorRepository vendorRepository;

    @Autowired
    private GovernanceRuleRepository governanceRuleRepository;

    @Autowired
    private ErpSyncLogRepository erpSyncLogRepository;

    @Override
    public Map<String, Object> getDashboardData() {
        List<BOMChangeRequest> bomRequests = safeFindAll(bomChangeRequestRepository);
        List<MaterialChangeRequest> materialRequests = safeFindAll(materialChangeRequestRepository);
        List<Vendor> vendors = safeFindAll(vendorRepository);
        List<GovernanceRule> rules = safeFindAll(governanceRuleRepository);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("kpis", buildKpis(bomRequests, materialRequests, vendors));
        result.put("activityFeed", buildActivityFeed(bomRequests, materialRequests, vendors));
        result.put("governanceAlerts", buildGovernanceAlerts(bomRequests, rules));
        result.put("sampleDataFields", List.of("kpis.dataQualityScorePct", "kpis.erpSyncSuccessPct", "kpis.erpSyncHourly"));
        return result;
    }

    @Override
    public Map<String, Object> getUserDashboardData(String username) {
        List<BOMChangeRequest> bomRequests = bomChangeRequestRepository.findBySubmittedBy(username);
        List<MaterialChangeRequest> materialRequests = materialChangeRequestRepository.findBySubmittedBy(username);
        List<Vendor> vendors = vendorRepository.findBySubmittedBy(username);

        long pending = bomRequests.stream().filter(r -> isPending(r.getStatus())).count() +
                       materialRequests.stream().filter(r -> isPending(r.getStatus())).count() +
                       vendors.stream().filter(v -> isPending(v.getStatus())).count();

        long approved = bomRequests.stream().filter(r -> isApproved(r.getStatus())).count() +
                        materialRequests.stream().filter(r -> isApproved(r.getStatus())).count() +
                        vendors.stream().filter(v -> isApproved(v.getStatus())).count();

        long rejected = bomRequests.stream().filter(r -> isRejected(r.getStatus())).count() +
                        materialRequests.stream().filter(r -> isRejected(r.getStatus())).count() +
                        vendors.stream().filter(v -> isRejected(v.getStatus())).count();

        Map<String, Object> kpis = new LinkedHashMap<>();
        kpis.put("pendingRequests", pending);
        kpis.put("approvedRequests", approved);
        kpis.put("rejectedRequests", rejected);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("kpis", kpis);
        result.put("activityFeed", buildActivityFeed(bomRequests, materialRequests, vendors));
        
        return result;
    }

    // ------------------------------------------------------------------
    // KPI Summary Cards (SRS 4.2)
    // ------------------------------------------------------------------
    private Map<String, Object> buildKpis(List<BOMChangeRequest> bomRequests,
                                           List<MaterialChangeRequest> materialRequests,
                                           List<Vendor> vendors) {
        long activeBoms = bomRequests.stream().filter(r -> isApproved(r.getStatus())).count();

        YearMonth thisMonth = YearMonth.now();
        YearMonth lastMonth = thisMonth.minusMonths(1);
        long approvedThisMonth = bomRequests.stream()
                .filter(r -> isApproved(r.getStatus()) && r.getUpdatedAt() != null && YearMonth.from(r.getUpdatedAt()).equals(thisMonth))
                .count();
        long approvedLastMonth = bomRequests.stream()
                .filter(r -> isApproved(r.getStatus()) && r.getUpdatedAt() != null && YearMonth.from(r.getUpdatedAt()).equals(lastMonth))
                .count();
        int activeBomsTrendPct = approvedLastMonth == 0 ? 0
                : (int) Math.round(((approvedThisMonth - approvedLastMonth) / (double) approvedLastMonth) * 100);

        long pendingBom = bomRequests.stream().filter(r -> isPending(r.getStatus())).count();
        long pendingMaterial = materialRequests.stream().filter(r -> isPending(r.getStatus())).count();
        long pendingVendor = vendors.stream().filter(v -> isPending(v.getStatus())).count();
        long pendingApprovals = pendingBom + pendingMaterial + pendingVendor;

        // ERP Sync success % — computed from real sync log table
        long successfulSyncs = erpSyncLogRepository.countByStatus("SYNCED");
        long failedSyncs = erpSyncLogRepository.countByStatus("FAILED");
        long totalSyncs = successfulSyncs + failedSyncs;
        double erpSyncSuccessPct = totalSyncs == 0 ? 100.0 : ((double) successfulSyncs / totalSyncs) * 100.0;

        Map<String, Object> kpis = new LinkedHashMap<>();
        kpis.put("activeBoms", activeBoms);
        kpis.put("activeBomsTrendPct", activeBomsTrendPct);
        kpis.put("pendingApprovals", pendingApprovals);
        kpis.put("dataQualityScorePct", 88.0); // proxy — no DQ scoring table exists yet (flagged in sampleDataFields)
        kpis.put("dataQualityTargetPct", 98.0);
        kpis.put("erpSyncSuccessPct", Math.round(erpSyncSuccessPct * 10.0) / 10.0);
        kpis.put("erpSyncSuccessTargetPct", 99.0);
        kpis.put("erpSyncHourly", List.of()); // no hourly table — frontend handles empty gracefully
        return kpis;
    }

    // ------------------------------------------------------------------
    // Recent Master Data Activity Feed (SRS 4.3) — real, cross-domain
    // ------------------------------------------------------------------
    private List<Map<String, Object>> buildActivityFeed(List<BOMChangeRequest> bomRequests,
                                                          List<MaterialChangeRequest> materialRequests,
                                                          List<Vendor> vendors) {
        List<Map<String, Object>> feed = new ArrayList<>();

        List<BOMChangeRequest> recentBoms = bomRequests.stream()
                .sorted(Comparator.comparing(
                        (BOMChangeRequest r) -> r.getUpdatedAt() != null ? r.getUpdatedAt() : r.getCreatedAt(),
                        Comparator.nullsLast(Comparator.reverseOrder())))
                .limit(ACTIVITY_FEED_LIMIT)
                .collect(Collectors.toList());

        for (BOMChangeRequest r : recentBoms) {
            LocalDateTime ts = r.getUpdatedAt() != null ? r.getUpdatedAt() : r.getCreatedAt();
            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("domain", "BOM");
            entry.put("referenceId", r.getRequestId());
            
            String bomName = "Unknown Part";
            if (r.getPart() != null && r.getPart().getPartName() != null) {
                bomName = r.getPart().getPartName();
            } else if (r.getMaterial() != null && r.getMaterial().getMaterialName() != null) {
                bomName = r.getMaterial().getMaterialName();
            } else if (r.getBomTemplate() != null && r.getBomTemplate().getTemplateName() != null) {
                bomName = r.getBomTemplate().getTemplateName();
            }
            
            entry.put("action", String.format("submitted BOM change for %s", bomName));
            entry.put("user", r.getSubmittedBy() != null ? r.getSubmittedBy() : "System");
            entry.put("status", displayStatus(r.getStatus()));
            entry.put("timestamp", ts);
            entry.put("referenceLink", "/bom/change-requests");
            feed.add(entry);
        }

        List<MaterialChangeRequest> recentMaterials = materialRequests.stream()
                .sorted(Comparator.comparing(
                        (MaterialChangeRequest r) -> r.getUpdatedAt() != null ? r.getUpdatedAt() : r.getCreatedAt(),
                        Comparator.nullsLast(Comparator.reverseOrder())))
                .limit(ACTIVITY_FEED_LIMIT)
                .collect(Collectors.toList());

        for (MaterialChangeRequest r : recentMaterials) {
            LocalDateTime ts = r.getUpdatedAt() != null ? r.getUpdatedAt() : r.getCreatedAt();
            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("domain", "Material");
            entry.put("referenceId", r.getRequestId());
            entry.put("action", String.format("requested material change for %s", r.getMaterialName() != null ? r.getMaterialName() : r.getMaterialNumber()));
            entry.put("user", r.getSubmittedBy() != null ? r.getSubmittedBy() : "System");
            entry.put("status", displayStatus(r.getStatus()));
            entry.put("timestamp", ts);
            entry.put("referenceLink", "/material/change-requests");
            feed.add(entry);
        }

        List<Vendor> recentVendors = vendors.stream()
                .sorted(Comparator.comparing(
                        (Vendor v) -> v.getUpdatedAt() != null ? v.getUpdatedAt() : v.getCreatedAt(),
                        Comparator.nullsLast(Comparator.reverseOrder())))
                .limit(ACTIVITY_FEED_LIMIT)
                .collect(Collectors.toList());

        for (Vendor v : recentVendors) {
            LocalDateTime ts = v.getUpdatedAt() != null ? v.getUpdatedAt() : v.getCreatedAt();
            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("domain", "Vendor");
            entry.put("referenceId", v.getVendorNumber());
            entry.put("action", String.format("synced vendor %s", v.getVendorName() != null ? v.getVendorName() : v.getVendorNumber()));
            entry.put("user", v.getSubmittedBy() != null ? v.getSubmittedBy() : "System");
            entry.put("status", displayStatus(v.getStatus()));
            entry.put("timestamp", ts);
            entry.put("referenceLink", "/vendor/change-requests");
            feed.add(entry);
        }

        return feed.stream()
                .filter(e -> e.get("timestamp") != null)
                .sorted(Comparator.comparing((Map<String, Object> e) -> (LocalDateTime) e.get("timestamp")).reversed())
                .limit(ACTIVITY_FEED_LIMIT)
                .collect(Collectors.toList());
    }

    // ------------------------------------------------------------------
    // Governance Alerts Panel (SRS 4.4) — built from real, currently-true
    // conditions only. "Missing mandatory component weights" from the SRS
    // example can't be checked yet (bom_components has no weight column),
    // so it's intentionally not fabricated here.
    // ------------------------------------------------------------------
    private List<Map<String, Object>> buildGovernanceAlerts(List<BOMChangeRequest> bomRequests, List<GovernanceRule> rules) {
        List<Map<String, Object>> alerts = new ArrayList<>();
        LocalDateTime now = LocalDateTime.now();

        List<BOMChangeRequest> pending = bomRequests.stream()
                .filter(r -> isPending(r.getStatus()) && r.getCreatedAt() != null)
                .collect(Collectors.toList());

        long criticalPendingCount = pending.stream()
                .filter(r -> "CRITICAL".equalsIgnoreCase(r.getPriority()))
                .count();
        if (criticalPendingCount > 0) {
            Map<String, Object> alert = new LinkedHashMap<>();
            alert.put("severity", "Critical");
            alert.put("category", "Priority Escalation");
            alert.put("description", String.format(
                    "%d critical-priority BOM change request(s) are still awaiting approval.", criticalPendingCount));
            alert.put("actionLabel", "Fix Issue →");
            alert.put("actionLink", "/bom/change-requests");
            alert.put("computedAt", now);
            alerts.add(alert);
        }

        long overdueCount = pending.stream()
                .filter(r -> ChronoUnit.DAYS.between(r.getCreatedAt(), now) > SLA_REVIEW_WINDOW_DAYS)
                .count();
        if (overdueCount > 0) {
            Map<String, Object> alert = new LinkedHashMap<>();
            alert.put("severity", "Warning");
            alert.put("category", "SLA Breach");
            alert.put("description", String.format(
                    "%d BOM change request(s) have exceeded the %d-day review window.", overdueCount, SLA_REVIEW_WINDOW_DAYS));
            alert.put("actionLabel", "View Queue →");
            alert.put("actionLink", "/bom/change-requests");
            alert.put("computedAt", now);
            alerts.add(alert);
        }

        long activeCriticalRules = rules.stream()
                .filter(r -> "ACTIVE".equalsIgnoreCase(r.getStatus()) && "CRITICAL".equalsIgnoreCase(r.getSeverity()))
                .count();
        if (activeCriticalRules > 0) {
            Map<String, Object> alert = new LinkedHashMap<>();
            alert.put("severity", "Warning");
            alert.put("category", "Rule Violation");
            alert.put("description", String.format(
                    "%d critical-severity governance rule(s) are enforced platform-wide (rule count shown — no violation log exists yet).",
                    activeCriticalRules));
            alert.put("actionLabel", "View Scorecard →");
            alert.put("actionLink", "/governance/rules");
            alert.put("computedAt", now);
            alert.put("proxy", true);
            alerts.add(alert);
        }

        return alerts;
    }

    // ------------------------------------------------------------------
    // Helpers
    // ------------------------------------------------------------------
    private boolean isApproved(String status) {
        return status != null && status.equalsIgnoreCase("APPROVED");
    }

    private boolean isRejected(String status) {
        return status != null && status.equalsIgnoreCase("REJECTED");
    }

    private boolean isWithdrawn(String status) {
        return status != null && status.equalsIgnoreCase("WITHDRAWN");
    }

    private boolean isPending(String status) {
        return status != null && !isApproved(status) && !isRejected(status) && !isWithdrawn(status);
    }

    private String displayStatus(String status) {
        if (status == null) return "Unknown";
        String normalized = status.replace("_", " ").toLowerCase();
        return normalized.substring(0, 1).toUpperCase() + normalized.substring(1);
    }

    private <T> List<T> safeFindAll(org.springframework.data.jpa.repository.JpaRepository<T, ?> repository) {
        try {
            return repository.findAll();
        } catch (Exception e) {
            return new ArrayList<>();
        }
    }
}