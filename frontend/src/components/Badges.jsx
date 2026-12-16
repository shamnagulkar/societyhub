// Reusable badge + status pill components

export function StatusBadge({ status }) {
  const map = {
    PENDING: "bg-amber-50 text-amber-700 border-amber-200",
    IN_PROGRESS: "bg-blue-50 text-blue-700 border-blue-200",
    RESOLVED: "bg-emerald-50 text-emerald-700 border-emerald-200",
    CANCELLED: "bg-slate-100 text-slate-600 border-slate-200",
    PAID: "bg-emerald-50 text-emerald-700 border-emerald-200",
    OVERDUE: "bg-rose-50 text-rose-700 border-rose-200",
    APPROVED: "bg-emerald-50 text-emerald-700 border-emerald-200",
    CHECKED_IN: "bg-blue-50 text-blue-700 border-blue-200",
    CHECKED_OUT: "bg-slate-100 text-slate-600 border-slate-200",
    REJECTED: "bg-rose-50 text-rose-700 border-rose-200",
  };
  const label = (status || "").replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
  return (
    <span className={`badge border ${map[status] || "bg-slate-100 text-slate-700 border-slate-200"}`}>
      {label}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const map = {
    LOW: "bg-slate-100 text-slate-700",
    MEDIUM: "bg-amber-50 text-amber-700",
    HIGH: "bg-rose-50 text-rose-700",
  };
  return (
    <span className={`badge ${map[priority] || "bg-slate-100 text-slate-700"}`}>
      {priority?.toLowerCase()}
    </span>
  );
}

export function CategoryBadge({ category }) {
  const map = {
    PLUMBING: "bg-blue-50 text-blue-700",
    ELECTRICAL: "bg-amber-50 text-amber-700",
    CLEANING: "bg-emerald-50 text-emerald-700",
    SECURITY: "bg-rose-50 text-rose-700",
    OTHER: "bg-slate-100 text-slate-700",
    GENERAL: "bg-slate-100 text-slate-700",
    MEETING: "bg-brand-50 text-brand-700",
    MAINTENANCE: "bg-amber-50 text-amber-700",
    URGENT: "bg-rose-50 text-rose-700",
    FESTIVAL: "bg-purple-50 text-purple-700",
    DELIVERY: "bg-blue-50 text-blue-700",
    GUEST: "bg-emerald-50 text-emerald-700",
    SERVICE_PROVIDER: "bg-purple-50 text-purple-700",
  };
  const label = (category || "").replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
  return (
    <span className={`badge ${map[category] || "bg-slate-100 text-slate-700"}`}>
      {label}
    </span>
  );
}

export function EmptyState({ icon: Icon, title, subtitle, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
      {Icon && <Icon className="mb-3 h-10 w-10 text-slate-400" />}
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
