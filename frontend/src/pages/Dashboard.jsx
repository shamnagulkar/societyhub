import { useEffect, useState } from "react";
import { dashboardApi } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import {
  AlertCircle,
  Megaphone,
  Receipt,
  Users,
  TrendingUp,
  Clock,
  CheckCircle2,
  IndianRupee,
  Building2,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { Link } from "react-router-dom";

const COLORS = ["#2549db", "#f59e0b", "#10b981", "#ef4444", "#8b5cf6", "#ec4899"];

export default function Dashboard() {
  const { user, isAdmin } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi
      .stats()
      .then((r) => setStats(r.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600" />
      </div>
    );
  }

  const statCards = isAdmin()
    ? [
        { label: "Open Complaints", value: stats.pendingComplaints, total: stats.totalComplaints, icon: AlertCircle, color: "rose", to: "/app/complaints" },
        { label: "Pending Bills", value: stats.pendingBills, total: stats.totalBills, icon: Receipt, color: "amber", to: "/app/bills" },
        { label: "Active Notices", value: stats.totalNotices, icon: Megaphone, color: "brand", to: "/app/notices" },
        { label: "Members", value: stats.totalResidents, icon: Users, color: "emerald", to: "/app/members" },
      ]
    : [
        { label: "My Complaints", value: stats.totalComplaints, sub: `${stats.pendingComplaints} pending`, icon: AlertCircle, color: "rose", to: "/app/complaints" },
        { label: "Pending Bills", value: stats.pendingBills, sub: `${stats.paidBills} paid`, icon: Receipt, color: "amber", to: "/app/bills" },
        { label: "Active Notices", value: stats.totalNotices, icon: Megaphone, color: "brand", to: "/app/notices" },
        { label: "My Flat", value: user?.flatNo || "—", sub: "Member", icon: Building2, color: "emerald", to: "/app/profile" },
      ];

  const colorMap = {
    rose: "bg-rose-50 text-rose-700",
    amber: "bg-amber-50 text-amber-700",
    brand: "bg-brand-50 text-brand-700",
    emerald: "bg-emerald-50 text-emerald-700",
  };

  // Chart data
  const statusData = Object.entries(stats.complaintsByStatus || {}).map(([name, value]) => ({ name, value }));
  const categoryData = Object.entries(stats.complaintsByCategory || {}).map(([name, value]) => ({ name, value }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Welcome back, {user?.name?.split(" ")[0]} 👋
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {isAdmin()
              ? `Here's what's happening across ${user?.societyName || "your society"} today.`
              : `Flat ${user?.flatNo || "—"} · ${user?.societyName || "Society"}`}
          </p>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => (
          <Link key={card.label} to={card.to} className="card p-5 transition hover:shadow-soft">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  {card.label}
                </div>
                <div className="mt-2 text-3xl font-bold text-slate-900">{card.value}</div>
                {card.total !== undefined && (
                  <div className="mt-1 text-xs text-slate-500">of {card.total} total</div>
                )}
                {card.sub && <div className="mt-1 text-xs text-slate-500">{card.sub}</div>}
              </div>
              <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${colorMap[card.color]}`}>
                <card.icon className="h-5 w-5" />
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Status pie */}
        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Complaints by Status</h2>
              <p className="text-xs text-slate-500">Distribution across all complaints</p>
            </div>
            <TrendingUp className="h-5 w-5 text-slate-400" />
          </div>
          {statusData.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-sm text-slate-400">
              No data yet
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} innerRadius={50}>
                  {statusData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          )}
          <div className="mt-2 flex flex-wrap gap-2">
            {statusData.map((s, i) => (
              <div key={s.name} className="flex items-center gap-1.5 text-xs">
                <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                <span className="text-slate-600">{s.name.replace("_", " ").toLowerCase()}</span>
                <span className="font-semibold text-slate-900">{s.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Category bar */}
        <div className="card p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Complaints by Category</h2>
              <p className="text-xs text-slate-500">Where most issues are reported</p>
            </div>
            <AlertCircle className="h-5 w-5 text-slate-400" />
          </div>
          {categoryData.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-sm text-slate-400">
              No data yet
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={categoryData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="#94a3b8" />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} stroke="#94a3b8" />
                <Tooltip />
                <Bar dataKey="value" fill="#2549db" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Quick actions */}
      <div className="card p-6">
        <h2 className="text-base font-semibold text-slate-900">Quick Actions</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Link to="/app/complaints" className="btn-secondary justify-start">
            <AlertCircle className="h-4 w-4" /> File a complaint
          </Link>
          {isAdmin() ? (
            <>
              <Link to="/app/notices" className="btn-secondary justify-start">
                <Megaphone className="h-4 w-4" /> Post a notice
              </Link>
              <Link to="/app/bills" className="btn-secondary justify-start">
                <Receipt className="h-4 w-4" /> Generate bill
              </Link>
              <Link to="/app/members" className="btn-secondary justify-start">
                <Users className="h-4 w-4" /> Add member
              </Link>
            </>
          ) : (
            <>
              <Link to="/app/notices" className="btn-secondary justify-start">
                <Megaphone className="h-4 w-4" /> View notices
              </Link>
              <Link to="/app/bills" className="btn-secondary justify-start">
                <IndianRupee className="h-4 w-4" /> Pay bills
              </Link>
              <Link to="/app/visitors" className="btn-secondary justify-start">
                <Users className="h-4 w-4" /> Visitor log
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
