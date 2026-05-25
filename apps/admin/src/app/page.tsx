"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, BadgeCheck, BarChart3, Flag, Shield, Trash2, UsersRound, XCircle } from "lucide-react";

type Report = {
  id: string;
  targetType: string;
  targetId: string;
  reason: string;
  details?: string | null;
  status: string;
  createdAt: string;
  reporter?: {
    email: string;
  } | null;
  campaign?: { title: string; status: string } | null;
  message?: { body?: string | null; deletedAt?: string | null } | null;
};

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "https://delightful-balance-production-244c.up.railway.app/v1";

export default function AdminHome() {
  const [token, setToken] = useState("");
  const [reports, setReports] = useState<Report[]>([]);
  const [status, setStatus] = useState("Paste an admin JWT to load the moderation queue.");
  const [loading, setLoading] = useState(false);
  const metrics = useMemo(
    () => [
      { label: "Open reports", value: reports.filter((report) => report.status === "OPEN").length.toString(), icon: Flag },
      { label: "Pending reviews", value: reports.length.toString(), icon: Shield },
      { label: "Known reporters", value: new Set(reports.map((report) => report.reporter?.email).filter(Boolean)).size.toString(), icon: UsersRound },
      { label: "Target types", value: new Set(reports.map((report) => report.targetType)).size.toString(), icon: BarChart3 }
    ],
    [reports]
  );

  const loadReports = async () => {
    setLoading(true);
    setStatus("Loading moderation queue...");
    try {
      const response = await fetch(`${apiUrl}/admin/reports`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!response.ok) {
        throw new Error(await response.text());
      }
      const data = (await response.json()) as Report[];
      setReports(data);
      setStatus(`Loaded ${data.length} reports from the API.`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not load reports.");
    } finally {
      setLoading(false);
    }
  };

  const reviewReport = async (reportId: string, status: "ACTIONED" | "DISMISSED" | "IN_REVIEW", action: "REMOVE_CONTENT" | "NONE") => {
    setStatus("Saving moderation decision...");
    try {
      const response = await fetch(`${apiUrl}/admin/reports/${reportId}/review`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ status, action, adminNotes: `Reviewed from dashboard: ${status}` })
      });
      if (!response.ok) {
        throw new Error(await response.text());
      }
      await loadReports();
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not review report.");
    }
  };

  return (
    <main className="min-h-screen px-8 py-8">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-[#667085]">Fame4Help operations</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">Moderation dashboard</h1>
        </div>
        <div className="flex items-center rounded-full bg-white px-4 py-3 shadow-sm">
          <BadgeCheck className="mr-2 h-5 w-5 text-[#8ACE00]" />
          <span className="text-sm font-semibold">Live API connected</span>
        </div>
      </header>

      <section className="mt-8 rounded-[28px] bg-white p-5 shadow-sm">
        <label className="text-sm font-semibold text-[#667085]" htmlFor="admin-token">
          Admin JWT
        </label>
        <div className="mt-3 flex gap-3">
          <input
            id="admin-token"
            value={token}
            onChange={(event) => setToken(event.target.value)}
            className="h-12 flex-1 rounded-2xl bg-[#F4F6F8] px-4 text-sm outline-none"
            placeholder="Bearer token from an ADMIN account"
            type="password"
          />
          <button onClick={loadReports} className="rounded-2xl bg-[#101214] px-5 text-sm font-semibold text-white">
            {loading ? "Loading..." : "Load reports"}
          </button>
        </div>
        <p className="mt-3 text-sm font-medium text-[#667085]">{status}</p>
      </section>

      <section className="mt-8 grid grid-cols-4 gap-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <article key={metric.label} className="rounded-[24px] bg-white p-5 shadow-sm">
              <Icon className="h-5 w-5 text-[#8ACE00]" />
              <p className="mt-5 text-3xl font-semibold">{metric.value}</p>
              <p className="mt-1 text-sm text-[#667085]">{metric.label}</p>
            </article>
          );
        })}
      </section>

      <section className="mt-8 grid grid-cols-[1.5fr_0.8fr] gap-6">
        <article className="rounded-[28px] bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Review queue</h2>
            <span className="rounded-full bg-[#F4F6F8] px-4 py-2 text-sm font-semibold">{reports.length} reports</span>
          </div>
          <div className="mt-5 overflow-hidden rounded-2xl border border-[#E7EAF0]">
            {reports.length === 0 ? (
              <div className="px-4 py-6 text-sm text-[#667085]">No reports loaded yet.</div>
            ) : (
              reports.map((item) => (
                <div key={item.id} className="grid grid-cols-[0.8fr_1.4fr_1fr_1.1fr_1.3fr] items-center gap-3 border-b border-[#E7EAF0] px-4 py-4 last:border-b-0">
                  <span className="font-semibold">{item.targetType}</span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold">{item.campaign?.title ?? item.message?.body ?? item.targetId}</span>
                    <span className="block truncate text-xs text-[#667085]">{item.reporter?.email ?? "unknown reporter"}</span>
                  </span>
                  <span className="text-sm text-[#667085]">{item.reason}</span>
                  <span className="text-sm">{new Date(item.createdAt).toLocaleDateString()}</span>
                  <span className="flex justify-end gap-2">
                    <button onClick={() => reviewReport(item.id, "IN_REVIEW", "NONE")} className="rounded-full bg-[#F4F6F8] p-2" title="Mark in review">
                      <Shield className="h-4 w-4" />
                    </button>
                    <button onClick={() => reviewReport(item.id, "ACTIONED", "REMOVE_CONTENT")} className="rounded-full bg-rose-50 p-2 text-rose-600" title="Remove content">
                      <Trash2 className="h-4 w-4" />
                    </button>
                    <button onClick={() => reviewReport(item.id, "DISMISSED", "NONE")} className="rounded-full bg-[#F4F6F8] p-2" title="Dismiss">
                      <XCircle className="h-4 w-4" />
                    </button>
                    <span className="rounded-full bg-[#F4F6F8] px-3 py-2 text-xs font-semibold">{item.status}</span>
                  </span>
                </div>
              ))
            )}
          </div>
        </article>

        <aside className="rounded-[28px] bg-[#101214] p-6 text-white shadow-sm">
          <AlertTriangle className="h-6 w-6 text-[#8ACE00]" />
          <h2 className="mt-5 text-xl font-semibold">Safety posture</h2>
          <p className="mt-3 text-sm leading-6 text-zinc-300">
            Reports are loaded from protected API endpoints. Moderation actions are audited in the backend.
          </p>
          <div className="mt-6 rounded-2xl bg-white/10 p-4">
            <p className="text-sm text-zinc-300">Support routing</p>
            <p className="mt-1 font-semibold">fame4helpsupport@gmail.com</p>
          </div>
        </aside>
      </section>
    </main>
  );
}
