import { useEffect, useState } from "react";
import { visitorApi } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { StatusBadge, CategoryBadge, EmptyState } from "../components/Badges.jsx";
import Modal from "../components/Modal.jsx";
import { pushToast } from "../components/Toast.jsx";
import { Users, Plus, UserCheck, LogIn, LogOut, X, Clock, Car } from "lucide-react";
import { formatDateTime, timeAgo } from "../utils/format.js";

const PURPOSES = ["DELIVERY", "GUEST", "SERVICE_PROVIDER", "OTHER"];

const empty = { name: "", phone: "", visitingFlat: "", purpose: "GUEST", vehicleNumber: "" };

export default function Visitors() {
  const { isAdmin, user } = useAuth();
  const [visitors, setVisitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    setLoading(true);
    const mine = !isAdmin() || filter === "mine";
    visitorApi
      .list(mine, 0, 50)
      .then((r) => {
        const data = r.data.content || r.data;
        setVisitors(Array.isArray(data) ? data : []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(load, [filter]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await visitorApi.create(form);
      pushToast("success", "Visitor logged");
      setCreateOpen(false);
      setForm(empty);
      load();
    } catch (err) {
      pushToast("error", err.response?.data?.message || "Failed to log visitor");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAction = async (id, action) => {
    try {
      if (action === "approve") await visitorApi.approve(id);
      else if (action === "checkIn") await visitorApi.checkIn(id);
      else if (action === "checkOut") await visitorApi.checkOut(id);
      else if (action === "reject") await visitorApi.reject(id);
      pushToast("success", `Visitor ${action.replace(/([A-Z])/g, " $1").toLowerCase()}`);
      load();
    } catch (err) {
      pushToast("error", err.response?.data?.message || "Action failed");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Visitor Log</h1>
          <p className="mt-1 text-sm text-slate-600">
            Track every visitor entering the society.
          </p>
        </div>
        <button onClick={() => setCreateOpen(true)} className="btn-primary">
          <Plus className="h-4 w-4" /> Log visitor
        </button>
      </div>

      {isAdmin() && (
        <div className="flex rounded-lg border border-slate-200 bg-white p-0.5">
          {["all", "mine"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition ${
                filter === f ? "bg-brand-600 text-white" : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              {f === "mine" ? "My flat" : "All visitors"}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="flex h-48 items-center justify-center">
          <div className="h-7 w-7 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600" />
        </div>
      ) : visitors.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No visitors logged"
          subtitle="Log a visitor to start tracking entries."
          action={
            <button onClick={() => setCreateOpen(true)} className="btn-primary">
              <Plus className="h-4 w-4" /> Log first visitor
            </button>
          }
        />
      ) : (
        <div className="space-y-3">
          {visitors.map((v) => (
            <div key={v.id} className="card p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex flex-1 items-start gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                    <Users className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-semibold text-slate-900">{v.name}</h3>
                      <StatusBadge status={v.status} />
                      <CategoryBadge category={v.purpose} />
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span>Visiting flat {v.visitingFlat}</span>
                      {v.hostName && (
                        <>
                          <span>·</span>
                          <span>Host: {v.hostName}</span>
                        </>
                      )}
                      {v.phone && (
                        <>
                          <span>·</span>
                          <span>{v.phone}</span>
                        </>
                      )}
                      {v.vehicleNumber && (
                        <>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1">
                            <Car className="h-3 w-3" /> {v.vehicleNumber}
                          </span>
                        </>
                      )}
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" /> Logged {timeAgo(v.createdAt)}
                      </span>
                      {v.checkInTime && (
                        <span className="inline-flex items-center gap-1 text-blue-600">
                          <LogIn className="h-3 w-3" /> In: {formatDateTime(v.checkInTime)}
                        </span>
                      )}
                      {v.checkOutTime && (
                        <span className="inline-flex items-center gap-1 text-slate-600">
                          <LogOut className="h-3 w-3" /> Out: {formatDateTime(v.checkOutTime)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Action buttons (admin only) */}
                <div className="flex flex-wrap justify-end gap-1.5">
                  {isAdmin() && v.status === "PENDING" && (
                    <>
                      <button
                        onClick={() => handleAction(v.id, "approve")}
                        className="btn-secondary text-xs"
                      >
                        <UserCheck className="h-3.5 w-3.5" /> Approve
                      </button>
                      <button
                        onClick={() => handleAction(v.id, "reject")}
                        className="text-rose-600 hover:text-rose-700 text-xs px-3 py-1.5 inline-flex items-center gap-1"
                      >
                        <X className="h-3.5 w-3.5" /> Reject
                      </button>
                    </>
                  )}
                  {isAdmin() && (v.status === "APPROVED" || v.status === "PENDING") && (
                    <button
                      onClick={() => handleAction(v.id, "checkIn")}
                      className="btn-secondary text-xs"
                    >
                      <LogIn className="h-3.5 w-3.5" /> Check-in
                    </button>
                  )}
                  {isAdmin() && v.status === "CHECKED_IN" && (
                    <button
                      onClick={() => handleAction(v.id, "checkOut")}
                      className="btn-secondary text-xs"
                    >
                      <LogOut className="h-3.5 w-3.5" /> Check-out
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Log a new visitor">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Visitor name</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input"
              placeholder="Ramesh Kumar"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Phone</label>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="input"
                placeholder="9876543210"
              />
            </div>
            <div>
              <label className="label">Vehicle number (optional)</label>
              <input
                value={form.vehicleNumber}
                onChange={(e) => setForm({ ...form, vehicleNumber: e.target.value })}
                className="input"
                placeholder="WB 12 AB 1234"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Visiting flat</label>
              <input
                required
                value={form.visitingFlat || user?.flatNo}
                onChange={(e) => setForm({ ...form, visitingFlat: e.target.value })}
                className="input"
                placeholder={user?.flatNo || "A-101"}
              />
            </div>
            <div>
              <label className="label">Purpose</label>
              <select
                value={form.purpose}
                onChange={(e) => setForm({ ...form, purpose: e.target.value })}
                className="input"
              >
                {PURPOSES.map((p) => (
                  <option key={p} value={p}>
                    {p.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setCreateOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? "Logging..." : "Log visitor"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
