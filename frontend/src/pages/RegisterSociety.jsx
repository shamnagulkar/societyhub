import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import {
  Building2,
  Mail,
  Lock,
  User,
  Home,
  Phone,
  AlertCircle,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { pushToast } from "../components/Toast.jsx";

export default function RegisterSociety() {
  const { registerSociety } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    societyName: "",
    address: "",
    city: "",
    state: "",
    totalFlats: "",
    contactPhone: "",
    adminName: "",
    adminEmail: "",
    adminPassword: "",
    adminFlatNo: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const payload = {
        ...form,
        totalFlats: form.totalFlats ? Number(form.totalFlats) : null,
      };
      const user = await registerSociety(payload);
      pushToast("success", `Society created! Welcome, ${user.name.split(" ")[0]}.`);
      navigate("/app");
    } catch (err) {
      let msg;
      if (err.response && err.response.status === 400) {
        msg = err.response?.data?.message || "Could not create the society. Check your details.";
      } else if (err.code === "ERR_NETWORK" || !err.response) {
        msg =
          "Cannot reach the server. Make sure your backend is running on http://localhost:8080 (open that URL in a new tab to check).";
      } else {
        msg = err.response?.data?.message || "Registration failed. Please try again.";
      }
      setError(msg);
      pushToast("error", msg);
    } finally {
      setLoading(false);
    }
  };

  const inputField = (label, key, opts = {}) => (
    <div>
      <label className="label">{label}</label>
      <input
        required={opts.required !== false}
        type={opts.type || "text"}
        min={opts.min}
        minLength={opts.minLength}
        value={form[key]}
        onChange={set(key)}
        className="input"
        placeholder={opts.placeholder}
      />
    </div>
  );

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-2xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-600 text-white">
            <Building2 className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Register your society</h1>
          <p className="mt-1 text-sm text-slate-600">
            One form, two things: your society and your admin account. You'll be able to add members right after.{" "}
            <span className="text-slate-500">
              Already registered?{" "}
              <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">
                Sign in
              </Link>
            </span>
          </p>
        </div>

        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="card space-y-6 p-6 sm:p-8">
          {/* Society details */}
          <div>
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                <Building2 className="h-4 w-4" />
              </div>
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-900">
                Society details
              </h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label">Society name</label>
                <div className="relative">
                  <Building2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    required
                    minLength={3}
                    value={form.societyName}
                    onChange={set("societyName")}
                    className="input pl-10"
                    placeholder="Green Valley Residency"
                  />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="label">Address</label>
                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    required
                    value={form.address}
                    onChange={set("address")}
                    className="input pl-10"
                    placeholder="12 MG Road, Indiranagar"
                  />
                </div>
              </div>
              {inputField("City", "city", {
                placeholder: "Bengaluru",
              })}
              {inputField("State", "state", {
                placeholder: "Karnataka",
              })}
              {inputField("Total flats", "totalFlats", {
                required: false,
                type: "number",
                min: 1,
                placeholder: "120",
              })}
              <div>
                <label className="label">Contact phone</label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    value={form.contactPhone}
                    onChange={set("contactPhone")}
                    className="input pl-10"
                    placeholder="9876543210"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Admin account */}
          <div className="border-t border-slate-100 pt-6">
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-900">
                Your admin account
              </h2>
            </div>
            <p className="mb-4 text-xs text-slate-500">
              You become this society's admin — you can add members, post notices and generate bills.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Full name</label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    required
                    minLength={2}
                    value={form.adminName}
                    onChange={set("adminName")}
                    className="input pl-10"
                    placeholder="Rajesh Kumar"
                  />
                </div>
              </div>
              <div>
                <label className="label">Email</label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={form.adminEmail}
                    onChange={set("adminEmail")}
                    className="input pl-10"
                    placeholder="you@example.com"
                  />
                </div>
              </div>
              <div>
                <label className="label">Password</label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={form.adminPassword}
                    onChange={set("adminPassword")}
                    className="input pl-10"
                    placeholder="Min 6 characters"
                  />
                </div>
              </div>
              <div>
                <label className="label">
                  Your flat <span className="text-slate-400">(optional)</span>
                </label>
                <div className="relative">
                  <Home className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    value={form.adminFlatNo}
                    onChange={set("adminFlatNo")}
                    className="input pl-10"
                    placeholder="A-101"
                  />
                </div>
              </div>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? "Creating your society..." : "Create society"}
          </button>
        </form>
      </div>
    </div>
  );
}
