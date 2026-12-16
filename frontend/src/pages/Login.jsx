import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { Building2, Mail, Lock, AlertCircle } from "lucide-react";
import { pushToast } from "../components/Toast.jsx";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await login(form);
      pushToast("success", "Welcome back!");
      navigate("/app");
    } catch (err) {
      let msg;
      if (err.response && err.response.status === 401) {
        msg = err.response?.data?.message || "Wrong email or password.";
      } else if (err.code === "ERR_NETWORK" || !err.response) {
        msg = "Cannot reach the server. Make sure your backend is running on http://localhost:8080 (open that URL in a new tab to check).";
      } else {
        msg = err.response?.data?.message || "Login failed. Please try again.";
      }
      setError(msg);
      pushToast("error", msg);
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role) => {
    if (role === "admin") {
      setForm({ email: "admin@greenval.com", password: "password123" });
    } else {
      setForm({ email: "priya@greenval.com", password: "password123" });
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Left panel */}
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-gradient-to-br from-brand-700 via-brand-800 to-brand-900 p-12 text-white lg:flex">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 20% 30%, white 0%, transparent 50%), radial-gradient(circle at 80% 70%, white 0%, transparent 40%)" }} />
        <div className="relative">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
              <Building2 className="h-6 w-6" />
            </div>
            <div>
              <div className="text-xl font-bold">SocietyHub</div>
              <div className="text-xs text-brand-200">Apartment Society Management</div>
            </div>
          </div>
        </div>

        <div className="relative space-y-6">
          <h1 className="text-4xl font-bold leading-tight">
            Run your society <br /> like a smart building.
          </h1>
          <p className="text-brand-100">
            Complaints, notices, maintenance billing, visitor logs — one clean dashboard per society.
            Register yours in minutes and add your members.
          </p>
          <div className="grid grid-cols-2 gap-4 text-sm">
            {[
              ["Complaint Tracking", "End-to-end status flow"],
              ["Notice Board", "Pinned + categorized"],
              ["Maintenance Bills", "Itemised + UPI payment"],
              ["Visitor Log", "Approve, check-in, check-out"],
            ].map(([title, sub]) => (
              <div key={title} className="rounded-lg bg-white/10 p-3 backdrop-blur">
                <div className="font-semibold">{title}</div>
                <div className="text-xs text-brand-100">{sub}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative text-xs text-brand-200">
          &copy; {new Date().getFullYear()} SocietyHub · Apartment Society Management
        </div>
      </div>

      {/* Right panel (form) */}
      <div className="flex w-full flex-col justify-center px-6 py-12 lg:w-1/2 lg:px-12">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <div className="flex items-center gap-2">
              <Building2 className="h-7 w-7 text-brand-600" />
              <span className="text-xl font-bold">SocietyHub</span>
            </div>
          </div>

          <h2 className="text-2xl font-bold text-slate-900">Sign in to your account</h2>
          <p className="mt-1 text-sm text-slate-600">
            New society on the platform?{" "}
            <Link to="/register-society" className="font-semibold text-brand-600 hover:text-brand-700">
              Register your society
            </Link>
          </p>

          {error && (
            <div className="mt-6 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              <AlertCircle className="h-4 w-4" /> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="label">Email address</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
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
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="input pl-10"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <div className="mt-8 rounded-lg border border-slate-200 bg-slate-50 p-4">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Demo accounts
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => fillDemo("admin")} className="btn-secondary text-xs">
                Admin demo
              </button>
              <button onClick={() => fillDemo("member")} className="btn-secondary text-xs">
                Member demo
              </button>
            </div>
            <p className="mt-2 text-xs text-slate-500">Green Valley demo society · Password: password123</p>
          </div>
        </div>
      </div>
    </div>
  );
}
