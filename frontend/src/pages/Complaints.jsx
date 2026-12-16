import { useEffect, useState } from "react";
import { complaintApi } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { StatusBadge, PriorityBadge, CategoryBadge, EmptyState } from "../components/Badges.jsx";
import Modal from "../components/Modal.jsx";
import { pushToast } from "../components/Toast.jsx";
import { AlertCircle, Plus, Trash2, MessageSquare, X } from "lucide-react";
import { formatDateTime, timeAgo } from "../utils/format.js";

const CATEGORIES = ["PLUMBING", "ELECTRICAL", "CLEANING", "SECURITY", "OTHER"];
const PRIORITIES = ["LOW", "MEDIUM", "HIGH"];
const STATUSES = ["PENDING", "IN_PROGRESS", "RESOLVED", "CANCELLED"];

export default function Complaints() {
  const { isAdmin, user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all"); // all | mine
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [createOpen, setCreateOpen] = useState(false);
  const [actionComplaint, setActionComplaint] = useState(null); // complaint being acted on (status update)
  const [form, setForm] = useState({ title: "", description: "", category: "PLUMBING", priority: "MEDIUM" });
  const [statusForm, setStatusForm] = useState({ status: "IN_PROGRESS", response: "" });
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    setLoading(true);
    const mine = !isAdmin() || filter === "mine";
    complaintApi
      .list(mine)
      .then((r) => {
        // API returns Page; pull content
        const data = r.data.content || r.data;
        setComplaints(Array.isArray(data) ? data : []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(load, [filter]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await complaintApi.create(form);
      pushToast("success", "Complaint filed successfully");
      setCreateOpen(false);
      setForm({ title: "", description: "", category: "PLUMBING", priority: "MEDIUM" });
      load();
    } catch (err) {
      pushToast("error", err.response?.data?.message || "Failed to file complaint");
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    if (!actionComplaint) return;
    setSubmitting(true);
    try {
      await complaintApi.updateStatus(actionComplaint.id, statusForm);
      pushToast("success", "Complaint status updated");
      setActionComplaint(null);
      setStatusForm({ status: "IN_PROGRESS", response: "" });
      load();
    } catch (err) {
      pushToast("error", err.response?.data?.message || "Update failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this complaint? This cannot be undone.")) return;
    try {
      await complaintApi.delete(id);
      pushToast("success", "Complaint deleted");
      load();
    } catch (err) {
      pushToast("error", err.response?.data?.message || "Delete failed");
    }
  };

  const filtered = complaints.filter((c) => statusFilter === "ALL" || c.status === statusFilter);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Complaints</h1>
          <p className="mt-1 text-sm text-slate-600">
            {isAdmin() ? "All society complaints — assign and resolve." : "Track complaints you've filed."}
          </p>
        </div>
        <button onClick={() => setCreateOpen(true)} className="btn-primary">
          <Plus className="h-4 w-4" /> File complaint
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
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
                {f === "mine" ? "Mine" : "All"}
              </button>
            ))}
          </div>
        )}
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700"
        >
          <option value="ALL">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.replace(/_/g, " ").toLowerCase()}
            </option>
          ))}
        </select>
        <div className="ml-auto text-xs text-slate-500">{filtered.length} complaints</div>
      </div>

      {/* List */}
      {loading ? (
        <div className="flex h-48 items-center justify-center">
          <div className="h-7 w-7 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600" />
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={AlertCircle}
          title="No complaints yet"
          subtitle="When members file complaints, they'll appear here."
          action={
            <button onClick={() => setCreateOpen(true)} className="btn-primary">
              <Plus className="h-4 w-4" /> File the first complaint
            </button>
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((c) => (
            <div key={c.id} className="card p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-semibold text-slate-900">{c.title}</h3>
                    <StatusBadge status={c.status} />
                    <PriorityBadge priority={c.priority} />
                    <CategoryBadge category={c.category} />
                  </div>
                  <p className="text-sm text-slate-600">{c.description}</p>
                  {c.response && (
                    <div className="mt-3 flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm">
                      <MessageSquare className="mt-0.5 h-4 w-4 flex-shrink-0 text-brand-600" />
                      <div>
                        <div className="text-xs font-medium text-slate-500">Secretary response</div>
                        <div className="text-slate-700">{c.response}</div>
                      </div>
                    </div>
                  )}
                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span>By {c.userName} · {c.flatNo}</span>
                    <span>·</span>
                    <span>Filed {timeAgo(c.createdAt)}</span>
                    {c.resolvedAt && (
                      <>
                        <span>·</span>
                        <span>Resolved {formatDateTime(c.resolvedAt)}</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex flex-col gap-1.5">
                  {isAdmin() && c.status !== "RESOLVED" && c.status !== "CANCELLED" && (
                    <button
                      onClick={() => {
                        setActionComplaint(c);
                        setStatusForm({ status: c.status === "PENDING" ? "IN_PROGRESS" : "RESOLVED", response: c.response || "" });
                      }}
                      className="btn-secondary text-xs"
                    >
                      Update status
                    </button>
                  )}
                  {(isAdmin() || c.userId === user.userId) && (
                    <button onClick={() => handleDelete(c.id)} className="text-rose-600 hover:text-rose-700 text-xs px-3 py-1.5 inline-flex items-center gap-1">
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="File a new complaint">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="label">Title</label>
            <input
              required
              minLength={5}
              maxLength={100}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="input"
              placeholder="Lift not working in B-wing"
            />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea
              required
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input"
              placeholder="Provide details so the secretary can act on it quickly..."
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="input"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c.charAt(0) + c.slice(1).toLowerCase()}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Priority</label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="input"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p.charAt(0) + p.slice(1).toLowerCase()}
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
              {submitting ? "Filing..." : "File complaint"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Status update modal */}
      <Modal open={!!actionComplaint} onClose={() => setActionComplaint(null)} title="Update complaint status">
        {actionComplaint && (
          <form onSubmit={handleStatusUpdate} className="space-y-4">
            <div className="rounded-lg bg-slate-50 px-3 py-2">
              <div className="text-xs text-slate-500">Complaint</div>
              <div className="font-medium text-slate-900">{actionComplaint.title}</div>
            </div>
            <div>
              <label className="label">New status</label>
              <select
                value={statusForm.status}
                onChange={(e) => setStatusForm({ ...statusForm, status: e.target.value })}
                className="input"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Response / note (optional)</label>
              <textarea
                rows={3}
                value={statusForm.response}
                onChange={(e) => setStatusForm({ ...statusForm, response: e.target.value })}
                className="input"
                placeholder="Update for the member..."
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setActionComplaint(null)} className="btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={submitting} className="btn-primary">
                {submitting ? "Updating..." : "Update status"}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
