import {
  Activity,
  AlertOctagon,
  ArrowRight,
  CheckCircle2,
  Clock,
  FlaskConical,
  Gauge,
  Layers,
  Library,
  Loader2,
  PlugZap,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { api } from "../api";
import { FindingCard } from "../components/domain";
import { EmptyState, ErrorBox, Panel, SimBadge, Skeleton, SkeletonBlock, Stat } from "../components/ui";
import { useApp } from "../context";
import { fmtClock, fmtTime, go, symptomLabel, useAsync } from "../lib";
import type { InvestigationListItem } from "../types";

/* ============================================================================
   ISOMETRIC NETWORK TOPOLOGY HERO (SentriGO Operations Center Aesthetic)
   ============================================================================ */
function IsometricTopologySvg({ hasFault }: { hasFault: boolean }) {
  const highlightStroke = hasFault ? "#d4f538" : "#10b981";
  const highlightFill = hasFault ? "rgba(212, 245, 56, 0.08)" : "rgba(16, 185, 129, 0.08)";

  return (
    <svg
      viewBox="0 0 1200 420"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-80 select-none"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="heroGlowLeft" cx="10%" cy="60%" r="55%">
          <stop offset="0%" stopColor="rgba(212, 245, 56, 0.22)" />
          <stop offset="100%" stopColor="rgba(9, 11, 13, 0)" />
        </radialGradient>
        <radialGradient id="heroGlowNode" cx="52%" cy="48%" r="35%">
          <stop offset="0%" stopColor={hasFault ? "rgba(212, 245, 56, 0.16)" : "rgba(16, 185, 129, 0.16)"} />
          <stop offset="100%" stopColor="rgba(9, 11, 13, 0)" />
        </radialGradient>
        <linearGradient id="roadFade" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="rgba(255,255,255,0.02)" />
          <stop offset="50%" stopColor="rgba(255,255,255,0.12)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0.02)" />
        </linearGradient>
      </defs>

      <rect width="1200" height="420" fill="url(#heroGlowLeft)" />
      <rect width="1200" height="420" fill="url(#heroGlowNode)" />

      {/* Isometric Grid Roads & Fiber Links */}
      <g stroke="url(#roadFade)" strokeWidth="1.1">
        <path d="M 120 340 L 620 50" />
        <path d="M 240 410 L 820 75" />
        <path d="M 380 420 L 980 75" />
        <path d="M 180 120 L 760 450" />
        <path d="M 380 30 L 990 380" />
        <path d="M 560 -20 L 1140 315" />
        {/* Roundabout / Core Router Ring */}
        <ellipse cx="775" cy="242" rx="44" ry="25" stroke="rgba(255,255,255,0.16)" strokeWidth="1.5" />
        <ellipse cx="775" cy="242" rx="22" ry="12" stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" />
      </g>

      {/* Background Isometric Blocks (Dimmed Wireframe) */}
      <g stroke="rgba(255,255,255,0.16)" strokeWidth="1" fill="rgba(18, 22, 26, 0.72)">
        {/* Left Cluster */}
        <polygon points="330,150 385,118 440,150 385,182" />
        <polygon points="330,150 385,182 385,260 330,228" />
        <polygon points="440,150 385,182 385,260 440,228" />

        <polygon points="420,95 470,66 520,95 470,124" />
        <polygon points="420,95 470,124 470,210 420,181" />
        <polygon points="520,95 470,124 470,210 520,181" />

        {/* Back Tall Tower */}
        <polygon points="590,42 645,10 700,42 645,74" />
        <polygon points="590,42 645,74 645,180 590,148" />
        <polygon points="700,42 645,74 645,180 700,148" />

        {/* Right Cluster */}
        <polygon points="720,96 775,64 830,96 775,128" />
        <polygon points="720,96 775,128 775,200 720,168" />
        <polygon points="830,96 775,128 775,200 830,168" />

        <polygon points="815,135 875,100 935,135 875,170" />
        <polygon points="815,135 875,170 875,245 815,210" />
        <polygon points="935,135 875,170 875,245 935,210" />

        {/* Lower Left */}
        <polygon points="270,255 320,226 370,255 320,284" />
        <polygon points="270,255 320,284 320,350 270,321" />
        <polygon points="370,255 320,284 320,350 370,321" />
      </g>

      {/* Highlighted Primary Node (Acid-Lime / Emerald Outline) */}
      <g stroke={highlightStroke} strokeWidth="2" fill={highlightFill}>
        <polygon points="545,138 602,105 659,138 602,171" />
        <polygon points="545,138 602,171 602,292 545,259" />
        <polygon points="659,138 602,171 602,292 659,259" />
        {/* Inner structural ribs */}
        <line x1="574" y1="155" x2="574" y2="275" stroke={highlightStroke} strokeOpacity="0.45" strokeWidth="1" />
        <line x1="630" y1="155" x2="630" y2="275" stroke={highlightStroke} strokeOpacity="0.45" strokeWidth="1" />
      </g>
    </svg>
  );
}

function HeroSpotlight({
  topIncident,
  activeCount,
  activeIssues,
  onNewAudit,
}: {
  topIncident: InvestigationListItem | undefined;
  activeCount: number;
  activeIssues: number;
  onNewAudit: () => void;
}) {
  const hasFault = activeIssues > 0 || (topIncident && topIncident.issue_count > 0);
  const metricValue = topIncident ? (topIncident.issue_count > 0 ? topIncident.issue_count : topIncident.inconclusive_count) : 0;

  return (
    <section className="relative overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0e1114] min-h-[260px] p-5 sm:p-7 flex flex-col justify-between shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)]">
      <IsometricTopologySvg hasFault={Boolean(hasFault)} />

      {/* Top Overlay Bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs font-medium text-zinc-400">
          <span className="font-display font-semibold tracking-tight text-white">LinkGuard</span>
          <span className="text-zinc-600">·</span>
          <span>Evidence-Based Forensics</span>
        </div>

        <div className="flex items-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-black/50 px-3 py-1 text-xs text-zinc-300 backdrop-blur-md">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            <span className="font-medium text-white">Live Data</span>
            <span className="font-mono text-zinc-400">{fmtClock(new Date().toISOString())}</span>
          </div>
        </div>
      </div>

      {/* Floating Topology Callout Pills (Desktop) */}
      <div className="pointer-events-none relative z-10 my-3 hidden md:flex items-center justify-center gap-20">
        <div className="inline-flex items-center gap-2 rounded-full border border-dashed border-white/25 bg-black/45 px-3.5 py-1.5 text-xs text-zinc-200 backdrop-blur-md">
          <span className="h-2 w-2 rounded-full bg-zinc-300" />
          <span>Core DNS Resolver · Node 08</span>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-zinc-900/75 px-3.5 py-1.5 text-xs text-white backdrop-blur-md shadow-lg">
          <span className={`h-2 w-2 rounded-full ${hasFault ? "bg-[#d4f538]" : "bg-emerald-400"}`} />
          <span>{topIncident?.target || "Edge Gateway · Port 443"}</span>
        </div>
      </div>

      {/* Bottom Row: Title + Floating Spotlight Card */}
      <div className="relative z-10 mt-4 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-3 py-0.5 text-xs font-semibold text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Engine</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white leading-[1.1]">
            Network
            <br />
            Operations Center
          </h1>
        </div>

        {/* Right Floating Glass Threat/Incident Spotlight Card */}
        <div className="w-full lg:w-[320px] rounded-2xl border border-white/[0.12] bg-[#14171a]/85 p-4 backdrop-blur-xl shadow-2xl">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span className="inline-flex items-center gap-1.5 font-medium text-zinc-200">
              <ShieldAlert className={`h-3.5 w-3.5 ${hasFault ? "text-[#d4f538]" : "text-emerald-400"}`} />
              {topIncident ? "Active Spotlight" : "System Status"}
            </span>
            <span className="truncate max-w-[140px] font-mono text-[11px] text-zinc-400">
              {topIncident?.target || `${activeCount} active`}
            </span>
          </div>

          <div className="mt-1.5 text-xs text-zinc-400 line-clamp-1">
            {topIncident ? topIncident.title.replace("[SIMULATED] ", "") : "No unresolved network faults"}
          </div>

          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-3xl font-semibold tabular-nums text-white">
              {topIncident ? metricValue : "OK"}
            </span>
            <span className={`text-xs font-medium ${hasFault ? "text-[#d4f538]" : "text-emerald-400"}`}>
              {topIncident
                ? topIncident.issue_count > 0
                  ? `${topIncident.issue_count === 1 ? "Fault" : "Faults"} · Critical`
                  : "Inconclusive"
                : "All checks clear"}
            </span>
          </div>

          <button
            className="btn btn-primary w-full mt-3.5 text-xs font-semibold"
            onClick={() => (topIncident ? go(`/investigations/${topIncident.id}`) : onNewAudit())}
          >
            <span>{topIncident ? "View Details" : "Start New Audit"}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
   INCIDENT ANALYTICS (Equalizer Trends + Horizontal Progress Breakdown)
   ============================================================================ */
function IncidentAnalytics({
  list,
  activeList,
  solvedList,
}: {
  list: InvestigationListItem[];
  activeList: InvestigationListItem[];
  solvedList: InvestigationListItem[];
}) {
  const [windowMode, setWindowMode] = useState<"all" | "active" | "solved">("all");
  const scoped = windowMode === "active" ? activeList : windowMode === "solved" ? solvedList : list;

  // Equalizer bars derived from scoped investigations (padded to 18 bars for visual rhythm)
  const bars = useMemo(() => {
    const base = scoped.slice(0, 18).reverse();
    const out: { label: string; value: number; isPeak: boolean }[] = [];
    for (let idx = 0; idx < 18; idx++) {
      const item = base[idx];
      if (item) {
        const weight = Math.max(2, item.issue_count * 3 + item.inconclusive_count * 2 + item.ok_count);
        out.push({
          label: item.title.replace("[SIMULATED] ", ""),
          value: Math.min(100, 22 + weight * 11),
          isPeak: item.issue_count > 0,
        });
      } else {
        out.push({
          label: "Baseline",
          value: 16 + ((idx * 7) % 18),
          isPeak: false,
        });
      }
    }
    return out;
  }, [scoped]);

  // Symptom / Incident Types breakdown
  const symptomCounts = useMemo(() => {
    const total = Math.max(scoped.length, 1);
    const groups = [
      { key: "dns_resolution_failure", label: "DNS Failures" },
      { key: "connection_failure", label: "TCP Refused / Reset" },
      { key: "http_error", label: "HTTP 4xx / 5xx" },
      { key: "slow_or_intermittent", label: "Latency & Drops" },
    ];
    return groups.map((g) => {
      const count = scoped.filter((i) => i.symptom === g.key).length;
      return { ...g, count, pct: Math.round((count / total) * 100) };
    });
  }, [scoped]);

  // Source breakdown
  const sourceCounts = useMemo(() => {
    const maxCount = Math.max(
      1,
      scoped.filter((i) => i.source === "live").length,
      scoped.filter((i) => i.source === "pcap").length,
      scoped.filter((i) => i.source === "both").length,
      scoped.filter((i) => i.simulated).length
    );
    return [
      { label: "Live Probes", count: scoped.filter((i) => i.source === "live" && !i.simulated).length, max: maxCount },
      { label: "PCAP Traces", count: scoped.filter((i) => i.source === "pcap" && !i.simulated).length, max: maxCount },
      { label: "Hybrid (Both)", count: scoped.filter((i) => i.source === "both" && !i.simulated).length, max: maxCount },
      { label: "Simulations", count: scoped.filter((i) => i.simulated).length, max: maxCount },
    ];
  }, [scoped]);

  return (
    <div className="glass p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-base font-semibold text-white">Incident Analytics</h2>
        <div className="inline-flex items-center rounded-full border border-white/[0.08] bg-black/30 p-0.5 text-xs">
          {(
            [
              { id: "all", label: "All" },
              { id: "active", label: "Active" },
              { id: "solved", label: "Solved" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              onClick={() => setWindowMode(opt.id)}
              className={`rounded-full px-3 py-1 font-medium transition-all ${
                windowMode === opt.id
                  ? "bg-white/[0.10] text-white border border-white/[0.14]"
                  : "text-zinc-400 hover:text-zinc-200 border border-transparent"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Trends Equalizer */}
        <div>
          <div className="text-xs font-medium text-zinc-400 mb-3">Trends</div>
          <div className="flex h-28 items-end gap-1.5 pt-2">
            {bars.map((b, idx) => (
              <div
                key={idx}
                title={`${b.label}`}
                className="flex-1 flex flex-col justify-end h-full group"
              >
                <div
                  style={{ height: `${b.value}%` }}
                  className={`w-full rounded-full transition-all duration-300 ${
                    b.isPeak
                      ? "bg-gradient-to-t from-emerald-400 to-[#d4f538] group-hover:brightness-110"
                      : "bg-zinc-600/60 group-hover:bg-zinc-400/80"
                  }`}
                />
              </div>
            ))}
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-zinc-500">
            <span>Timeline</span>
            <span>{scoped.length} records</span>
          </div>
        </div>

        {/* Incident Types */}
        <div>
          <div className="text-xs font-medium text-zinc-400 mb-3">Incident Types</div>
          <div className="space-y-3">
            {symptomCounts.map((s, idx) => (
              <div key={s.key} className="grid grid-cols-[1fr_72px_34px] items-center gap-2.5 text-xs">
                <span className="truncate text-zinc-300">{s.label}</span>
                <div className="h-1.5 w-full rounded-full bg-white/[0.08] overflow-hidden">
                  <div
                    style={{ width: `${Math.max(s.pct, s.count > 0 ? 12 : 0)}%` }}
                    className={`h-full rounded-full transition-all duration-300 ${
                      idx === 0 ? "bg-emerald-400" : "bg-zinc-300"
                    }`}
                  />
                </div>
                <span className="text-right font-mono text-[11px] text-zinc-400">{s.pct}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Incident by Source */}
        <div>
          <div className="text-xs font-medium text-zinc-400 mb-3">Incident by Source</div>
          <div className="space-y-3">
            {sourceCounts.map((s, idx) => {
              const pct = Math.round((s.count / s.max) * 100);
              return (
                <div key={s.label} className="grid grid-cols-[1fr_72px_28px] items-center gap-2.5 text-xs">
                  <span className="truncate text-zinc-300">{s.label}</span>
                  <div className="h-1.5 w-full rounded-full bg-white/[0.08] overflow-hidden">
                    <div
                      style={{ width: `${Math.max(pct, s.count > 0 ? 14 : 0)}%` }}
                      className={`h-full rounded-full transition-all duration-300 ${
                        idx === 0 ? "bg-emerald-400" : "bg-zinc-300"
                      }`}
                    />
                  </div>
                  <span className="text-right font-mono text-[11px] text-zinc-400">{s.count}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   RIGHT FEED: NETWORK INCIDENTS (Matching Guard Incidents list)
   ============================================================================ */
function IncidentFeed({
  list,
  onViewAll,
}: {
  list: InvestigationListItem[];
  onViewAll: () => void;
}) {
  return (
    <div className="glass p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-base font-semibold text-white">Network Incidents</h2>
          <span className="font-mono text-xs text-zinc-500">{list.length} total</span>
        </div>

        {list.length === 0 ? (
          <p className="text-xs text-zinc-400 py-6 text-center">No incidents recorded yet.</p>
        ) : (
          <div className="space-y-3">
            {list.slice(0, 4).map((i) => {
              const isSolved = i.status === "resolved";
              const isCrit = !isSolved && i.issue_count > 0;
              return (
                <button
                  key={i.id}
                  onClick={() => go(`/investigations/${i.id}`)}
                  className="w-full text-left flex items-start gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 transition-all hover:border-[#d4f538]/35 hover:bg-white/[0.04] group"
                >
                  <div className="flex flex-col items-center justify-center rounded-lg border border-white/[0.08] bg-black/30 px-2 py-1.5 min-w-[40px]">
                    <span className="font-display text-sm font-semibold tabular-nums text-white">
                      {isSolved ? "✓" : i.issue_count > 0 ? i.issue_count : i.inconclusive_count}
                    </span>
                    <span className="text-[9px] font-mono uppercase text-zinc-500">
                      {isSolved ? "OK" : i.issue_count > 0 ? "FLT" : "INC"}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-semibold text-zinc-100 group-hover:text-[#d4f538] transition-colors">
                        {i.title.replace("[SIMULATED] ", "")}
                      </span>
                    </div>
                    <div className="mt-0.5 text-[11px] text-zinc-500 font-mono truncate">
                      {fmtClock(i.created_at)} · {i.target || symptomLabel(i.symptom)}
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      {isSolved ? (
                        <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400">
                          Solved
                        </span>
                      ) : isCrit ? (
                        <span className="rounded-md border border-red-500/30 bg-red-500/10 px-2 py-0.5 text-[10px] font-medium text-red-400">
                          Critical
                        </span>
                      ) : (
                        <span className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-400">
                          Inconclusive
                        </span>
                      )}
                      <span className="rounded-md border border-white/[0.10] bg-white/[0.03] px-2 py-0.5 text-[10px] text-zinc-300 uppercase">
                        {i.source}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <button
        onClick={onViewAll}
        className="mt-4 flex items-center justify-end gap-1 text-xs font-medium text-zinc-400 hover:text-[#d4f538] transition-colors"
      >
        <span>View all</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

/* ============================================================================
   REFERENCE SCENARIOS & QUICKSTART
   ============================================================================ */
function Samples() {
  const { loadSample, sampleBusy, sampleError } = useApp();
  const s = useAsync(() => api.samples(), []);
  const displayed = s.data?.slice(0, 3);

  return (
    <Panel
      title="Reference Simulation Scenarios"
      icon={FlaskConical}
      actions={<SimBadge label="3 Reference Profiles" />}
      subtitle="Standard educational scenarios for testing packet traces and live diagnostic probes."
    >
      {s.error && <ErrorBox message={s.error} onRetry={s.reload} />}
      {s.loading && <SkeletonBlock rows={2} />}
      {sampleError && <div className="mb-3"><ErrorBox message={sampleError} /></div>}

      <div className="grid gap-4 md:grid-cols-3">
        {displayed?.map((x) => (
          <div
            key={x.id}
            className="glass-card flex h-full flex-col justify-between p-5 group transition-all duration-200 hover:-translate-y-0.5"
          >
            <div>
              <div className="mb-3 flex items-center justify-between">
                <span className="rounded-md border border-[#d4f538]/30 bg-[#d4f538]/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#d4f538]">
                  #{x.id}
                </span>
                <span className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 font-mono text-[10px] text-zinc-400 uppercase">
                  {symptomLabel(x.symptom).split(" ")[0]}
                </span>
              </div>
              <h3 className="font-display text-sm font-semibold text-white group-hover:text-[#d4f538] transition-colors">
                {x.title}
              </h3>
              <p className="mt-2 text-xs text-zinc-400 leading-relaxed line-clamp-3">
                {x.description}
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-white/[0.07]">
              <div className="mb-3 text-xs text-zinc-300 leading-relaxed">
                <span className="font-semibold text-emerald-400">Concept: </span>
                <span className="text-zinc-300">{x.teaches}</span>
              </div>
              <button
                className="btn-ghost btn-sm w-full text-xs hover:border-[#d4f538]/40 hover:text-[#d4f538]"
                disabled={sampleBusy !== null}
                onClick={() => void loadSample(x.id)}
              >
                {sampleBusy === x.id ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Simulating…
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5 text-[#d4f538]" />
                    Run Simulation
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function FirstRun() {
  const steps = [
    {
      icon: FlaskConical,
      title: "Load Reference Scenario",
      text: "Start with an offline simulated incident to immediately inspect rule evaluations and packet headers.",
    },
    {
      icon: PlugZap,
      title: "Run Live Network Probes",
      text: "Test DNS resolution, TCP handshake completion, and HTTP status codes against public hosts.",
    },
    {
      icon: Upload,
      title: "Analyze PCAP Capture",
      text: "Upload a Wireshark capture file (.pcap/.pcapng) for in-memory protocol flow dissection.",
    },
  ];

  return (
    <Panel title="Network Detective Quickstart" icon={Gauge}>
      <ol className="grid gap-4 md:grid-cols-3">
        {steps.map((s, i) => (
          <li key={s.title} className="glass-card p-4 sm:p-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-zinc-200">
              <span className="grid h-6 w-6 place-items-center rounded-md bg-[#d4f538]/15 font-mono text-xs text-[#d4f538] font-bold">
                {i + 1}
              </span>
              <s.icon className="h-4 w-4 text-emerald-400" />
              {s.title}
            </div>
            <p className="mt-2.5 text-xs sm:text-sm text-zinc-400 leading-relaxed">{s.text}</p>
          </li>
        ))}
      </ol>
      <div className="mt-4 flex gap-2">
        <button className="btn btn-primary" onClick={() => go("/new")}>
          <PlugZap className="h-4 w-4" />
          Start New Investigation
        </button>
      </div>
    </Panel>
  );
}

function LatestFindings({ id }: { id: string }) {
  const q = useAsync(() => api.get(id), [id]);
  if (q.loading) return <SkeletonBlock rows={2} />;
  if (q.error) return <ErrorBox message={q.error} onRetry={q.reload} />;
  const inv = q.data!;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs text-zinc-400 pb-1">
        <span>
          Investigation:{" "}
          <a className="font-semibold text-[#d4f538] hover:underline" href={`#/investigations/${inv.id}`}>
            {inv.title}
          </a>
        </span>
        <div className="flex items-center gap-2">
          {inv.status === "resolved" && (
            <span className="rounded-md border border-emerald-500/35 bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold text-emerald-300">
              Resolved ✓
            </span>
          )}
          <span className="font-mono text-zinc-400">{inv.findings.length} rule evaluation(s)</span>
        </div>
      </div>
      {inv.findings.slice(0, 3).map((f, i) => (
        <FindingCard key={f.rule_id + i} f={f} invId={inv.id} defaultOpen={i === 0} />
      ))}
      {inv.findings.length === 0 && (
        <EmptyState title="No findings generated yet">
          Attach evidence to this investigation to evaluate against diagnostic rules.
        </EmptyState>
      )}
    </div>
  );
}

/* ============================================================================
   MAIN OVERVIEW PAGE
   ============================================================================ */
export function Overview() {
  const {
    list,
    listLoading,
    listError,
    refresh,
    loadSample,
    loadNextSample,
    sampleBusy,
    lastSimulatedTitle,
    clearSimulatedNotice,
  } = useApp();
  const [tab, setTab] = useState<"active" | "solved">("active");
  const [resolvingId, setResolvingId] = useState<string | null>(null);

  const activeList = list.filter((i) => i.status !== "resolved");
  const solvedList = list.filter((i) => i.status === "resolved");

  const activeCount = activeList.length;
  const solvedCount = solvedList.length;
  const activeIssues = activeList.reduce((n, i) => n + i.issue_count, 0);
  const packets = list.reduce((n, i) => n + (i.packet_total ?? 0), 0);

  const topActive = activeList.find((i) => i.issue_count > 0) ?? activeList[0];

  const remove = async (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    try {
      await api.remove(id);
    } finally {
      refresh();
    }
  };

  const handleResolveToggle = async (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setResolvingId(id);
    try {
      await api.resolve(id);
      refresh();
    } finally {
      setResolvingId(null);
    }
  };

  const scrollToWorkbench = () => {
    document.getElementById("incident-workbench")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="space-y-6">
      {/* Operations Center Hero */}
      <HeroSpotlight
        topIncident={topActive}
        activeCount={activeCount}
        activeIssues={activeIssues}
        onNewAudit={() => go("/new")}
      />

      {/* Simulation Feedback Banner */}
      {lastSimulatedTitle && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#d4f538]/40 bg-[#d4f538]/10 px-4 py-3 text-xs sm:text-sm text-zinc-100 backdrop-blur-xl">
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-4 w-4 text-[#d4f538] shrink-0 animate-pulse" />
            <span>
              <strong className="text-[#d4f538]">Simulation Loaded:</strong> {lastSimulatedTitle} — added to Active Incidents.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              className="btn-primary btn-sm text-xs"
              onClick={() => {
                if (activeList.length > 0) go(`/investigations/${activeList[0].id}`);
              }}
            >
              Inspect Now
            </button>
            <button
              className="text-zinc-400 hover:text-white p-1"
              onClick={clearSimulatedNotice}
              title="Dismiss notice"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {listError && <ErrorBox message={listError} onRetry={refresh} />}

      {/* 4-Column KPI Row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {listLoading && list.length === 0 ? (
          Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-28" />)
        ) : (
          <>
            <div
              onClick={() => {
                setTab("active");
                scrollToWorkbench();
              }}
              className={`h-full cursor-pointer rounded-2xl transition-all ${
                tab === "active" ? "ring-1 ring-[#d4f538]/50" : "hover:brightness-105"
              }`}
            >
              <Stat
                label="Active Incidents"
                value={activeCount}
                icon={Layers}
                tone="text-white"
                hint={`${activeIssues} critical faults · ${solvedCount} solved`}
              />
            </div>

            <div className="h-full">
              <Stat
                label="Active Faults"
                value={activeIssues}
                icon={AlertOctagon}
                tone={activeIssues > 0 ? "text-[#d4f538]" : "text-emerald-400"}
                hint={
                  solvedCount > 0
                    ? `${activeIssues} remaining (${solvedCount} resolved)`
                    : "From 10 diagnostic rules"
                }
              />
            </div>

            <div
              onClick={() => {
                setTab("solved");
                scrollToWorkbench();
              }}
              className={`h-full cursor-pointer rounded-2xl transition-all ${
                tab === "solved" ? "ring-1 ring-emerald-400/50" : "hover:brightness-105"
              }`}
            >
              <Stat
                label="Solved Issues"
                value={solvedCount}
                icon={CheckCircle2}
                tone="text-emerald-400"
                hint={solvedCount > 0 ? "Verified & archived" : "0 resolved yet"}
              />
            </div>

            <div className="h-full">
              <Stat
                label="Packets Inspected"
                value={packets.toLocaleString()}
                icon={Clock}
                tone="text-white"
                hint="Across in-memory PCAP traces"
              />
            </div>
          </>
        )}
      </div>

      {list.length === 0 && !listLoading && !listError && <FirstRun />}

      {/* Analytics + Incident Feed Bento */}
      {list.length > 0 && (
        <div className="grid gap-5 xl:grid-cols-3">
          <div className="xl:col-span-2">
            <IncidentAnalytics list={list} activeList={activeList} solvedList={solvedList} />
          </div>
          <div className="xl:col-span-1">
            <IncidentFeed list={list} onViewAll={scrollToWorkbench} />
          </div>
        </div>
      )}

      {/* Full Operations Workbench (Active Table & Solved Library) */}
      {list.length > 0 && (
        <div id="incident-workbench" className="space-y-4 pt-2">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-3">
            <div className="inline-flex items-center p-1 rounded-xl bg-[#14171a] border border-white/[0.08]">
              <button
                onClick={() => setTab("active")}
                className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  tab === "active"
                    ? "bg-[#d4f538]/15 text-[#d4f538] border border-[#d4f538]/35"
                    : "text-zinc-400 hover:text-zinc-200 border border-transparent"
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                <span>Active Incidents</span>
                <span className="ml-1 rounded-md bg-white/[0.08] px-1.5 py-0.5 font-mono text-[10px] text-white">
                  {activeCount}
                </span>
              </button>

              <button
                onClick={() => setTab("solved")}
                className={`flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  tab === "solved"
                    ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/35"
                    : "text-zinc-400 hover:text-zinc-200 border border-transparent"
                }`}
              >
                <Library className="h-3.5 w-3.5" />
                <span>Solved Library</span>
                <span className="ml-1 rounded-md bg-emerald-500/20 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300">
                  {solvedCount}
                </span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                className="btn-ghost btn-sm text-xs"
                disabled={sampleBusy !== null}
                onClick={() => void loadNextSample(false)}
              >
                <Sparkles className="h-3.5 w-3.5 text-[#d4f538]" />
                <span>Simulate Next Fault</span>
              </button>
              <button
                className="btn-ghost btn-sm text-xs"
                disabled={sampleBusy !== null}
                onClick={() => void loadSample("tls-cert-expired")}
              >
                <Activity className="h-3.5 w-3.5 text-emerald-400" />
                <span>TLS Fault</span>
              </button>
            </div>
          </div>

          {tab === "active" && (
            <Panel
              title="Active Network Incidents"
              icon={Layers}
              subtitle="Live and simulated incidents pending resolution. Resolved issues move to the Solved Library."
              pad={false}
            >
              {activeList.length === 0 ? (
                <div className="p-8 text-center space-y-3">
                  <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/35">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <h3 className="font-display text-base font-semibold text-white">All Incident Queries Resolved</h3>
                  <p className="mx-auto max-w-md text-xs sm:text-sm text-zinc-400 leading-relaxed">
                    Zero active incidents remain. All resolved queries are safely archived in the Solved Library.
                  </p>
                  <div className="pt-2 flex justify-center gap-3">
                    <button className="btn-ghost btn-sm text-xs" onClick={() => setTab("solved")}>
                      <Library className="h-3.5 w-3.5 text-emerald-400" />
                      Solved Library ({solvedCount})
                    </button>
                    <button
                      className="btn-primary btn-sm text-xs"
                      disabled={sampleBusy !== null}
                      onClick={() => void loadNextSample()}
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Simulate Next Fault
                    </button>
                  </div>
                </div>
              ) : (
                <div className="relative overflow-x-auto">
                  <table className="w-full min-w-[36rem]">
                    <thead>
                      <tr>
                        <th className="th">Incident Title</th>
                        <th className="th">Source</th>
                        <th className="th">Diagnostic State</th>
                        <th className="th">Created</th>
                        <th className="th text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05]">
                      {activeList.slice(0, 10).map((i) => (
                        <tr key={i.id} className="transition-colors hover:bg-white/[0.025]">
                          <td className="td">
                            <a
                              href={`#/investigations/${i.id}`}
                              className="font-semibold text-white hover:text-[#d4f538] transition-colors focus-visible:outline-none"
                            >
                              {i.title}
                            </a>
                            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                              <span className="text-zinc-400">{symptomLabel(i.symptom)}</span>
                              {i.target ? (
                                <span className="rounded-md border border-white/[0.10] bg-white/[0.04] px-1.5 py-0.5 font-mono text-[#d4f538] text-[11px]">
                                  {i.target}
                                </span>
                              ) : null}
                            </div>
                          </td>
                          <td className="td whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <span className="rounded-md border border-white/[0.10] bg-white/[0.03] px-2 py-0.5 font-mono text-xs text-zinc-300 uppercase">
                                {i.source}
                              </span>
                              {i.simulated && <SimBadge />}
                            </div>
                          </td>
                          <td className="td whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              {i.issue_count > 0 ? (
                                <span className="inline-flex items-center gap-1.5 rounded-md border border-red-500/35 bg-red-500/10 px-2.5 py-1 font-mono text-xs font-semibold text-red-400">
                                  <span className="h-1.5 w-1.5 rounded-full bg-red-400 animate-pulse" />
                                  {i.issue_count} {i.issue_count === 1 ? "Fault" : "Faults"}
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-1 font-mono text-xs font-semibold text-emerald-400">
                                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                                  Clean
                                </span>
                              )}
                              {i.inconclusive_count > 0 && (
                                <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-500/35 bg-amber-500/10 px-2 py-0.5 font-mono text-xs font-semibold text-amber-400">
                                  {i.inconclusive_count} Inc
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="td whitespace-nowrap font-mono text-xs text-zinc-400">
                            {fmtTime(i.created_at)}
                          </td>
                          <td className="td text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                className="btn-ghost btn-sm border-emerald-500/30 text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 text-xs"
                                disabled={resolvingId === i.id}
                                onClick={(e) => void handleResolveToggle(i.id, e)}
                                title="Mark this issue resolved and move to Solved Library"
                              >
                                {resolvingId === i.id ? (
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                ) : (
                                  <CheckCircle2 className="h-3 w-3" />
                                )}
                                <span>Resolve</span>
                              </button>
                              <button
                                className="btn-ghost btn-sm text-[#d4f538] hover:text-white text-xs"
                                onClick={() => go(`/investigations/${i.id}`)}
                              >
                                Open
                              </button>
                              <button
                                className="btn-ghost btn-sm text-zinc-400 hover:text-red-400 hover:border-red-500/35"
                                aria-label={`Delete ${i.title}`}
                                onClick={(e) => void remove(i.id, e)}
                                title="Delete investigation permanently"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Panel>
          )}

          {tab === "solved" && (
            <Panel
              title="Library of Solved Issues"
              icon={Library}
              subtitle="Historical repository of resolved network queries and remediated incidents."
              actions={
                <span className="rounded-md border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-xs font-semibold text-emerald-400">
                  {solvedCount} Resolved
                </span>
              }
              pad={false}
            >
              {solvedList.length === 0 ? (
                <div className="p-8 text-center space-y-3">
                  <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-white/[0.04] text-zinc-400 border border-white/[0.08]">
                    <Library className="h-6 w-6" />
                  </div>
                  <h3 className="font-display text-base font-semibold text-white">Library is Currently Empty</h3>
                  <p className="mx-auto max-w-md text-xs sm:text-sm text-zinc-400 leading-relaxed">
                    When you resolve an incident, it will be stored here in the Solved Library to keep your active dashboard clean.
                  </p>
                  <div className="pt-2">
                    <button className="btn-ghost btn-sm text-xs" onClick={() => setTab("active")}>
                      Return to Active Incidents
                    </button>
                  </div>
                </div>
              ) : (
                <div className="relative overflow-x-auto">
                  <table className="w-full min-w-[36rem]">
                    <thead>
                      <tr>
                        <th className="th">Remediated Incident</th>
                        <th className="th">Symptom & Target</th>
                        <th className="th">Resolution Status</th>
                        <th className="th">Logged</th>
                        <th className="th text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05]">
                      {solvedList.map((i) => (
                        <tr key={i.id} className="transition-colors hover:bg-emerald-500/[0.04]">
                          <td className="td">
                            <a
                              href={`#/investigations/${i.id}`}
                              className="font-semibold text-white hover:text-emerald-400 transition-colors"
                            >
                              {i.title}
                            </a>
                            <div className="mt-1 flex items-center gap-2 text-xs">
                              {i.simulated && <SimBadge />}
                              <span className="font-mono text-[11px] text-zinc-400">
                                {(i.packet_total ?? 0).toLocaleString()} packets
                              </span>
                            </div>
                          </td>
                          <td className="td">
                            <div className="text-xs text-zinc-300">{symptomLabel(i.symptom)}</div>
                            {i.target && (
                              <span className="mt-1 inline-block rounded border border-white/[0.10] bg-white/[0.04] px-1.5 py-0.5 font-mono text-[11px] text-zinc-300">
                                {i.target}
                              </span>
                            )}
                          </td>
                          <td className="td whitespace-nowrap">
                            <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-1 font-mono text-xs font-semibold text-emerald-400">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Solved
                            </span>
                          </td>
                          <td className="td whitespace-nowrap font-mono text-xs text-zinc-400">
                            {fmtTime(i.created_at)}
                          </td>
                          <td className="td text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                className="btn-ghost btn-sm text-xs"
                                disabled={resolvingId === i.id}
                                onClick={(e) => void handleResolveToggle(i.id, e)}
                                title="Reopen this issue and move back to Active Incidents"
                              >
                                <RotateCcw className="h-3 w-3" />
                                <span>Reopen</span>
                              </button>
                              <button
                                className="btn-ghost btn-sm text-emerald-400 text-xs"
                                onClick={() => go(`/investigations/${i.id}`)}
                              >
                                Open
                              </button>
                              <button
                                className="btn-ghost btn-sm text-zinc-400 hover:text-red-400"
                                aria-label={`Delete ${i.title}`}
                                onClick={(e) => void remove(i.id, e)}
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Panel>
          )}
        </div>
      )}

      {/* Latest Findings Preview */}
      {list.length > 0 && (
        <Panel
          title={activeList.length > 0 ? "Active Diagnostic Findings" : "Most Recent Remediated Findings"}
          icon={AlertOctagon}
          actions={
            <button
              className="btn-ghost btn-sm text-xs"
              onClick={() => go(`/investigations/${(activeList[0] ?? solvedList[0]).id}`)}
            >
              Inspect All Findings
              <ArrowRight className="h-3 w-3" />
            </button>
          }
        >
          <LatestFindings id={(activeList[0] ?? solvedList[0]).id} />
        </Panel>
      )}

      {/* Reference Scenarios Grid */}
      <Samples />
    </div>
  );
}
