import { useEffect, useState } from "react";
import { billApi, societyApi } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { StatusBadge, EmptyState } from "../components/Badges.jsx";
import Modal from "../components/Modal.jsx";
import { pushToast } from "../components/Toast.jsx";
import { Receipt, Plus, IndianRupee, Calendar, Check, Trash2 } from "lucide-react";
import { formatDate, formatDateTime, formatCurrency, monthName } from "../utils/format.js";

const emptyBill = {
  userId: "",
  flatNo: "",
  month: new Date().getMonth() + 1,
  year: new Date().getFullYear(),
  maintenanceCharge: 1500,
  sinkingFund: 200,
  parkingCharge: 300,
  otherCharges: 0,
  dueDate: "",
};

export default function Bills() {
  const { isAdmin } = useAuth();
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState(emptyBill);
  const [submitting, setSubmitting] = useState(false);
  const [payBill, setPayBill] = useState(null);
  const [members, setMembers] = useState([]);

  useEffect(() => {
    // Admin needs the member list for the bill-generation dropdown
    societyApi
      .listMembers()
      .then((r) => setMembers((Array.isArray(r.data) ? r.data : []).filter((m) => m.role === "MEMBER")))
      .catch(() => {});
  }, []);

  const load = () => {
    setLoading(true);
    billApi
      .list(!isAdmin())
      .then((r) => {
        const data = r.data.content || r.data;
        setBills(Array.isArray(data) ? data : []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = { ...form, dueDate: form.dueDate || `${form.year}-${String(form.month).padStart(2, "0")}-15` };
      await billApi.create(payload);
      pushToast("success", "Bill generated successfully");
      setCreateOpen(false);
      setForm(emptyBill);
      load();
    } catch (err) {
      pushToast("error", err.response?.data?.message || "Failed to generate bill");
    } finally {
      setSubmitting(false);
    }
  };

  const handlePay = async () => {
    if (!payBill) return;
    setSubmitting(true);
    try {
      await billApi.pay(payBill.id, "UPI");
      pushToast("success", "Payment successful!");
      setPayBill(null);
      load();
    } catch (err) {
      pushToast("error", err.response?.data?.message || "Payment failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this bill?")) return;
    try {
      await billApi.delete(id);
      pushToast("success", "Bill deleted");
      load();
    } catch (err) {
      pushToast("error", err.response?.data?.message || "Delete failed");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Maintenance Bills</h1>
          <p className="mt-1 text-sm text-slate-600">
            {isAdmin() ? "Generate and track maintenance bills." : "View and pay your maintenance bills."}
          </p>
        </div>
        {isAdmin() && (
          <button onClick={() => setCreateOpen(true)} className="btn-primary">
            <Plus className="h-4 w-4" /> Generate bill
          </button>
        )}
      </div>

      {/* Summary cards */}
      {!loading && bills.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="card p-4">
            <div className="text-xs uppercase tracking-wide text-slate-500">Total bills</div>
            <div className="mt-1 text-2xl font-bold text-slate-900">{bills.length}</div>
          </div>
          <div className="card p-4">
            <div className="text-xs uppercase tracking-wide text-slate-500">Pending</div>
            <div className="mt-1 text-2xl font-bold text-amber-600">
              {bills.filter((b) => b.status === "PENDING").length}
            </div>
          </div>
          <div className="card p-4">
            <div className="text-xs uppercase tracking-wide text-slate-500">Total amount</div>
            <div className="mt-1 text-2xl font-bold text-slate-900">
              {formatCurrency(bills.reduce((s, b) => s + Number(b.amount || 0), 0))}
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex h-48 items-center justify-center">
          <div className="h-7 w-7 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600" />
        </div>
      ) : bills.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="No bills yet"
          subtitle={isAdmin() ? "Generate bills for members to track maintenance payments." : "You have no bills yet."}
          action={
            isAdmin() && (
              <button onClick={() => setCreateOpen(true)} className="btn-primary">
                <Plus className="h-4 w-4" /> Generate first bill
              </button>
            )
          }
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {bills.map((b) => (
            <div key={b.id} className="card p-5">
              <div className="mb-3 flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-semibold text-slate-900">
                      {monthName(b.month)} {b.year}
                    </h3>
                    <StatusBadge status={b.status} />
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    {b.userName} · Flat {b.flatNo}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-slate-900">{formatCurrency(b.amount)}</div>
                  <div className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500">
                    <Calendar className="h-3 w-3" /> Due {formatDate(b.dueDate)}
                  </div>
                </div>
              </div>

              {/* Breakdown */}
              <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs">
                {b.maintenanceCharge > 0 && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Maintenance</span>
                    <span className="font-medium text-slate-700">{formatCurrency(b.maintenanceCharge)}</span>
                  </div>
                )}
                {b.sinkingFund > 0 && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Sinking fund</span>
                    <span className="font-medium text-slate-700">{formatCurrency(b.sinkingFund)}</span>
                  </div>
                )}
                {b.parkingCharge > 0 && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Parking</span>
                    <span className="font-medium text-slate-700">{formatCurrency(b.parkingCharge)}</span>
                  </div>
                )}
                {b.otherCharges > 0 && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">Other</span>
                    <span className="font-medium text-slate-700">{formatCurrency(b.otherCharges)}</span>
                  </div>
                )}
              </div>

              {b.status === "PAID" && b.paidAt && (
                <div className="mt-3 flex items-center gap-2 text-xs text-emerald-700">
                  <Check className="h-4 w-4" /> Paid on {formatDateTime(b.paidAt)} via {b.paymentMethod}
                  <span className="font-mono text-[10px] text-slate-400">TXN: {b.transactionId}</span>
                </div>
              )}

              <div className="mt-4 flex justify-end gap-2">
                {!isAdmin() && b.status === "PENDING" && (
                  <button onClick={() => setPayBill(b)} className="btn-primary text-xs">
                    <IndianRupee className="h-3.5 w-3.5" /> Pay now
                  </button>
                )}
                {isAdmin() && (
                  <button
                    onClick={() => handleDelete(b.id)}
                    className="text-rose-600 hover:text-rose-700 text-xs px-3 py-1.5 inline-flex items-center gap-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Generate maintenance bill" size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="label">Member</label>
              <select
                required
                value={form.userId}
                onChange={(e) => {
                  const m = members.find((x) => String(x.id) === e.target.value);
                  setForm({ ...form, userId: e.target.value, flatNo: m?.flatNo || "" });
                }}
                className="input"
              >
                <option value="">Select a member…</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} — Flat {m.flatNo} {m.email}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Flat number</label>
              <input
                required
                value={form.flatNo}
                onChange={(e) => setForm({ ...form, flatNo: e.target.value })}
                className="input"
                placeholder="A-102"
              />
            </div>
            <div>
              <label className="label">Month</label>
              <select
                value={form.month}
                onChange={(e) => setForm({ ...form, month: Number(e.target.value) })}
                className="input"
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                  <option key={m} value={m}>
                    {monthName(m)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Year</label>
              <input
                type="number"
                value={form.year}
                onChange={(e) => setForm({ ...form, year: Number(e.target.value) })}
                className="input"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Maintenance charge (₹)</label>
              <input
                type="number"
                value={form.maintenanceCharge}
                onChange={(e) => setForm({ ...form, maintenanceCharge: Number(e.target.value) })}
                className="input"
              />
            </div>
            <div>
              <label className="label">Sinking fund (₹)</label>
              <input
                type="number"
                value={form.sinkingFund}
                onChange={(e) => setForm({ ...form, sinkingFund: Number(e.target.value) })}
                className="input"
              />
            </div>
            <div>
              <label className="label">Parking charge (₹)</label>
              <input
                type="number"
                value={form.parkingCharge}
                onChange={(e) => setForm({ ...form, parkingCharge: Number(e.target.value) })}
                className="input"
              />
            </div>
            <div>
              <label className="label">Other charges (₹)</label>
              <input
                type="number"
                value={form.otherCharges}
                onChange={(e) => setForm({ ...form, otherCharges: Number(e.target.value) })}
                className="input"
              />
            </div>
          </div>

          <div>
            <label className="label">Due date</label>
            <input
              type="date"
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              className="input"
            />
          </div>

          {/* Live total */}
          <div className="rounded-lg bg-brand-50 px-4 py-3">
            <div className="text-xs font-medium uppercase tracking-wide text-brand-700">Total amount</div>
            <div className="text-2xl font-bold text-brand-700">
              {formatCurrency(
                Number(form.maintenanceCharge || 0) +
                  Number(form.sinkingFund || 0) +
                  Number(form.parkingCharge || 0) +
                  Number(form.otherCharges || 0)
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setCreateOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? "Generating..." : "Generate bill"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Pay modal */}
      <Modal open={!!payBill} onClose={() => setPayBill(null)} title="Pay maintenance bill">
        {payBill && (
          <div className="space-y-4">
            <div className="rounded-lg bg-slate-50 px-4 py-3">
              <div className="text-xs text-slate-500">Bill for</div>
              <div className="font-semibold text-slate-900">
                {monthName(payBill.month)} {payBill.year} · Flat {payBill.flatNo}
              </div>
              <div className="mt-2 flex justify-between border-t border-slate-200 pt-2">
                <span className="text-sm text-slate-600">Amount to pay</span>
                <span className="text-xl font-bold text-slate-900">{formatCurrency(payBill.amount)}</span>
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 p-4">
              <div className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-500">
                Pay via UPI (demo)
              </div>
              <div className="flex items-center gap-3 rounded-lg bg-slate-50 px-3 py-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-600 text-white">
                  <IndianRupee className="h-5 w-5" />
                </div>
                <div className="flex-1 text-sm">
                  <div className="font-semibold text-slate-900">UPI Payment</div>
                  <div className="text-xs text-slate-500">societyhub@upi</div>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => setPayBill(null)} className="btn-secondary">
                Cancel
              </button>
              <button onClick={handlePay} disabled={submitting} className="btn-primary">
                {submitting ? "Processing..." : `Pay ${formatCurrency(payBill.amount)}`}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
