import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { societyApi } from "../api/client.js";
import { User, Mail, Home, Shield, Building2, MapPin, Users, Hash } from "lucide-react";

export default function Profile() {
  const { user } = useAuth();
  const [society, setSociety] = useState(null);

  useEffect(() => {
    societyApi
      .get()
      .then((r) => setSociety(r.data))
      .catch(() => {});
  }, []);

  const roleLabel =
    user?.role === "SOCIETY_ADMIN"
      ? "Society Admin"
      : user?.role === "MEMBER"
      ? "Member"
      : user?.role;

  const fields = [
    { icon: User, label: "Full name", value: user?.name },
    { icon: Mail, label: "Email", value: user?.email },
    { icon: Home, label: "Flat number", value: user?.flatNo },
    { icon: Shield, label: "Role", value: roleLabel },
  ];

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
        <p className="mt-1 text-sm text-slate-600">Your account details and your society.</p>
      </div>

      {/* Profile card */}
      <div className="card overflow-hidden">
        <div className="h-24 bg-gradient-to-r from-brand-600 to-brand-800" />
        <div className="px-6 pb-6">
          <div className="-mt-10 flex items-end justify-between">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-4 border-white bg-brand-600 text-3xl font-bold text-white shadow-lg">
              {user?.name?.charAt(0).toUpperCase() || "U"}
            </div>
            <span className="badge border border-brand-200 bg-brand-50 text-brand-700">
              {roleLabel}
            </span>
          </div>

          <h2 className="mt-4 text-xl font-bold text-slate-900">{user?.name}</h2>
          <p className="text-sm text-slate-500">{user?.email}</p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {fields.map((f) => (
              <div key={f.label} className="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50 px-4 py-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-brand-600 shadow-sm">
                  <f.icon className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <div className="text-xs uppercase tracking-wide text-slate-500">{f.label}</div>
                  <div className="font-medium text-slate-900">{f.value || "—"}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Society card */}
      {society && (
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">My Society</h3>
            <span className="badge border border-slate-200 bg-slate-50 font-mono text-slate-600">
              <Hash className="h-3 w-3" /> {society.registrationCode}
            </span>
          </div>
          <p className="mt-2 text-sm text-slate-600">{society.name}</p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50 px-4 py-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-brand-600 shadow-sm">
                <MapPin className="h-4 w-4" />
              </div>
              <div className="flex-1">
                <div className="text-xs uppercase tracking-wide text-slate-500">Location</div>
                <div className="font-medium text-slate-900">
                  {society.city}, {society.state}
                </div>
                <div className="text-xs text-slate-500">{society.address}</div>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50 px-4 py-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-brand-600 shadow-sm">
                <Users className="h-4 w-4" />
              </div>
              <div className="flex-1">
                <div className="text-xs uppercase tracking-wide text-slate-500">Members</div>
                <div className="font-medium text-slate-900">
                  {society.memberCount} {society.totalFlats ? `of ${society.totalFlats} flats` : ""}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
