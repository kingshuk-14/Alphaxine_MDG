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
  <Link to={link} className="group block">
    <div
      className={`relative bg-white rounded-2xl border border-slate-200 border-t-4 ${borderColor} shadow-sm hover:shadow-md transition-all duration-300 ease-out transform ${link ? "group-hover:-translate-y-1" : ""} p-6 h-full`}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
            {label}
          </p>
          {sample && (
            <span className="rounded-full bg-amber-50 text-amber-700 text-[10px] font-semibold px-2 py-0.5">
              Sample
            </span>
          )}
        </div>
        <div
          className={`${iconBg} p-2.5 rounded-xl flex items-center justify-center shrink-0`}
        >
          <Icon size={20} className={iconColor} />
        </div>
      </div>

      <p className="text-4xl font-bold text-slate-900 mt-3">{value}</p>

      {trend && (
        <div
          className={`flex items-center gap-1 mt-3 text-sm font-medium ${
            trendDirection === "up"
              ? "text-emerald-600"
              : trendDirection === "down"
                ? "text-orange-600"
                : "text-slate-500"
          }`}
        >
          {trendDirection === "up" && <TrendingUp size={14} />}
          {trendDirection === "down" && <TrendingDown size={14} />}
          <span>{trend}</span>
        </div>
      )}

      {sparkline && (
        <div className="flex items-end gap-1 mt-4 h-8">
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
  <div className="flex gap-4 p-4 border-b border-slate-100 hover:bg-slate-50 transition-colors last:border-b-0">
    <div
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white font-semibold text-xs ${domainAvatarColor[domain] || "bg-slate-500"}`}
    >
      {avatar}
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-sm text-slate-800 leading-snug">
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
      <p className="text-xs text-slate-400 mt-1">{time}</p>
    </div>
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold h-fit shrink-0 ${statusStyles[status] || "bg-slate-100 text-slate-700"}`}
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
    <div className={`rounded-xl border-l-4 ${theme.border} ${theme.bg} p-4`}>
      <div className="flex items-start justify-between gap-3">
        <div
          className={`flex items-center gap-2 font-semibold text-sm ${theme.text}`}
        >
          <Icon size={16} />
          <span>
            {severity} · {category}
          </span>
          {proxy && (
            <span className="rounded-full bg-amber-100 text-amber-700 text-[10px] font-semibold px-2 py-0.5">
              proxy
            </span>
          )}
        </div>
        <span className="text-xs text-slate-400 shrink-0">{time}</span>
      </div>
      <p className="text-sm text-slate-600 mt-2">{description}</p>
      <Link
        to={actionLink}
        className={`inline-flex items-center gap-1 mt-3 text-sm font-semibold hover:underline ${theme.text}`}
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
    <div className="p-8 bg-slate-50 min-h-screen">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-slate-900 mb-2">
          Operational Dashboard
        </h1>
        <p className="text-slate-600 max-w-2xl">
          Monitor key master data KPIs, governance alerts, and master data
          activity in one place.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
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

      <div className="grid grid-cols-1 xl:grid-cols-[2fr_1fr] gap-6 mb-8">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
            <p className="text-base font-semibold text-slate-900 mb-0">
              Recent Master Data Activity
            </p>
            <Link
              to="/bom/list"
              className="inline-flex items-center gap-1 text-red-600 font-semibold text-sm hover:text-red-800"
            >
              View All
              <ArrowRight size={14} />
            </Link>
          </div>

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
            <div className="text-center py-16">
              <AlertCircle size={48} className="mx-auto mb-4 text-slate-300" />
              <p className="text-slate-500">
                No master data activity is available yet.
              </p>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
            <p className="text-base font-semibold text-slate-900 mb-0">
              Governance Alerts
            </p>
            <Link
              to="/governance/rules"
              className="inline-flex items-center gap-1 text-red-600 font-semibold text-sm hover:text-red-800"
            >
              View All
              <ArrowRight size={14} />
            </Link>
          </div>
          <div className="p-5 space-y-4">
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
                  size={40}
                  className="mx-auto mb-3 text-emerald-300"
                />
                <p className="text-slate-500 text-sm">
                  No active governance alerts.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Link
          to="/bom/create"
          className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3.5 transition"
        >
          <Plus size={18} /> Create BOM
        </Link>
        <Link
          to="/governance/erp-monitor"
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold py-3.5 transition"
        >
          <Download size={18} /> Import from ERP
        </Link>
        <Link
          to="/bom/upload"
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold py-3.5 transition"
        >
          <Edit3 size={18} /> Bulk Update
        </Link>
        <Link
          to="/governance/rules"
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold py-3.5 transition"
        >
          <BookOpen size={18} /> Define Rule
        </Link>
      </div>
    </div>
  );
}
