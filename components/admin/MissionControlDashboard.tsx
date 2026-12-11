"use client";

import dynamic from "next/dynamic";
import {
  AlertTriangle,
  ArrowUpRight,
  BellRing,
  CheckCircle2,
  CircleDashed,
  Gauge,
  Sparkles,
  TrendingUp,
  Zap,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";

const Area = dynamic<any>(
  () => import("recharts").then((mod: any) => mod.Area),
  { ssr: false },
);
const AreaChart = dynamic<any>(
  () => import("recharts").then((mod: any) => mod.AreaChart),
  { ssr: false },
);
const CartesianGrid = dynamic<any>(
  () => import("recharts").then((mod: any) => mod.CartesianGrid),
  { ssr: false },
);
const Cell = dynamic<any>(
  () => import("recharts").then((mod: any) => mod.Cell),
  { ssr: false },
);
const Pie = dynamic<any>(() => import("recharts").then((mod: any) => mod.Pie), {
  ssr: false,
});
const PieChart = dynamic<any>(
  () => import("recharts").then((mod: any) => mod.PieChart),
  { ssr: false },
);
const ResponsiveContainer = dynamic<any>(
  () => import("recharts").then((mod: any) => mod.ResponsiveContainer),
  { ssr: false },
);
const Tooltip = dynamic<any>(
  () => import("recharts").then((mod: any) => mod.Tooltip),
  { ssr: false },
);
const XAxis = dynamic<any>(
  () => import("recharts").then((mod: any) => mod.XAxis),
  { ssr: false },
);
const YAxis = dynamic<any>(
  () => import("recharts").then((mod: any) => mod.YAxis),
  { ssr: false },
);

const kpis = [
  { label: "AI Ops Efficiency", value: "98.2%", change: "+4.1%", icon: Gauge },
  {
    label: "Total Sales",
    value: "₹24,85,600",
    change: "+12.8%",
    icon: TrendingUp,
  },
  {
    label: "Marketplace Listings",
    value: "310 active",
    change: "+8.6%",
    icon: Sparkles,
  },
  { label: "User Base", value: "2,420 active", change: "+15.4%", icon: Zap },
  {
    label: "Global Revenue",
    value: "₹12,85,800",
    change: "+9.2%",
    icon: ArrowUpRight,
  },
];

const demandData = [
  { name: "W1", predicted: 72, actual: 64 },
  { name: "W2", predicted: 78, actual: 74 },
  { name: "W3", predicted: 84, actual: 80 },
  { name: "W4", predicted: 90, actual: 86 },
  { name: "W5", predicted: 96, actual: 92 },
  { name: "W6", predicted: 103, actual: 98 },
  { name: "W7", predicted: 110, actual: 102 },
  { name: "W8", predicted: 118, actual: 108 },
];

const availabilityData = [
  { name: "Available", value: 12, color: "#14b8a6" },
  { name: "On Job", value: 4, color: "#22d3ee" },
  { name: "Off Duty", value: 2, color: "#334155" },
];

const bookings = [
  {
    id: "#C-3042",
    customer: "Ananya Sharma",
    service: "AC Service",
    date: "02 Jun 2026",
    status: "Confirmed",
  },
  {
    id: "#C-3048",
    customer: "Rahul Menon",
    service: "Installation",
    date: "03 Jun 2026",
    status: "In Progress",
  },
  {
    id: "#C-3055",
    customer: "Nisha Patel",
    service: "AC Repair",
    date: "05 Jun 2026",
    status: "Scheduled",
  },
  {
    id: "#C-3058",
    customer: "Karthik Iyer",
    service: "General Service",
    date: "06 Jun 2026",
    status: "Completed",
  },
];

const alerts = [
  {
    label: "Anomaly detected in Chennai cluster",
    time: "12 mins ago",
    tone: "critical",
  },
  {
    label: "Low stock of AC filters in Tambaram hub",
    time: "48 mins ago",
    tone: "warning",
  },
  {
    label: "New registrations up 42% this week",
    time: "1 hour ago",
    tone: "success",
  },
  {
    label: "Service jobs completed 18% above forecast",
    time: "2 hours ago",
    tone: "info",
  },
];

const statusChip = {
  Confirmed: "status-chip status-confirmed",
  "In Progress": "status-chip status-progress",
  Scheduled: "status-chip status-scheduled",
  Completed: "status-chip status-completed",
};

export function MissionControlDashboard() {
  return (
    <AdminShell>
      <div className="admin-dashboard">
        <section className="admin-hero-panel">
          <div>
            <div className="eyebrow eyebrow-inline">
              <Sparkles size={15} />
              System status: Optimized by Eco-Intelligence
            </div>
            <h1>Welcome back.</h1>
            <p>
              Demand is steady, technician utilization is healthy, and your
              circular inventory is outperforming target.
            </p>
            <div className="admin-status-row">
              <span className="status-pill success">
                Carbon reduction +18.4%
              </span>
              <span className="status-pill info">Status AI: stable</span>
              <span className="status-pill accent">CoolBrain AI: active</span>
            </div>
          </div>

          <div className="admin-hero-visual">
            <div className="city-layers">
              <span className="city-badge">Circular. Cooler. Cleaner.</span>
            </div>
          </div>
        </section>

        <section
          className="admin-kpi-grid"
          aria-label="Key performance indicators"
        >
          {kpis.map(({ label, value, change, icon: Icon }) => (
            <article key={label} className="admin-kpi-card">
              <div className="admin-kpi-head">
                <div className="admin-kpi-icon">
                  <Icon size={17} />
                </div>
                <span className="trend-badge">{change}</span>
              </div>
              <p>{label}</p>
              <strong>{value}</strong>
              <div className="sparkline" aria-hidden="true">
                <span />
                <span />
                <span />
                <span />
                <span />
                <span />
                <span />
                <span />
              </div>
            </article>
          ))}
        </section>

        <section className="dashboard-grid dashboard-grid-large">
          <article className="admin-panel chart-panel">
            <div className="panel-header">
              <div>
                <div className="eyebrow">Forecast</div>
                <h2>AI predicted vs actual capacity & demand</h2>
              </div>
              <div className="panel-filters">
                <button type="button" className="filter-chip active">
                  Last 30 Days
                </button>
                <button type="button" className="filter-chip">
                  60 Days
                </button>
                <button type="button" className="filter-chip">
                  90 Days
                </button>
              </div>
            </div>

            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart
                  data={demandData}
                  margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="predicted" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.6} />
                      <stop
                        offset="100%"
                        stopColor="#22d3ee"
                        stopOpacity={0.05}
                      />
                    </linearGradient>
                    <linearGradient id="actual" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#14b8a6" stopOpacity={0.7} />
                      <stop
                        offset="100%"
                        stopColor="#14b8a6"
                        stopOpacity={0.08}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    vertical={false}
                    stroke="rgba(148,163,184,0.15)"
                  />
                  <XAxis
                    dataKey="name"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "#9aa8b8", fontSize: 11 }}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "#9aa8b8", fontSize: 11 }}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "#0b1116",
                      border: "1px solid rgba(148,163,184,0.2)",
                      borderRadius: "14px",
                      color: "#e5eef7",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="predicted"
                    stroke="#22d3ee"
                    strokeWidth={2}
                    fill="url(#predicted)"
                  />
                  <Area
                    type="monotone"
                    dataKey="actual"
                    stroke="#14b8a6"
                    strokeWidth={2.5}
                    fill="url(#actual)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="chart-toggle-row">
              <button type="button" className="toggle-button active">
                <span className="dot cyan" /> Technician performance heatmap
                grid
              </button>
            </div>
          </article>

          <article className="admin-panel availability-panel">
            <div className="panel-header compact">
              <div>
                <div className="eyebrow">Availability</div>
                <h2>Tech capacity</h2>
              </div>
              <button type="button" className="panel-link">
                View all
              </button>
            </div>

            <div className="availability-wrap">
              <div className="donut-holder">
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie
                      data={availabilityData}
                      dataKey="value"
                      innerRadius={54}
                      outerRadius={74}
                      paddingAngle={3}
                      startAngle={90}
                      endAngle={-270}
                    >
                      {availabilityData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="donut-center">
                  <strong>12/18</strong>
                  <span>Available</span>
                </div>
              </div>

              <ul className="legend-list">
                {availabilityData.map((item) => (
                  <li key={item.name}>
                    <span
                      className="legend-dot"
                      style={{ background: item.color }}
                    />
                    {item.name}
                    <strong>{item.value}</strong>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        </section>

        <section className="dashboard-grid grid-two">
          <article className="admin-panel table-panel">
            <div className="panel-header compact">
              <div>
                <div className="eyebrow">Bookings</div>
                <h2>Recent bookings</h2>
              </div>
              <div className="panel-actions">
                <select aria-label="Filter recent bookings" defaultValue="all">
                  <option value="all">All bookings</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="in-progress">In progress</option>
                </select>
                <button type="button" className="panel-link">
                  View all
                </button>
              </div>
            </div>

            <div className="table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Customer</th>
                    <th>Service Type</th>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((booking) => (
                    <tr key={booking.id}>
                      <td>{booking.id}</td>
                      <td>{booking.customer}</td>
                      <td>{booking.service}</td>
                      <td>{booking.date}</td>
                      <td>
                        <span
                          className={
                            statusChip[
                              booking.status as keyof typeof statusChip
                            ]
                          }
                        >
                          {booking.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          <article className="admin-panel alerts-panel">
            <div className="panel-header compact">
              <div>
                <div className="eyebrow">Notifications</div>
                <h2>Alerts & updates</h2>
              </div>
              <button type="button" className="panel-link">
                Mark all read
              </button>
            </div>

            <ul className="alert-list">
              {alerts.map((alert) => (
                <li key={alert.label} className={`alert-item ${alert.tone}`}>
                  <div className="alert-icon">
                    {alert.tone === "critical" && <AlertTriangle size={15} />}
                    {alert.tone === "warning" && <BellRing size={15} />}
                    {alert.tone === "success" && <CheckCircle2 size={15} />}
                    {alert.tone === "info" && <CircleDashed size={15} />}
                  </div>
                  <div>
                    <strong>{alert.label}</strong>
                    <small>{alert.time}</small>
                  </div>
                </li>
              ))}
            </ul>
          </article>
        </section>
      </div>
    </AdminShell>
  );
}
