import { Link } from "react-router-dom";
import {
  Building2,
  AlertCircle,
  Megaphone,
  Receipt,
  Users,
  ArrowRight,
  UserPlus,
  CheckCircle2,
} from "lucide-react";

export default function Landing() {
  const features = [
    {
      icon: AlertCircle,
      title: "Complaint Tracker",
      desc: "Members file complaints; the admin moves them from Pending → In Progress → Resolved, with a written response.",
    },
    {
      icon: Megaphone,
      title: "Notice Board",
      desc: "Post categorized notices (General, Meeting, Maintenance, Urgent, Festival) and pin the important ones.",
    },
    {
      icon: Receipt,
      title: "Maintenance Bills",
      desc: "Generate itemised bills (maintenance + sinking fund + parking + other). Members pay via UPI.",
    },
    {
      icon: Users,
      title: "Visitor Log",
      desc: "Track every visitor with approve → check-in → check-out workflow. Vehicle numbers, purpose, host.",
    },
  ];

  const steps = [
    {
      icon: Building2,
      title: "Register your society",
      desc: "Fill one short form — name, address, city. Your society gets a unique registration code.",
    },
    {
      icon: UserPlus,
      title: "Add your members",
      desc: "As the society admin, you add members with their flat and contact details in seconds.",
    },
    {
      icon: CheckCircle2,
      title: "Go digital",
      desc: "Complaints, notices, bills and visitors — every record lives in your society's own space.",
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="border-b border-slate-100">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">
              <Building2 className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold text-slate-900">SocietyHub</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="btn-secondary text-sm">
              Sign in
            </Link>
            <Link to="/register-society" className="btn-primary text-sm">
              Register a society
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-6 pt-16 pb-20">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700">
              <span className="flex h-2 w-2 rounded-full bg-brand-500" />
              One platform · Every society
            </div>
            <h1 className="mt-5 text-5xl font-bold leading-tight tracking-tight text-slate-900">
              Your society. <span className="text-brand-600">Every record. One platform.</span>
            </h1>
            <p className="mt-5 text-lg text-slate-600">
              Register your apartment society, add your members, and replace the
              WhatsApp-and-paper-register chaos with proper records — every society's data kept
              separate and private.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/register-society" className="btn-primary">
                Register your society <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/login" className="btn-secondary">
                Try the demo
              </Link>
            </div>
          </div>

          {/* Visual mockup */}
          <div className="relative">
            <div className="absolute -left-6 -top-6 h-24 w-24 rounded-full bg-brand-100 blur-2xl" />
            <div className="absolute -bottom-8 -right-4 h-32 w-32 rounded-full bg-amber-100 blur-3xl" />
            <div className="relative rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <div className="text-xs font-medium text-slate-500">Today</div>
                  <div className="text-lg font-bold text-slate-900">Green Valley Residency</div>
                </div>
                <div className="rounded-lg bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700">
                  Code GVR-2026
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Open Complaints", value: "3", color: "bg-rose-50 text-rose-700" },
                  { label: "Pending Bills", value: "5", color: "bg-amber-50 text-amber-700" },
                  { label: "Active Notices", value: "8", color: "bg-brand-50 text-brand-700" },
                  { label: "Visitors Today", value: "12", color: "bg-emerald-50 text-emerald-700" },
                ].map((s) => (
                  <div key={s.label} className={`rounded-xl p-4 ${s.color}`}>
                    <div className="text-2xl font-bold">{s.value}</div>
                    <div className="text-xs font-medium opacity-80">{s.label}</div>
                  </div>
                ))}
              </div>
              <div className="mt-4 space-y-2">
                {[
                  ["Lift not working in B-wing", "Complaint · HIGH"],
                  ["Diwali celebration notice", "Notice · pinned"],
                  ["November maintenance due", "Bill · ₹2,100"],
                ].map(([title, tag]) => (
                  <div key={title} className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2">
                    <span className="text-sm text-slate-700">{title}</span>
                    <span className="text-[10px] uppercase tracking-wide text-slate-500">{tag}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="border-t border-slate-100 bg-slate-50">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <div className="mb-10 text-center">
            <h2 className="text-3xl font-bold text-slate-900">Up and running in three steps</h2>
            <p className="mt-2 text-slate-600">No setup calls, no spreadsheets — just a form and a few clicks.</p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {steps.map((s, i) => (
              <div key={s.title} className="card p-6">
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                    <s.icon className="h-6 w-6" />
                  </div>
                  <span className="text-3xl font-bold text-slate-200">{i + 1}</span>
                </div>
                <h3 className="mt-4 text-base font-semibold text-slate-900">{s.title}</h3>
                <p className="mt-1.5 text-sm text-slate-600">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-bold text-slate-900">Everything your society needs</h2>
          <p className="mt-2 text-slate-600">Four modules that replace a dozen WhatsApp groups.</p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div key={f.title} className="card p-6">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                <f.icon className="h-6 w-6" />
              </div>
              <h3 className="text-base font-semibold text-slate-900">{f.title}</h3>
              <p className="mt-1.5 text-sm text-slate-600">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-6 pb-16">
        <div className="rounded-2xl bg-gradient-to-br from-brand-700 to-brand-900 px-6 py-12 text-center">
          <h2 className="text-3xl font-bold text-white">Ready to digitize your society?</h2>
          <p className="mt-2 text-brand-100">Set up in under 5 minutes — register, add members, go live.</p>
          <Link
            to="/register-society"
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-brand-700 shadow-sm transition hover:bg-brand-50"
          >
            Register your society <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <footer className="border-t border-slate-100 py-8 text-center text-sm text-slate-500">
        &copy; {new Date().getFullYear()} SocietyHub · Apartment Society Management
      </footer>
    </div>
  );
}
