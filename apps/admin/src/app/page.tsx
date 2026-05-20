import { AlertTriangle, BadgeCheck, BarChart3, Flag, Shield, UsersRound } from "lucide-react";

const metrics = [
  { label: "Open reports", value: "24", icon: Flag },
  { label: "Pending reviews", value: "11", icon: Shield },
  { label: "Active users", value: "8.4K", icon: UsersRound },
  { label: "Campaigns live", value: "312", icon: BarChart3 }
];

const queue = [
  { target: "@nova_streams", reason: "Suspicious outreach", severity: "High", status: "Open" },
  { target: "Luxury skincare drop", reason: "Misleading payment terms", severity: "Medium", status: "Review" },
  { target: "Message thread 9A31", reason: "Spam/scam detection", severity: "High", status: "Open" }
];

export default function AdminHome() {
  return (
    <main className="min-h-screen px-8 py-8">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-[#667085]">Fame4Help operations</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">Moderation dashboard</h1>
        </div>
        <div className="flex items-center rounded-full bg-white px-4 py-3 shadow-sm">
          <BadgeCheck className="mr-2 h-5 w-5 text-[#8ACE00]" />
          <span className="text-sm font-semibold">App Store safety ready</span>
        </div>
      </header>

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
            <button className="rounded-full bg-[#101214] px-4 py-2 text-sm font-semibold text-white">Export audit log</button>
          </div>
          <div className="mt-5 overflow-hidden rounded-2xl border border-[#E7EAF0]">
            {queue.map((item) => (
              <div key={item.target} className="grid grid-cols-4 items-center border-b border-[#E7EAF0] px-4 py-4 last:border-b-0">
                <span className="font-semibold">{item.target}</span>
                <span className="text-sm text-[#667085]">{item.reason}</span>
                <span className="text-sm">{item.severity}</span>
                <span className="justify-self-end rounded-full bg-[#F4F6F8] px-3 py-1 text-sm font-semibold">{item.status}</span>
              </div>
            ))}
          </div>
        </article>

        <aside className="rounded-[28px] bg-[#101214] p-6 text-white shadow-sm">
          <AlertTriangle className="h-6 w-6 text-[#8ACE00]" />
          <h2 className="mt-5 text-xl font-semibold">Safety posture</h2>
          <p className="mt-3 text-sm leading-6 text-zinc-300">
            Reports, blocks, shadow bans, suspensions and admin notes are first-class workflows for UGC compliance.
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
