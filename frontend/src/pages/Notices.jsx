import { useEffect, useState } from "react";
import { noticeApi } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { CategoryBadge, EmptyState } from "../components/Badges.jsx";
import Modal from "../components/Modal.jsx";
import { pushToast } from "../components/Toast.jsx";
import { Megaphone, Plus, Pin, Trash2, Edit2, Calendar } from "lucide-react";
import { formatDate, timeAgo } from "../utils/format.js";

const CATEGORIES = ["GENERAL", "MEETING", "MAINTENANCE", "URGENT", "FESTIVAL"];

const empty = { title: "", content: "", category: "GENERAL", pinned: false, expiryDate: "" };

export default function Notices() {
  const { isAdmin } = useAuth();
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(empty);
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    setLoading(true);
    noticeApi
      .list(0, 50)
      .then((r) => {
        const data = r.data.content || r.data;
        setNotices(Array.isArray(data) ? data : []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openCreate = () => {
    setForm(empty);
    setEditId(null);
    setCreateOpen(true);
  };

  const openEdit = (n) => {
    setForm({
      title: n.title,
      content: n.content,
      category: n.category,
      pinned: n.pinned,
      expiryDate: n.expiryDate || "",
    });
    setEditId(n.id);
    setCreateOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const payload = { ...form };
    if (!payload.expiryDate) delete payload.expiryDate;
    try {
      if (editId) {
        await noticeApi.update(editId, payload);
        pushToast("success", "Notice updated");
      } else {
        await noticeApi.create(payload);
        pushToast("success", "Notice posted");
      }
      setCreateOpen(false);
      setForm(empty);
      setEditId(null);
      load();
    } catch (err) {
      pushToast("error", err.response?.data?.message || "Failed to save notice");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this notice?")) return;
    try {
      await noticeApi.delete(id);
      pushToast("success", "Notice deleted");
      load();
    } catch (err) {
      pushToast("error", err.response?.data?.message || "Delete failed");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Notice Board</h1>
          <p className="mt-1 text-sm text-slate-600">
            {isAdmin() ? "Post notices for your members to see." : "Stay updated with society announcements."}
          </p>
        </div>
        {isAdmin() && (
          <button onClick={openCreate} className="btn-primary">
            <Plus className="h-4 w-4" /> Post notice
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex h-48 items-center justify-center">
          <div className="h-7 w-7 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600" />
        </div>
      ) : notices.length === 0 ? (
        <EmptyState
          icon={Megaphone}
          title="No notices yet"
          subtitle={isAdmin() ? "Post your first notice to keep members informed." : "Check back later for society announcements."}
          action={
            isAdmin() && (
              <button onClick={openCreate} className="btn-primary">
                <Plus className="h-4 w-4" /> Post first notice
              </button>
            )
          }
        />
      ) : (
        <div className="space-y-3">
          {notices.map((n) => (
            <div key={n.id} className={`card p-5 ${n.pinned ? "border-l-4 border-l-brand-500" : ""}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    {n.pinned && (
                      <span className="badge bg-brand-50 text-brand-700">
                        <Pin className="h-3 w-3" /> Pinned
                      </span>
                    )}
                    <h3 className="text-base font-semibold text-slate-900">{n.title}</h3>
                    <CategoryBadge category={n.category} />
                  </div>
                  <p className="whitespace-pre-wrap text-sm text-slate-700">{n.content}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span>By {n.postedByName}</span>
                    <span>·</span>
                    <span>{timeAgo(n.createdAt)}</span>
                    {n.expiryDate && (
                      <>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3 w-3" /> Expires {formatDate(n.expiryDate)}
                        </span>
                      </>
                    )}
                  </div>
                </div>
                {isAdmin() && (
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => openEdit(n)}
                      className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-brand-600"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(n.id)}
                      className="rounded-md p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit modal */}
      <Modal
        open={createOpen}
        onClose={() => {
          setCreateOpen(false);
          setEditId(null);
        }}
        title={editId ? "Edit notice" : "Post a new notice"}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Title</label>
            <input
              required
              minLength={5}
              maxLength={200}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="input"
              placeholder="Diwali celebration on Nov 12"
            />
          </div>
          <div>
            <label className="label">Content</label>
            <textarea
              required
              rows={5}
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              className="input"
              placeholder="Write the notice content..."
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
              <label className="label">Expiry date (optional)</label>
              <input
                type="date"
                value={form.expiryDate}
                onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                className="input"
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={form.pinned}
              onChange={(e) => setForm({ ...form, pinned: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
            Pin this notice (shows at top)
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                setCreateOpen(false);
                setEditId(null);
              }}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? "Saving..." : editId ? "Update notice" : "Post notice"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
