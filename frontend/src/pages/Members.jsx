import { useEffect, useState } from "react";
import { societyApi } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { EmptyState } from "../components/Badges.jsx";
import Modal from "../components/Modal.jsx";
import { pushToast } from "../components/Toast.jsx";
import { Users, UserPlus, Trash2, Mail, Home, Phone, ShieldCheck, Calendar } from "lucide-react";
import { formatDate } from "../utils/format.js";

const emptyMember = {
  name: "",
  email: "",
  password: "",
  flatNo: "",
  phone: "",
};

export default function Members() {
  const { user } = useAuth();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState(emptyMember);
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    setLoading(true);
    societyApi
      .listMembers()
      .then((r) => setMembers(Array.isArray(r.data) ? r.data : []))
      .catch((err) => pushToast("error", err.response?.data?.message || "Failed to load members"))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await societyApi.addMember(form);
      pushToast("success", `${form.name} added to ${user?.societyName || "your society"}`);
      setAddOpen(false);
      setForm(emptyMember);
      load();
    } catch (err) {
      pushToast("error", err.response?.data?.message || "Failed to add member");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (m) => {
    if (!confirm(`Remove ${m.name} (${m.email}) from your society?`)) return;
    try {
      await societyApi.removeMember(m.id);
      pushToast("success", `${m.name} removed`);
      load();
    } catch (err) {
      pushToast("error", err.response?.data?.message || "Failed to remove member");
    }
  };

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Members</h1>
          <p className="mt-1 text-sm text-slate-600">
            People in {user?.societyName || "your society"} · {members.length} total
          </p>
        </div>
        <button onClick={() => setAddOpen(true)} className="btn-primary">
          <UserPlus className="h-4 w-4" /> Add member
        </button>
      </div>

      {loading ? (
        <div className="flex h-48 items-center justify-center">
          <div className="h-7 w-7 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600" />
        </div>
      ) : members.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No members yet"
          subtitle="Add your society's members so they can log complaints, pay bills and see notices."
          action={
            <button onClick={() => setAddOpen(true)} className="btn-primary">
              <UserPlus className="h-4 w-4" /> Add first member
            </button>
          }
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3 font-medium">Member</th>
                  <th className="px-5 py-3 font-medium">Flat</th>
                  <th className="px-5 py-3 font-medium">Phone</th>
                  <th className="px-5 py-3 font-medium">Role</th>
                  <th className="px-5 py-3 font-medium">Joined</th>
                  <th className="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {members.map((m) => (
                  <tr key={m.id} className="transition hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
                          {m.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-semibold text-slate-900">{m.name}</div>
                          <div className="flex items-center gap-1 text-xs text-slate-500">
                            <Mail className="h-3 w-3" /> {m.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1 text-slate-700">
                        <Home className="h-3.5 w-3.5 text-slate-400" /> {m.flatNo || "—"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">
                      {m.phone ? (
                        <span className="inline-flex items-center gap-1">
                          <Phone className="h-3.5 w-3.5 text-slate-400" /> {m.phone}
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      {m.role === "SOCIETY_ADMIN" ? (
                        <span className="badge border border-brand-200 bg-brand-50 text-brand-700">
                          <ShieldCheck className="h-3 w-3" /> Admin
                        </span>
                      ) : (
                        <span className="badge bg-slate-100 text-slate-600">Member</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" /> {formatDate(m.createdAt)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {m.role !== "SOCIETY_ADMIN" && (
                        <button
                          onClick={() => handleDelete(m)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs text-rose-600 transition hover:text-rose-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Remove
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add member modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add a member" size="md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">
            The member can sign in with this email and password. Share the credentials with them — they can't be
            viewed again later.
          </p>
          <div>
            <label className="label">Full name</label>
            <input required minLength={2} value={form.name} onChange={set("name")} className="input" placeholder="Priya Sharma" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Email</label>
              <input type="email" required value={form.email} onChange={set("email")} className="input" placeholder="priya@example.com" />
            </div>
            <div>
              <label className="label">Flat number</label>
              <input required value={form.flatNo} onChange={set("flatNo")} className="input" placeholder="A-102" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Password</label>
              <input type="text" required minLength={6} value={form.password} onChange={set("password")} className="input" placeholder="Min 6 characters" />
            </div>
            <div>
              <label className="label">Phone</label>
              <input value={form.phone} onChange={set("phone")} className="input" placeholder="9876543210" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setAddOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? "Adding..." : "Add member"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
