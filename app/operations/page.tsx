import type { Metadata } from "next";
import Nav from "@/components/Nav";
import { agents, ceo, decisions, escalations, leadership, risks, tasks } from "@/lib/org";
import type { Status } from "@/lib/org";

// Internal working page. Not linked, not in the sitemap, and explicitly
// noindexed: it is a record for the Board, not marketing.
export const metadata: Metadata = {
  robots: { index: false, follow: false, nocache: true },
  title: "Helios operations - organisation, roadmap and decision log",
  description:
    "The structure behind Helios: who owns what, what is in progress, what is blocked, and every decision recorded with its rationale.",
};

function StatusPill({ status }: { status: Status }) {
  const styles: Record<Status, string> = {
    done: "border-emerald-600/25 bg-emerald-600/10 text-emerald-800",
    active: "border-helios-gold/50 bg-helios-gold/15 text-helios-accentText",
    planned: "border-helios-dark/15 bg-helios-dark/5 text-helios-dark/60",
    blocked: "border-red-600/25 bg-red-600/10 text-red-800",
  };
  return (
    <span className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${styles[status]}`}>
      {status}
    </span>
  );
}

function SectionTitle({ kicker, title }: { kicker: string; title: string }) {
  return (
    <div className="mb-8">
      <p className="eyebrow">{kicker}</p>
      <h2 className="mt-3 font-serif text-3xl leading-tight tracking-tight sm:text-4xl">{title}</h2>
    </div>
  );
}

const departments = Array.from(new Set(agents.map((agent) => agent.dept)));

export default function OperationsPage() {
  return (
    <main id="main" tabIndex={-1} className="min-h-screen bg-helios-slate text-helios-dark">
      <Nav />

      <section className="border-b border-helios-dark/10">
        <div className="mx-auto max-w-6xl px-6 pb-14 pt-14">
          <p className="eyebrow">Operations · updated 27 November 2026</p>
          <h1 className="mt-5 max-w-3xl font-serif text-4xl leading-[1.08] tracking-tight sm:text-5xl">
            The organisation.
          </h1>
          <p className="mt-6 max-w-2xl text-helios-dark/65">
            Five departments, a leadership group and a chief executive. This page is the internal
            working record: who owns what, what is done, what is blocked, and why each decision was
            made. It is updated on release, not on request.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 text-xs">
            {[
              [`${agents.filter((a) => a.status === "active").length}`, "roles active"],
              [`${tasks.filter((t) => t.status === "done").length}`, "tasks complete"],
              [`${tasks.filter((t) => t.status === "active").length}`, "in progress"],
              [`${tasks.filter((t) => t.status === "blocked").length}`, "blocked"],
              [`${escalations.length}`, "awaiting Board"],
            ].map(([value, label]) => (
              <div key={label} className="rounded-full border border-helios-dark/10 bg-helios-surface px-4 py-1.5">
                <span className="font-semibold">{value}</span> <span className="text-helios-dark/60">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Hierarchy */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <SectionTitle kicker="Organisational hierarchy" title="Chief executive → leadership → departments → roles" />

        <div className="border border-helios-dark/10 bg-helios-surface p-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="h-2 w-2 rounded-full bg-helios-gold" />
              <h3 className="font-serif text-xl">{ceo.role}</h3>
              <span className="rounded-full border border-helios-dark/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-helios-dark/60">
                Escalates: finance & cost
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-helios-dark/65">{ceo.mandate}</p>
          </div>

          <div className="mt-8 h-px w-full bg-helios-dark/10" />

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {leadership.map((lead) => (
              <div key={lead.role} className="border-l-2 border-helios-gold/50 pl-4">
                <h4 className="text-sm font-medium">{lead.role}</h4>
                <p className="mt-2 text-xs leading-relaxed text-helios-dark/60">{lead.mandate}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {departments.map((dept) => {
            const members = agents.filter((agent) => agent.dept === dept);
            return (
              <div key={dept} className="border border-helios-dark/10 bg-helios-surface p-6">
                <div className="flex items-baseline justify-between">
                  <h4 className="font-serif text-lg">{dept}</h4>
                  <span className="text-[11px] uppercase tracking-eyebrow text-helios-dark/60">
                    {members.length} role{members.length === 1 ? "" : "s"}
                  </span>
                </div>
                <ul className="mt-4 space-y-4">
                  {members.map((agent) => (
                    <li key={agent.id} className="border-t border-helios-dark/10 pt-3 first:border-0 first:pt-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium">{agent.role}</span>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-helios-dark/60">{agent.id}</span>
                        <StatusPill status={agent.status} />
                        {agent.authority === "escalate" && (
                          <span className="rounded-full border border-helios-dark/15 px-2 py-0.5 text-[10px] uppercase tracking-wider text-helios-dark/60">
                            board-gated
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-helios-dark/60">{agent.mandate}</p>
                      <p className="mt-1 text-[11px] text-helios-dark/60">Reports to {agent.reportsTo}</p>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      {/* Tasks */}
      <section className="border-y border-helios-dark/10 bg-helios-surface">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <SectionTitle kicker="Task board" title="What is being built, and by whom" />
          <div className="overflow-x-auto border border-helios-dark/10">
            <table className="w-full min-w-[880px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-helios-dark/10 bg-helios-slate/60 text-[10px] uppercase tracking-eyebrow text-helios-dark/60">
                  <th className="px-4 py-3 font-semibold">ID</th>
                  <th className="px-4 py-3 font-semibold">Task</th>
                  <th className="px-4 py-3 font-semibold">Owner</th>
                  <th className="px-4 py-3 font-semibold">Phase</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Authority</th>
                  <th className="px-4 py-3 font-semibold">Depends on</th>
                  <th className="px-4 py-3 font-semibold">Risk</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((task) => (
                  <tr key={task.id} className="border-b border-helios-dark/5 align-top last:border-0">
                    <td className="px-4 py-4 text-[11px] font-semibold text-helios-dark/60">{task.id}</td>
                    <td className="px-4 py-4 font-medium">{task.title}</td>
                    <td className="px-4 py-4 text-helios-dark/70">{task.owner}</td>
                    <td className="px-4 py-4 text-helios-dark/60">{task.phase}</td>
                    <td className="px-4 py-4"><StatusPill status={task.status} /></td>
                    <td className="px-4 py-4 text-helios-dark/60">
                      {task.authority === "escalate" ? "board sign-off" : "delegated"}
                    </td>
                    <td className="px-4 py-4 text-helios-dark/60">{task.deps}</td>
                    <td className="px-4 py-4 text-xs text-helios-dark/60">{task.risk}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Decisions + risks */}
      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-14 lg:grid-cols-2">
          <div>
            <SectionTitle kicker="Decision log" title="What we decided, and why" />
            <ol className="space-y-6">
              {decisions.map((decision) => (
                <li key={decision.id} className="border-l-2 border-helios-gold/40 pl-4">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-eyebrow text-helios-dark/60">
                    <span className="font-semibold">{decision.id}</span>
                    <span>{decision.date}</span>
                    <span>· {decision.owner}</span>
                  </div>
                  <p className="mt-2 text-sm font-medium">{decision.decision}</p>
                  <p className="mt-1 text-sm leading-relaxed text-helios-dark/60">{decision.rationale}</p>
                </li>
              ))}
            </ol>
          </div>

          <div>
            <SectionTitle kicker="Risk register" title="What could break this" />
            <ul className="space-y-5">
              {risks.map((risk) => (
                <li key={risk.id} className="border border-helios-dark/10 bg-helios-surface p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-semibold text-helios-dark/60">{risk.id}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                        risk.impact === "high"
                          ? "bg-red-600/10 text-red-800"
                          : risk.impact === "medium"
                            ? "bg-helios-gold/20 text-helios-accentText"
                            : "bg-helios-dark/5 text-helios-dark/60"
                      }`}
                    >
                      {risk.impact} impact
                    </span>
                    <span className="text-[11px] text-helios-dark/60">{risk.owner}</span>
                  </div>
                  <p className="mt-2 text-sm font-medium">{risk.risk}</p>
                  <p className="mt-1 text-sm leading-relaxed text-helios-dark/60">{risk.mitigation}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Escalations */}
      <section className="border-t border-helios-dark/10 bg-helios-surface">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <SectionTitle kicker="Awaiting the Board" title="Decisions I am not authorised to take" />
          <div className="grid gap-4 sm:grid-cols-3">
            {escalations.map((item) => (
              <div key={item.item} className="border border-helios-dark/10 p-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-medium">{item.item}</h3>
                  <span className="rounded-full border border-helios-dark/15 px-2 py-0.5 text-[10px] uppercase tracking-wider text-helios-dark/60">
                    {item.status}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-helios-dark/60">{item.ask}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 text-xs text-helios-dark/60">
            Everything else on this page was delivered under the zero-cost principle: no paid
            services, no recurring charges, no spend.
          </p>
        </div>
      </section>

      <footer className="border-t border-helios-dark/10">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-6 py-10 text-xs text-helios-dark/60 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Helios. Maintained by the operations team.</p>
          <a href="/" className="link-underline hover:text-helios-dark">
            Back to the vision
          </a>
        </div>
      </footer>
    </main>
  );
}
