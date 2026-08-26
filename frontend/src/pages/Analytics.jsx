import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  AlertCircle,
  ArrowRight,
  ClipboardList,
  Clock,
  Download,
  FileDown,
  Gauge,
  ShieldAlert,
  TrendingUp,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { analyticsAPI } from "../utils/AnalyticsAPI";

// ---------------------------------------------------------------------------
// Fallback sample data — shown if the backend analytics endpoint isn't wired
// up yet or a request fails, so the page always renders something sensible.
// ---------------------------------------------------------------------------
const FALLBACK_DATA = {
  kpis: {
    totalChangesYtd: 9350,
    totalChangesYoyPct: 18,
    avgApprovalTimeDays: 2.4,
    avgApprovalTimeTargetDays: 3,
    activeRuleViolations: 96,
    criticalViolations: 38,
    warningViolations: 58,
    avgDataQualityPct: 96.4,
    dataQualityTargetPct: 98.0,
    erpSyncSuccessPct: 98.5,
    erpSyncSuccessTargetPct: 99.0,
  },
  bomCreationTrends: [
    { month: "Sep", created: 1150, approved: 1040 },
    { month: "Oct", created: 1320, approved: 1210 },
    { month: "Nov", created: 1080, approved: 990 },
    { month: "Dec", created: 940, approved: 860 },
    { month: "Jan", created: 1380, approved: 1260 },
    { month: "Feb", created: 1560, approved: 1410 },
    { month: "Mar", created: 1620, approved: 1470 },
  ],
  ruleViolationsByDomain: [
    { domain: "BOM", count: 34, color: "#1e3a8a" },
    { domain: "Material", count: 21, color: "#3b82f6" },
    { domain: "Vendor", count: 18, color: "#f59e0b" },
    { domain: "Routing", count: 9, color: "#10b981" },
    { domain: "Effectivity", count: 14, color: "#ef4444" },
  ],
  slaPerformanceByPlant: [
    { plant: "Plant 1000", onTime: 95, breached: 5 },
    { plant: "Plant 2000", onTime: 90, breached: 10 },
    { plant: "Plant 3000", onTime: 88, breached: 12 },
    { plant: "Plant 4000", onTime: 78, breached: 22 },
    { plant: "Plant 5000", onTime: 85, breached: 15 },
  ],
  dataQualityTrends: [
    { week: "W1", bom: 95, material: 88, vendor: 78 },
    { week: "W2", bom: 96, material: 89, vendor: 80 },
    { week: "W3", bom: 97, material: 90, vendor: 81 },
    { week: "W4", bom: 97, material: 90, vendor: 82 },
    { week: "W5", bom: 98, material: 91, vendor: 81 },
    { week: "W6", bom: 98, material: 92, vendor: 82 },
    { week: "W7", bom: 99, material: 92, vendor: 82 },
  ],
  crThroughput: [
    { period: "W1", submitted: 42, approved: 34, rejected: 4 },
    { period: "W2", submitted: 51, approved: 40, rejected: 6 },
    { period: "W3", submitted: 38, approved: 30, rejected: 3 },
    { period: "W4", submitted: 60, approved: 48, rejected: 7 },
    { period: "W5", submitted: 55, approved: 45, rejected: 5 },
    { period: "W6", submitted: 63, approved: 52, rejected: 6 },
  ],
  topModifiedRecords: [
    {
      id: "BOM-10293",
      description: "Gearbox Assembly Rev04",
      domain: "BOM",
      changeCount: 14,
    },
    {
      id: "MAT-50021",
      description: "Hex Bolt M8x40",
      domain: "Material",
      changeCount: 11,
    },
    {
      id: "BOM-10188",
      description: "Chassis Frame Rev02",
      domain: "BOM",
      changeCount: 9,
    },
    {
      id: "VEN-30044",
      description: "Precision Cast Ltd.",
      domain: "Vendor",
      changeCount: 8,
    },
    {
      id: "MAT-50117",
      description: "Bearing Sleeve 20mm",
      domain: "Material",
      changeCount: 7,
    },
  ],
};

const DOMAIN_BADGE = {
  BOM: "bg-blue-100 text-blue-800",
  Material: "bg-purple-100 text-purple-800",
  Vendor: "bg-emerald-100 text-emerald-800",
};

// ---------------------------------------------------------------------------
// Reusable pieces
// ---------------------------------------------------------------------------
const KpiCard = ({ icon: Icon, label, value, sublabel, color, link }) => {
  const content = (
    <div
      className={`bg-white rounded-3xl shadow p-6 hover:shadow-lg transition-all duration-300 ease-out transform ${link ? 'group-hover:-translate-y-1' : ''} border-l-4 ${color} h-40`}
    >
      <div className="flex items-center justify-between gap-4 h-full">
        <div className="flex flex-col justify-center min-w-0">
          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase mb-1">
            {label}
          </p>
          <p className="text-5xl font-semibold leading-tight text-slate-900 truncate">
            {value}
          </p>
          {sublabel && (
            <p className="text-xs text-slate-500 mt-2">{sublabel}</p>
          )}
        </div>
        <div
          className={`${color} bg-opacity-10 p-3 rounded-2xl flex items-center justify-center shrink-0`}
        >
          <Icon size={26} className={color.replace("border-", "text-")} />
        </div>
      </div>
    </div>
  );
  return link ? (
    <Link to={link} className="group">
      {content}
    </Link>
  ) : (
    content
  );
};

const ChartCard = ({ title, subtitle, action, sample, children }) => (
  <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6">
    <div className="flex items-start justify-between mb-4">
      <div>
        <div className="flex items-center gap-2">
          <h3 className="text-base font-semibold text-slate-900">{title}</h3>
          {sample && (
            <span className="rounded-full bg-amber-50 text-amber-700 text-[11px] font-semibold px-2 py-0.5">
              Sample data
            </span>
          )}
        </div>
        {subtitle && (
          <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>
        )}
      </div>
      {action}
    </div>
    {children}
  </div>
);

const tooltipStyle = {
  contentStyle: {
    borderRadius: "1rem",
    border: "1px solid #e2e8f0",
    boxShadow: "0 10px 25px -5px rgba(0,0,0,0.1)",
    fontSize: "0.8rem",
  },
};



// ---------------------------------------------------------------------------
export default function Analytics() {
  const [data, setData] = useState(FALLBACK_DATA);
  const [usingFallback, setUsingFallback] = useState(false);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState("30d");
  const [domain, setDomain] = useState("all");

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const result = await analyticsAPI.getAnalytics({ range, domain });
        if (!cancelled) {
          setData(result);
          setUsingFallback(false);
        }
      } catch (err) {
        console.warn(
          "Analytics endpoint not available yet, showing sample data:",
          err.message,
        );
        if (!cancelled) {
          setData(FALLBACK_DATA);
          setUsingFallback(true);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [range, domain]);

  const sampleFields = data.sampleDataFields || [
    "slaPerformanceByPlant",
    "dataQualityTrends",
  ];

  const donutTotal = useMemo(
    () =>
      (data.ruleViolationsByDomain || []).reduce((sum, d) => sum + d.count, 0),
    [data.ruleViolationsByDomain],
  );

  const handleExportExcel = async () => {
    try {
      const blob = await analyticsAPI.exportExcel({ range, domain });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "analytics_report.xlsx";
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Failed to export Excel", err);
    }
  };

  const handleExportPdf = async () => {
    try {
      const blob = await analyticsAPI.exportPdf({ range, domain });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "analytics_report.pdf";
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Failed to export PDF", err);
    }
  };

  if (loading) {
    return (
      <div className="p-8 bg-slate-50 min-h-screen">
        <h1 className="text-3xl font-bold mb-6 text-slate-900">
          Analytics &amp; Reporting
        </h1>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <Activity
              size={48}
              className="mx-auto mb-4 text-slate-400 animate-spin"
            />
            <p className="text-slate-600">Loading analytics...</p>
          </div>
        </div>
      </div>
    );
  }

  const { kpis } = data;

  return (
    <div className="p-8 bg-slate-50 min-h-screen">
      {/* Header */}
      <div className="mb-8 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold text-slate-900 mb-2">
            Analytics &amp; Reporting
          </h1>
          <p className="text-slate-600 max-w-2xl">
            Enterprise MDM performance metrics and data quality insights.
          </p>
          {usingFallback && (
            <p className="text-xs text-amber-600 mt-2">
              Showing sample data — connect the analytics endpoint to see live
              metrics.
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 no-print">
          <select
            value={range}
            onChange={(e) => setRange(e.target.value)}
            className="px-4 py-2 border border-slate-300 rounded-xl bg-white text-sm font-medium text-slate-700 hover:border-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="custom">Custom range</option>
          </select>
          <select
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            className="px-4 py-2 border border-slate-300 rounded-xl bg-white text-sm font-medium text-slate-700 hover:border-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            <option value="all">All Domains</option>
            <option value="BOM">BOM</option>
            <option value="MATERIAL">Material</option>
            <option value="VENDOR">Vendor</option>
          </select>
          <button
            onClick={handleExportExcel}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            <Download size={16} /> Excel
          </button>
          <button
            onClick={handleExportPdf}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            <FileDown size={16} /> PDF
          </button>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-6 mb-8">
        <KpiCard
          icon={TrendingUp}
          label={`Total ${domain === "MATERIAL" ? "Material" : domain === "VENDOR" ? "Vendor" : "BOM"} Changes (YTD)`}
          value={kpis.totalChangesYtd.toLocaleString()}
          sublabel={`+${kpis.totalChangesYoyPct}% vs last year`}
          color="border-red-500"
          link={domain === "MATERIAL" ? "/material/list" : domain === "VENDOR" ? "/vendor/list" : "/bom/change-requests"}
        />
        <KpiCard
          icon={Clock}
          label="Avg Approval Time"
          value={`${kpis.avgApprovalTimeDays} days`}
          sublabel={`Target: ${kpis.avgApprovalTimeTargetDays} days`}
          color="border-emerald-500"
          link="/workflow/pending-approvals"
        />
        <KpiCard
          icon={ShieldAlert}
          label="Active Rule Violations"
          value={kpis.activeRuleViolations}
          sublabel={`${kpis.criticalViolations} critical, ${kpis.warningViolations} warnings`}
          color="border-red-500"
          link="/governance/rules"
        />
        <KpiCard
          icon={Gauge}
          label="Avg Data Quality"
          value={`${kpis.avgDataQualityPct}%`}
          sublabel={
            sampleFields.includes("kpis.avgDataQualityPct")
              ? `Target: ${kpis.dataQualityTargetPct.toFixed(1)}% · sample`
              : `Target: ${kpis.dataQualityTargetPct.toFixed(1)}%`
          }
          color="border-purple-500"
          link="/material/list"
        />
        <KpiCard
          icon={Activity}
          label="ERP Sync Success"
          value={`${kpis.erpSyncSuccessPct || 100}%`}
          sublabel={`Target: ${kpis.erpSyncSuccessTargetPct || 99}%`}
          color="border-blue-500"
          link="/settings"
        />
      </div>

      {/* Row 1: Creation Trends + Rule Violations by Domain */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
        <ChartCard
          title={`${domain === "MATERIAL" ? "Material" : domain === "VENDOR" ? "Vendor Onboarding" : "BOM Creation"} Trends`}
          subtitle={`Monthly ${domain === "MATERIAL" ? "Material" : domain === "VENDOR" ? "Vendor" : "BOM"} lifecycle activity`}
        >
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart
              data={data.bomCreationTrends}
              margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
            >
              <defs>
                <linearGradient
                  id="createdGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e2e8f0"
              />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 12, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip {...tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: "0.8rem" }} />
              <Area
                type="monotone"
                dataKey="created"
                name="Created"
                stroke="#2563eb"
                strokeWidth={2.5}
                fill="url(#createdGradient)"
                animationDuration={900}
              />
              <Line
                type="monotone"
                dataKey="approved"
                name="Approved"
                stroke="#10b981"
                strokeWidth={2.5}
                dot={{ r: 3 }}
                animationDuration={900}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Rule Violations by Domain"
          subtitle="Current active violations"
        >
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <ResponsiveContainer width="100%" height={260} className="sm:w-1/2">
              <PieChart>
                <Pie
                  data={data.ruleViolationsByDomain}
                  dataKey="count"
                  nameKey="domain"
                  innerRadius={65}
                  outerRadius={95}
                  paddingAngle={3}
                  animationDuration={900}
                >
                  {data.ruleViolationsByDomain.map((entry, idx) => (
                    <Cell
                      key={idx}
                      fill={entry.color}
                      stroke="white"
                      strokeWidth={2}
                    />
                  ))}
                </Pie>
                <Tooltip
                  {...tooltipStyle}
                  formatter={(value, name) => [`${value} violations`, name]}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 w-full space-y-2">
              {data.ruleViolationsByDomain.map((entry, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between text-sm"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: entry.color }}
                    />
                    <span className="text-slate-700">{entry.domain}</span>
                  </div>
                  <span className="font-semibold text-slate-900">
                    {entry.count}
                  </span>
                </div>
              ))}
              <div className="flex items-center justify-between text-sm pt-2 mt-2 border-t border-slate-100">
                <span className="text-slate-500">Total</span>
                <span className="font-semibold text-slate-900">
                  {donutTotal}
                </span>
              </div>
            </div>
          </div>
        </ChartCard>
      </div>

      {/* Row 2: Approval SLA by Plant + Data Quality Trends */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-6">
        <ChartCard
          title="Approval SLA Performance by Plant"
          subtitle="% of approvals completed within SLA"
          sample={sampleFields.includes("slaPerformanceByPlant")}
        >
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={data.slaPerformanceByPlant}
              layout="vertical"
              margin={{ top: 10, right: 20, left: 10, bottom: 0 }}
              barSize={18}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                horizontal={false}
                stroke="#e2e8f0"
              />
              <XAxis
                type="number"
                domain={[0, 100]}
                tickFormatter={(v) => `${v}%`}
                tick={{ fontSize: 12, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="plant"
                tick={{ fontSize: 12, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
                width={80}
              />
              <Tooltip
                {...tooltipStyle}
                formatter={(value, name) => [`${value}%`, name]}
              />
              <Legend wrapperStyle={{ fontSize: "0.8rem" }} />
              <Bar
                dataKey="onTime"
                name="On Time"
                stackId="sla"
                fill="#10b981"
                radius={[0, 0, 0, 0]}
                animationDuration={900}
              />
              <Bar
                dataKey="breached"
                name="SLA Breached"
                stackId="sla"
                fill="#fca5a5"
                radius={[0, 6, 6, 0]}
                animationDuration={900}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Data Quality Score Trends"
          subtitle="Weekly data quality by master data domain"
          sample={sampleFields.includes("dataQualityTrends")}
        >
          <ResponsiveContainer width="100%" height={300}>
            <LineChart
              data={data.dataQualityTrends}
              margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e2e8f0"
              />
              <XAxis
                dataKey="week"
                tick={{ fontSize: 12, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                domain={[70, 100]}
                tickFormatter={(v) => `${v}%`}
                tick={{ fontSize: 12, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                {...tooltipStyle}
                formatter={(value, name) => [`${value}%`, name]}
              />
              <Legend wrapperStyle={{ fontSize: "0.8rem" }} />
              <Line
                type="monotone"
                dataKey="bom"
                name="BOM"
                stroke="#1e3a8a"
                strokeWidth={2.5}
                dot={false}
                animationDuration={900}
              />
              <Line
                type="monotone"
                dataKey="material"
                name="Material"
                stroke="#3b82f6"
                strokeWidth={2.5}
                dot={false}
                animationDuration={900}
              />
              <Line
                type="monotone"
                dataKey="vendor"
                name="Vendor"
                stroke="#f59e0b"
                strokeWidth={2}
                strokeDasharray="4 4"
                dot={false}
                animationDuration={900}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Row 3: CR Throughput + Top Modified Records */}
      <div className="grid grid-cols-1 xl:grid-cols-[3fr_2fr] gap-6">
        <ChartCard
          title="Change Request Throughput"
          subtitle="CRs submitted, approved, and rejected per week"
        >
          <ResponsiveContainer width="100%" height={280}>
            <BarChart
              data={data.crThroughput}
              margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
              barGap={4}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e2e8f0"
              />
              <XAxis
                dataKey="period"
                tick={{ fontSize: 12, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: "#64748b" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip {...tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: "0.8rem" }} />
              <Bar
                dataKey="submitted"
                name="Submitted"
                fill="#94a3b8"
                radius={[6, 6, 0, 0]}
                animationDuration={900}
              />
              <Bar
                dataKey="approved"
                name="Approved"
                fill="#10b981"
                radius={[6, 6, 0, 0]}
                animationDuration={900}
              />
              <Bar
                dataKey="rejected"
                name="Rejected"
                fill="#ef4444"
                radius={[6, 6, 0, 0]}
                animationDuration={900}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="flex items-center justify-between px-6 py-5 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <ClipboardList size={18} className="text-slate-500" />
              <h3 className="text-base font-semibold text-slate-900">
                Top Modified Records
              </h3>
            </div>
          </div>
          {data.topModifiedRecords?.length ? (
            <div className="divide-y divide-slate-100">
              {data.topModifiedRecords.map((record, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between px-6 py-3.5"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900">
                      {record.id}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {record.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${DOMAIN_BADGE[record.domain] || "bg-slate-100 text-slate-700"}`}
                    >
                      {record.domain}
                    </span>
                    <span className="text-sm font-semibold text-slate-700 w-14 text-right">
                      {record.changeCount} ch.
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <AlertCircle size={40} className="mx-auto mb-3 text-slate-300" />
              <p className="text-slate-500 text-sm">
                No change activity recorded yet.
              </p>
            </div>
          )}
          <Link
            to="/bom/change-requests"
            className="flex items-center justify-center gap-2 px-6 py-3 text-sky-600 font-semibold text-sm hover:bg-slate-50 border-t border-slate-100"
          >
            View All Change Requests
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}
