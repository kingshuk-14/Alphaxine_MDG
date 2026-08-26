import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Clock,
  Download,
  Edit3,
  Layers,
  Plus,
  RefreshCw,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { dashboardAPI } from "../utils/DashboardAPI";

const statusStyles = {
  Approved: "bg-sky-100 text-sky-700",
  Draft: "bg-slate-100 text-slate-600",
  Submitted: "bg-amber-100 text-amber-700",
  "In review": "bg-amber-100 text-amber-700",
  "Pending approval": "bg-amber-100 text-amber-700",
  "Waiting proposal": "bg-amber-100 text-amber-700",
  Completed: "bg-emerald-100 text-emerald-700",
  Rejected: "bg-red-100 text-red-700",
  Withdrawn: "bg-slate-100 text-slate-600",
};

const domainAvatarColor = {
  BOM: "bg-blue-600",
  Material: "bg-purple-600",
  Vendor: "bg-emerald-600",
};

const severityTheme = {
  Critical: {
    border: "border-red-500",
    bg: "bg-red-50",
    text: "text-red-700",
    icon: AlertCircle,
  },
  Warning: {
    border: "border-orange-400",
    bg: "bg-orange-50",
    text: "text-orange-700",
    icon: AlertTriangle,
  },
};

const getInitials = (fullName) =>
  (fullName || "System")
    .split(" ")
    .map((part) => part[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();

const timeAgo = (timestamp) => {
  if (!timestamp) return "";
  const diffSeconds = Math.max(
    0,
    Math.floor((Date.now() - new Date(timestamp).getTime()) / 1000),
  );
  if (diffSeconds < 60) return "Just now";
  if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m ago`;
  if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)}h ago`;
  return `${Math.floor(diffSeconds / 86400)}d ago`;
};

const barColor = (value) => {
  if (value >= 80) return "bg-emerald-500";
  if (value >= 60) return "bg-amber-400";
  return "bg-red-400";
};

// ---------------------------------------------------------------------------
const KpiCard = ({
  icon: Icon,
  iconBg,
  iconColor,
  borderColor,
  label,
  value,
  trend,
  trendDirection,
  sample,
  sparkline,
  link,
}) => (
  <Link to={link} className="group block h-full">
    <div
      className={`relative bg-white rounded-xl border border-slate-200 border-t-4 ${borderColor} shadow-sm hover:shadow-md transition-all duration-300 ease-out transform ${link ? "group-hover:-translate-y-1" : ""} p-4 sm:p-5 h-full flex flex-col justify-between`}
    >
      <div>
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center gap-2">
            <p className="text-[11px] sm:text-xs font-semibold tracking-wide text-slate-500 uppercase truncate">
              {label}
            </p>
            {sample && (
              <span className="rounded-full bg-amber-50 text-amber-700 text-[9px] sm:text-[10px] font-semibold px-2 py-0.5">
                Sample
              </span>
            )}
          </div>
          <div
            className={`${iconBg} p-2 rounded-lg flex items-center justify-center shrink-0`}
          >
            <Icon size={18} className={iconColor} />
          </div>
        </div>

        <p className="text-2xl sm:text-3xl font-bold text-slate-900">{value}</p>

        {trend && (
          <div
            className={`flex items-center gap-1 mt-2 text-xs sm:text-sm font-medium ${
              trendDirection === "up"
                ? "text-emerald-600"
                : trendDirection === "down"
                  ? "text-orange-600"
                  : "text-slate-500"
            }`}
          >
            {trendDirection === "up" && <TrendingUp size={14} />}
            {trendDirection === "down" && <TrendingDown size={14} />}
            <span className="truncate">{trend}</span>
          </div>
        )}
      </div>

      {sparkline && (
        <div className="flex items-end gap-1 mt-3 h-6">
          {sparkline.map((value, idx) => (
            <div
              key={idx}
              className={`flex-1 rounded-sm ${barColor(value)}`}
              style={{ height: `${Math.max(15, value)}%` }}
            />
          ))}
        </div>
      )}
    </div>
  </Link>
);

const ActivityItem = ({
  domain,
  avatar,
  user,
  action,
  referenceLabel,
  referenceLink,
  time,
  status,
}) => (
  <div className="flex gap-3 p-3 sm:p-4 border-b border-slate-100 hover:bg-slate-50 transition-colors last:border-b-0">
    <div
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white font-semibold text-[10px] sm:text-xs ${domainAvatarColor[domain] || "bg-slate-500"}`}
    >
      {avatar}
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-xs sm:text-sm text-slate-800 leading-snug">
        <span className="font-semibold">{user}</span> {action}{" "}
        {referenceLabel && (
          <Link
            to={referenceLink}
            className="font-semibold text-red-600 hover:underline"
          >
            {referenceLabel}
          </Link>
        )}
      </p>
      <p className="text-[10px] sm:text-xs text-slate-400 mt-0.5">{time}</p>
    </div>
    <span
      className={`rounded-full px-2 sm:px-3 py-0.5 sm:py-1 text-[10px] sm:text-xs font-semibold h-fit shrink-0 ${statusStyles[status] || "bg-slate-100 text-slate-700"}`}
    >
      {status}
    </span>
  </div>
);

const AlertCard = ({
  severity,
  category,
  description,
  actionLabel,
  actionLink,
  time,
  proxy,
}) => {
  const theme = severityTheme[severity] || severityTheme.Warning;
  const Icon = theme.icon;
  return (
    <div className={`rounded-xl border-l-4 ${theme.border} ${theme.bg} p-3 sm:p-4`}>
      <div className="flex items-start justify-between gap-2">
        <div
          className={`flex items-center gap-1.5 font-semibold text-xs sm:text-sm ${theme.text}`}
        >
          <Icon size={14} className="shrink-0" />
          <span className="truncate">
            {severity} · {category}
          </span>
          {proxy && (
            <span className="rounded-full bg-amber-100 text-amber-700 text-[9px] sm:text-[10px] font-semibold px-2 py-0.5 shrink-0">
              proxy
            </span>
          )}
        </div>
        <span className="text-[10px] sm:text-xs text-slate-400 shrink-0">{time}</span>
      </div>
      <p className="text-xs sm:text-sm text-slate-600 mt-1.5 line-clamp-2">{description}</p>
      <Link
        to={actionLink}
        className={`inline-flex items-center gap-1 mt-2 text-xs sm:text-sm font-semibold hover:underline ${theme.text}`}
      >
        {actionLabel}
      </Link>
    </div>
  );
};

// ---------------------------------------------------------------------------
export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const result = await dashboardAPI.getDashboard();
        setData(result);
        setError(null);
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
        setError("Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 60000); // SRS 4.2: auto-refresh every 60s
    return () => clearInterval(interval);
  }, []);

  if (loading && !data) {
    return (
      <div className="p-8">
        <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <Activity
              size={48}
              className="mx-auto mb-4 text-gray-400 animate-spin"
            />
            <p className="text-gray-600">Loading dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="p-8">
        <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <AlertCircle size={48} className="mx-auto mb-4 text-red-400" />
            <p className="text-slate-600">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  const {
    kpis,
    activityFeed = [],
    governanceAlerts = [],
    sampleDataFields = [],
  } = data;

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-slate-50 min-h-screen">
      <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-2">
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 leading-tight">
          Operational Dashboard
        </h1>
        <p className="text-sm sm:text-base text-slate-500 max-w-2xl text-left md:text-right">
          Monitor key master data KPIs, governance alerts, and master data
          activity in one place.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KpiCard
          icon={Layers}
          iconBg="bg-red-50"
          iconColor="text-red-600"
          borderColor="border-t-red-400"
          label="Total Active BOMs"
          value={kpis.activeBoms.toLocaleString()}
          trend={
            kpis.activeBomsTrendPct !== 0
              ? `${kpis.activeBomsTrendPct > 0 ? "+" : ""}${kpis.activeBomsTrendPct}% from last month`
              : "No change vs last month"
          }
          trendDirection={
            kpis.activeBomsTrendPct > 0
              ? "up"
              : kpis.activeBomsTrendPct < 0
                ? "down"
                : "flat"
          }
          link="/bom/list"
        />
        <KpiCard
          icon={Clock}
          iconBg="bg-orange-50"
          iconColor="text-orange-600"
          borderColor="border-t-orange-400"
          label="Pending Approvals"
          value={kpis.pendingApprovals}
          trend={
            kpis.pendingApprovals > 0
              ? `${kpis.pendingApprovals} require action`
              : "All caught up"
          }
          trendDirection={kpis.pendingApprovals > 0 ? "down" : "flat"}
          link="/workflow/pending-approvals"
        />
        <KpiCard
          icon={ShieldCheck}
          iconBg="bg-purple-50"
          iconColor="text-purple-600"
          borderColor="border-t-purple-400"
          label="Data Quality Score"
          value={`${kpis.dataQualityScorePct}%`}
          trend={`Target: ${kpis.dataQualityTargetPct.toFixed(1)}%`}
          sample={sampleDataFields.includes("kpis.dataQualityScorePct")}
          link="/material/list"
        />
        <KpiCard
          icon={RefreshCw}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-600"
          borderColor="border-t-emerald-400"
          label="ERP Sync Success"
          value={`${kpis.erpSyncSuccessPct}%`}
          trend="Last 24 hours"
          trendDirection="up"
          sample={sampleDataFields.includes("kpis.erpSyncSuccessPct")}
          sparkline={kpis.erpSyncHourly}
          link="/governance/erp-monitor"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-4 mb-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 sm:px-5 sm:py-4 border-b border-slate-100">
            <p className="text-sm sm:text-base font-semibold text-slate-900 mb-0">
              Recent Master Data Activity
            </p>
            <Link
              to="/bom/list"
              className="inline-flex items-center gap-1 text-red-600 font-semibold text-xs sm:text-sm hover:text-red-800"
            >
              View All
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="overflow-y-auto max-h-[300px] sm:max-h-[400px]">
          {activityFeed.length > 0 ? (
            <div>
              {activityFeed.map((activity, idx) => (
                <ActivityItem
                  key={idx}
                  domain={activity.domain}
                  avatar={getInitials(activity.user)}
                  user={activity.user}
                  action={activity.action}
                  referenceLabel={activity.referenceId}
                  referenceLink={activity.referenceLink}
                  time={timeAgo(activity.timestamp)}
                  status={activity.status}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <AlertCircle size={40} className="mx-auto mb-3 text-slate-300" />
              <p className="text-xs sm:text-sm text-slate-500">
                No master data activity is available yet.
              </p>
            </div>
          )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 sm:px-5 sm:py-4 border-b border-slate-100">
            <p className="text-sm sm:text-base font-semibold text-slate-900 mb-0">
              Governance Alerts
            </p>
            <Link
              to="/governance/rules"
              className="inline-flex items-center gap-1 text-red-600 font-semibold text-xs sm:text-sm hover:text-red-800"
            >
              View All
              <ArrowRight size={14} />
            </Link>
          </div>
          <div className="p-4 space-y-3 overflow-y-auto max-h-[300px] sm:max-h-[400px]">
            {governanceAlerts.length > 0 ? (
              governanceAlerts.map((alert, idx) => (
                <AlertCard
                  key={idx}
                  severity={alert.severity}
                  category={alert.category}
                  description={alert.description}
                  actionLabel={alert.actionLabel}
                  actionLink={alert.actionLink}
                  time={timeAgo(alert.computedAt)}
                  proxy={alert.proxy}
                />
              ))
            ) : (
              <div className="text-center py-8">
                <ShieldCheck
                  size={36}
                  className="mx-auto mb-2 text-emerald-300"
                />
                <p className="text-slate-500 text-xs sm:text-sm">
                  No active governance alerts.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Link
          to="/bom/create"
          className="flex items-center justify-center gap-1.5 sm:gap-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold py-2.5 sm:py-3 transition text-xs sm:text-sm shadow-sm"
        >
          <Plus size={16} /> Create BOM
        </Link>
        <Link
          to="/governance/erp-monitor"
          className="flex items-center justify-center gap-1.5 sm:gap-2 rounded-xl border border-amber-600 bg-white hover:bg-amber-50 text-amber-700 font-semibold py-2.5 sm:py-3 transition text-xs sm:text-sm shadow-sm"
        >
          <Download size={16} /> Import from ERP
        </Link>
        <Link
          to="/bom/upload"
          className="flex items-center justify-center gap-1.5 sm:gap-2 rounded-xl border border-amber-600 bg-white hover:bg-amber-50 text-amber-700 font-semibold py-2.5 sm:py-3 transition text-xs sm:text-sm shadow-sm"
        >
          <Edit3 size={16} /> Bulk Update
        </Link>
        <Link
          to="/governance/rules"
          className="flex items-center justify-center gap-1.5 sm:gap-2 rounded-xl border border-amber-600 bg-white hover:bg-amber-50 text-amber-700 font-semibold py-2.5 sm:py-3 transition text-xs sm:text-sm shadow-sm"
        >
          <BookOpen size={16} /> Define Rule
        </Link>
      </div>
    </div>
  );
}
