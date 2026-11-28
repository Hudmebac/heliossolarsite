export type Authority = "delegated" | "escalate";
export type Status = "done" | "active" | "planned" | "blocked";

export type Agent = {
  id: string;
  role: string;
  dept: string;
  reportsTo: string;
  mandate: string;
  authority: Authority;
  status: Status;
};

export type Task = {
  id: string;
  title: string;
  owner: string;
  phase: string;
  status: Status;
  authority: Authority;
  deps: string;
  risk: string;
};

export type Decision = {
  id: string;
  date: string;
  decision: string;
  rationale: string;
  owner: string;
};

export type Risk = {
  id: string;
  risk: string;
  impact: "high" | "medium" | "low";
  mitigation: string;
  owner: string;
};

export const ceo = {
  role: "Chief Executive",
      mandate:
      "Owns strategy, organisation design, delegation and the decision log. Acts within delegated authority on execution; escalates finance, paid services and public cost commitments to the Board.",
};

export const leadership = [
  {
    role: "Chief of Strategy",
    mandate: "Roadmap, positioning and portfolio order. Decides what we build next and what we stop.",
  },
  {
    role: "Chief of Evidence",
    mandate: "Research standards, source validation and corrections. Holds veto over any published figure.",
  },
  {
    role: "Chief of Product",
    mandate: "Site, tools and engineering quality. Owns performance, accessibility and release.",
  },
  {
    role: "Chief of Growth",
    mandate: "Distribution: search, community and channels. Owns the first-100-visitors problem.",
  },
];

export const agents: Agent[] = [
  {
    id: "R-01",
    role: "Market Researcher",
    dept: "Strategy",
    reportsTo: "Chief of Strategy",
    mandate: "Maps UK homeowner intent, competitor claims and where existing guidance fails.",
    authority: "delegated",
    status: "active",
  },
  {
    id: "R-02",
    role: "Roadmap Planner",
    dept: "Strategy",
    reportsTo: "Chief of Strategy",
    mandate: "Turns strategy into sequenced work with owners, dependencies and exit criteria.",
    authority: "delegated",
    status: "active",
  },
  {
    id: "R-03",
    role: "Energy Data Researcher",
    dept: "Evidence",
    reportsTo: "Chief of Evidence",
    mandate: "Builds and maintains the evidence base: tariffs, export rates, standards, degradation data.",
    authority: "delegated",
    status: "active",
  },
  {
    id: "R-04",
    role: "Source Validator",
    dept: "Evidence",
    reportsTo: "Chief of Evidence",
    mandate: "Checks every figure against a primary document and records source plus date.",
    authority: "delegated",
    status: "active",
  },
  {
    id: "R-05",
    role: "Corrections Officer",
    dept: "Evidence",
    reportsTo: "Chief of Evidence",
    mandate: "Runs the published correction log. No silent edits, ever.",
    authority: "delegated",
    status: "planned",
  },
  {
    id: "R-06",
    role: "Editorial Lead",
    dept: "Evidence",
    reportsTo: "Chief of Evidence",
    mandate: "Turns validated research into plain-English copy that survives a hostile read.",
    authority: "delegated",
    status: "active",
  },
  {
    id: "R-07",
    role: "Frontend Engineer",
    dept: "Product",
    reportsTo: "Chief of Product",
    mandate: "Next.js, Tailwind and motion work. Owns the build staying fast and static.",
    authority: "delegated",
    status: "active",
  },
  {
    id: "R-08",
    role: "Design Systems",
    dept: "Product",
    reportsTo: "Chief of Product",
    mandate: "Typography, spacing and colour tokens. Guards the brutalist-minimal language.",
    authority: "delegated",
    status: "active",
  },
  {
    id: "R-09",
    role: "QA & Accessibility",
    dept: "Product",
    reportsTo: "Chief of Product",
    mandate: "Contrast, keyboard paths, semantics and reduced-motion behaviour before release.",
    authority: "delegated",
    status: "active",
  },
  {
    id: "R-10",
    role: "SEO Writer",
    dept: "Growth",
    reportsTo: "Chief of Growth",
    mandate: "Long-tail pages that answer a real homeowner question better than a sales page does.",
    authority: "delegated",
    status: "planned",
  },
  {
    id: "R-11",
    role: "Channel Operator",
    dept: "Growth",
    reportsTo: "Chief of Growth",
    mandate: "Community and social presence. Proposes posts; the Board approves anything published under a real identity.",
    authority: "escalate",
    status: "planned",
  },
  {
    id: "R-12",
    role: "Release Manager",
    dept: "Operations",
    reportsTo: "CEO",
    mandate: "Builds, deploys and verifies every release. Owns the deploy receipt and rollback note.",
    authority: "delegated",
    status: "active",
  },
  {
    id: "R-13",
    role: "Cost Guardian",
    dept: "Operations",
    reportsTo: "CEO",
    mandate: "Enforces the zero-cost principle. Any recurring charge stops here and goes to the Board.",
    authority: "escalate",
    status: "active",
  },
  {
    id: "R-14",
    role: "Reporting Officer",
    dept: "Operations",
    reportsTo: "CEO",
    mandate: "Maintains this page: status, owners, dependencies, risks and the decision log.",
    authority: "delegated",
    status: "active",
  },
];

export const tasks: Task[] = [
  {
    id: "T-01",
    title: "Vision & Ethos site: hero, pillars, method, ethos, footer",
    owner: "R-07 Frontend Engineer",
    phase: "Phase 0 - Foundation",
    status: "done",
    authority: "delegated",
    deps: "-",
    risk: "Low. Static, no data dependency.",
  },
  {
    id: "T-02",
    title: "Public operations page: hierarchy, task board, decisions, risks",
    owner: "R-14 Reporting Officer",
    phase: "Phase 0 - Foundation",
    status: "done",
    authority: "delegated",
    deps: "T-01",
    risk: "Low. Must stay truthful as work moves.",
  },
  {
    id: "T-03",
    title: "Static export build and zero-cost deployment",
    owner: "R-12 Release Manager",
    phase: "Phase 0 - Foundation",
    status: "done",
    authority: "delegated",
    deps: "T-01",
    risk: "Medium. Font fetches and export settings can fail silently.",
  },
  {
    id: "T-04",
    title: "Evidence page: sources, dates and the validation record",
    owner: "R-04 Source Validator",
    phase: "Phase 1 - Credibility",
    status: "planned",
    authority: "delegated",
    deps: "Evidence base seeded",
    risk: "High if published thin. An empty evidence vault is worse than none.",
  },
  {
    id: "T-05",
    title: "Truth-Meter methodology spec (worked example with stated assumptions)",
    owner: "R-03 Energy Data Researcher",
    phase: "Phase 1 - Credibility",
    status: "active",
    authority: "delegated",
    deps: "T-04 inputs",
    risk: "High. Any number published without its range undermines the whole proposition.",
  },
  {
    id: "T-06",
    title: "Quote Checker: paste an installer quote, get flagged claims",
    owner: "R-04 Source Validator + R-07",
    phase: "Phase 2 - The wedge",
    status: "active",
    authority: "delegated",
    deps: "Rules engine shipped; published figures still blocked on T-05",
    risk: "Medium now. Wording and structure rules are defensible; price benchmarks are not, and stay unsourced until the evidence base exists.",
  },
  {
    id: "T-10",
    title: "Share metadata: 1200x630 OG card, favicon, robots.txt, sitemap.xml",
    owner: "R-07 Frontend Engineer",
    phase: "Phase 3 - Distribution",
    status: "done",
    authority: "delegated",
    deps: "-",
    risk: "Low. Verified at the edge, not only in the build output.",
  },
  {
    id: "T-11",
    title: "Evidence rules engine for quotes (14 rules, zero market figures)",
    owner: "R-04 Source Validator",
    phase: "Phase 2 - The wedge",
    status: "done",
    authority: "delegated",
    deps: "-",
    risk: "Medium. Rules must not produce false positives on a well-written quote; regression-checked against a clean sample.",
  },
  {
    id: "T-07",
    title: "Corrections log (public, dated)",
    owner: "R-05 Corrections Officer",
    phase: "Phase 1 - Credibility",
    status: "planned",
    authority: "delegated",
    deps: "-",
    risk: "Low effort, high trust return.",
  },
  {
    id: "T-08",
    title: "Search baseline: ten homeowner questions, ten pages",
    owner: "R-10 SEO Writer",
    phase: "Phase 3 - Distribution",
    status: "planned",
    authority: "delegated",
    deps: "T-04, T-05",
    risk: "High. Months to compound; must start early.",
  },
  {
    id: "T-09",
    title: "Custom domain (helios.*)",
    owner: "CEO",
    phase: "Phase 3 - Distribution",
    status: "blocked",
    authority: "escalate",
    deps: "Board approval",
    risk: "Costs money. Blocked by the zero-cost principle until the Board rules.",
  },
];

export const decisions: Decision[] = [
  {
    id: "D-01",
    date: "2026-11-27",
    decision: "Build with Next.js 14 App Router, Tailwind and Framer Motion, as specified.",
    rationale: "Static export plus a mature component story; no server, no database, no secrets.",
    owner: "CEO",
  },
  {
    id: "D-02",
    date: "2026-11-27",
    decision: "Deploy as a static export on Freebuff Sites rather than Vercel.",
    rationale:
      "Zero cost and deployable today without a third-party account. Vercel needs the Board's login and remains a Board decision.",
    owner: "CEO",
  },
  {
    id: "D-03",
    date: "2026-11-27",
    decision: "No statistics on the site until the evidence base exists.",
    rationale:
      "Qualitative claims (panels are rarely the biggest line on a quote) are defensible. Invented percentages are not, and would break the brand promise on day one.",
    owner: "Chief of Evidence",
  },
  {
    id: "D-04",
    date: "2026-11-27",
    decision: "Defer the Sanity CMS.",
    rationale: "Content lives in-repo until volume justifies it. A CMS adds an account, a dependency and a failure mode for zero current benefit.",
    owner: "Chief of Product",
  },
  {
    id: "D-06",
    date: "2026-11-27",
    decision: "Disable edge caching for HTML; keep content-hashed assets cached.",
    rationale:
      "A five-minute s-maxage served the previous build after deploy: a new route returned 404 and the navigation fix was missing until the cache expired. Incremental deploys must be visible immediately.",
    owner: "R-12 Release Manager",
  },
  {
    id: "D-07",
    date: "2026-11-27",
    decision: "The Quote Checker publishes wording and structure rules only - no market figures.",
    rationale:
      "Whether a claim is unfalsifiable and whether a quote states its assumptions are checkable from the text itself. Price and yield benchmarks are not, and wait for the evidence base.",
    owner: "Chief of Evidence",
  },
  {
    id: "D-05",
    date: "2026-11-27",
    decision: "Ship the organisation and task board as public pages, not a private doc.",
    rationale: "The Board asked for transparency as a product requirement. A page cannot quietly drift from reality the way a summary can.",
    owner: "CEO",
  },
];

export const risks: Risk[] = [
  {
    id: "R-01",
    risk: "No distribution. A beautiful site with no visitors earns nothing.",
    impact: "high",
    mitigation: "Lead with the Quote Checker (a shareable tool), not the manifesto. Start search pages in parallel.",
    owner: "Chief of Growth",
  },
  {
    id: "R-02",
    risk: "Accuracy liability: publishing energy figures that go stale or mislead.",
    impact: "high",
    mitigation: "Dated sources, published ranges, corrections log, and an explicit not-advice disclaimer.",
    owner: "Chief of Evidence",
  },
  {
    id: "R-03",
    risk: "Brand without product: ethos pages do not create revenue.",
    impact: "medium",
    mitigation: "Treat this site as the trust layer; the Quote Checker is the asset that earns.",
    owner: "Chief of Strategy",
  },
  {
    id: "R-04",
    risk: "Cost creep disguised as tooling (CMS, email, analytics, domains).",
    impact: "medium",
    mitigation: "Cost Guardian gate: every new service is escalated to the Board before it is used.",
    owner: "R-13 Cost Guardian",
  },
  {
    id: "R-05",
    risk: "Stale operations page erodes the transparency claim.",
    impact: "low",
    mitigation: "Reporting Officer updates status on every release, not on request.",
    owner: "R-14 Reporting Officer",
  },
];

export const escalations = [
  {
    item: "Custom domain",
    ask: "Approve roughly £10–12 a year for a domain, or rule that we stay on the free host.",
    status: "Awaiting Board",
  },
  {
    item: "Vercel hosting",
    ask: "Confirm whether to move to Vercel; it requires your account and is not needed for the site to work.",
    status: "Awaiting Board",
  },
  {
    item: "Canonical origin",
    ask: "heliosheggie.netlify.app already exists with solar modelling. Decide which origin is canonical, or approve a split (brand here, app there), so robots.txt, the sitemap and every share card point at the right host.",
    status: "Awaiting Board",
  },
  {
    item: "Publishing under a real identity",
    ask: "Any post, profile or public comment made in Helios's name needs your approval before it goes out.",
    status: "Standing rule",
  },
];
