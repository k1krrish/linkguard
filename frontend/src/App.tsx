import { Activity, BookOpenCheck, CheckCircle2, ChevronRight, ExternalLink, FileText, FlaskConical, LayoutDashboard, Menu, PackageSearch, PlusCircle, RefreshCw, ShieldCheck, Sparkles, X } from "lucide-react";
import { useEffect, useState, type ComponentType } from "react";
import { AppProvider, useApp } from "./context";
import { go, useRoute } from "./lib";
import { InvestigationDetails } from "./pages/InvestigationDetails";
import { NewInvestigation } from "./pages/NewInvestigation";
import { Overview } from "./pages/Overview";
import { PacketExplorer } from "./pages/PacketExplorer";
import { Reports } from "./pages/Reports";
import { Rules } from "./pages/Rules";

const NAV: { to: string; key: string; label: string; icon: ComponentType<{ className?: string }> }[] = [
  { to: "/", key: "", label: "Incident Overview", icon: LayoutDashboard },
  { to: "/new", key: "new", label: "New Investigation", icon: PlusCircle },
  { to: "/packets", key: "packets", label: "Packet Explorer", icon: PackageSearch },
  { to: "/reports", key: "reports", label: "Diagnostic Reports", icon: FileText },
  { to: "/rules", key: "rules", label: "Diagnostic Rules", icon: BookOpenCheck },
];

function BackendStatus() {
  const { health, healthError } = useApp();
  const up = !!health && !healthError;
  return (
    <div
      className="flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-[#14171a]/90 px-3 py-2 text-xs font-mono backdrop-blur-md"
      role="status"
    >
      <span className="relative flex h-2 w-2">
        {up && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />}
        <span className={`relative inline-flex h-2 w-2 rounded-full ${up ? "bg-emerald-400 shadow-[0_0_8px_#10b981]" : healthError ? "bg-red-500 shadow-[0_0_8px_#ef4444]" : "bg-zinc-500"}`} />
      </span>
      <span className="text-zinc-300">
        {up ? (
          <span className="text-emerald-400">
            <span className="text-zinc-500">Engine </span>v{health!.version} Active
          </span>
        ) : healthError ? (
          <span className="text-red-400">Engine Offline</span>
        ) : (
          <span className="text-zinc-400">Connecting…</span>
        )}
      </span>
    </div>
  );
}

function Sidebar({ active, onNavigate }: { active: string; onNavigate: () => void }) {
  const { list, loadSample, sampleBusy } = useApp();

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-white/[0.07] bg-[#0e1114]/95 backdrop-blur-2xl">
      {/* Brand Header */}
      <a href="#/" onClick={onNavigate} className="flex items-center gap-3 px-5 py-4 border-b border-white/[0.07] focus-visible:outline-none group">
        <span className="relative grid h-9 w-9 place-items-center rounded-xl border border-[#d4f538]/40 bg-[#d4f538]/10 text-[#d4f538] shadow-[0_0_16px_rgba(212,245,56,0.16)] group-hover:shadow-[0_0_22px_rgba(212,245,56,0.35)] transition-all">
          <ShieldCheck className="h-5 w-5" />
        </span>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-display text-sm font-bold tracking-tight text-white">LinkGuard</span>
            <span className="rounded-md border border-[#d4f538]/30 bg-[#d4f538]/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#d4f538]">
              2.0
            </span>
          </div>
          <span className="block text-[11px] text-zinc-400">Network Operations</span>
        </div>
      </a>

      {/* Main Navigation */}
      <nav className="p-3 space-y-1" aria-label="Main">
        {NAV.map((n) => {
          const on = active === n.key;
          return (
            <a
              key={n.key}
              href={`#${n.to}`}
              onClick={onNavigate}
              aria-current={on ? "page" : undefined}
              className={`group flex items-center justify-between rounded-xl px-3 py-2.5 text-xs font-medium transition-all duration-150 focus-visible:outline-none ${
                on
                  ? "bg-[#d4f538]/12 text-[#d4f538] border border-[#d4f538]/35 font-semibold"
                  : "text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100 border border-transparent"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <n.icon className={`h-4 w-4 transition-colors ${on ? "text-[#d4f538]" : "text-zinc-400 group-hover:text-zinc-200"}`} />
                <span>{n.label}</span>
              </div>
              {on && <span className="h-1.5 w-1.5 rounded-full bg-[#d4f538]" />}
            </a>
          );
        })}
      </nav>

      {/* Reference Scenario Presets */}
      <div className="px-3 pt-2">
        <div className="px-2 pb-2 flex items-center justify-between">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
            <Sparkles className="h-3 w-3 text-[#d4f538]" />
            Quick Scenarios
          </h3>
        </div>
        <div className="space-y-1">
          {[
            { id: "dns-unanswered", label: "DNS Queries Dropped" },
            { id: "tcp-refused", label: "TCP Port Refused" },
            { id: "http-503", label: "HTTP 503 Web Failure" },
          ].map((sample) => (
            <button
              key={sample.id}
              disabled={sampleBusy !== null}
              onClick={() => {
                onNavigate();
                void loadSample(sample.id);
              }}
              className="w-full text-left rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-xs transition-all hover:border-[#d4f538]/35 hover:bg-[#d4f538]/[0.06] text-zinc-300 flex items-center justify-between group"
            >
              <span className="truncate">{sample.label}</span>
              <ChevronRight className="h-3.5 w-3.5 text-zinc-500 group-hover:text-[#d4f538] transition-transform group-hover:translate-x-0.5" />
            </button>
          ))}
        </div>
      </div>

      {/* Recent Investigations */}
      <div className="mt-3 min-h-0 flex-1 overflow-y-auto px-3 border-t border-white/[0.07] pt-3">
        <h3 className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
          Recent Incidents
        </h3>
        {list.length === 0 ? (
          <p className="px-2 py-1 text-xs text-zinc-500">No telemetry logged yet.</p>
        ) : (
          list.slice(0, 5).map((i) => (
            <a
              key={i.id}
              href={`#/investigations/${i.id}`}
              onClick={onNavigate}
              className={`group mb-1.5 block rounded-xl border p-2.5 text-xs transition-all hover:border-[#d4f538]/35 hover:bg-white/[0.04] focus-visible:outline-none ${
                i.status === "resolved"
                  ? "border-emerald-500/20 bg-emerald-500/[0.04]"
                  : i.issue_count > 0
                  ? "border-red-500/20 bg-red-500/[0.04]"
                  : "border-white/[0.06] bg-white/[0.02]"
              }`}
            >
              <div className="line-clamp-1 font-medium text-zinc-200 group-hover:text-[#d4f538] transition-colors">
                {i.title}
              </div>
              <div className="mt-1 flex items-center gap-2 font-mono text-[11px] text-zinc-400">
                {i.status === "resolved" ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-400">
                    <CheckCircle2 className="h-3 w-3" />
                    Solved
                  </span>
                ) : i.issue_count > 0 ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-red-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-red-400 animate-pulse" />
                    {i.issue_count} {i.issue_count === 1 ? "Fault" : "Faults"}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-emerald-400">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Clean
                  </span>
                )}
                {i.status !== "resolved" && i.inconclusive_count > 0 && (
                  <span>· {i.inconclusive_count} inc</span>
                )}
                {i.simulated && (
                  <span className="rounded bg-emerald-500/15 px-1.5 text-emerald-300 font-mono text-[10px]">sim</span>
                )}
              </div>
            </a>
          ))
        )}
      </div>

      {/* Cloud Deployment, System About & Engine Status */}
      <div className="p-3 border-t border-white/[0.07] space-y-2">
        <a
          href="https://linkguard-de1c.onrender.com/#/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-300 hover:bg-emerald-500/15 hover:border-emerald-500/45 transition-all group"
          title="Open Live Cloud Deployment on Render"
        >
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            <span className="text-white group-hover:text-emerald-300 transition-colors">Live Cloud</span>
          </div>
          <span className="flex items-center gap-1 text-[10px] font-mono text-emerald-300/80">
            onrender.com <ExternalLink className="h-3 w-3" />
          </span>
        </a>

        <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5 text-[11px] space-y-1">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="font-semibold text-zinc-200">LinkGuard Forensics</span>
            <span className="font-mono text-[10px] text-zinc-500">CSE3003</span>
          </div>
          <a
            href="https://github.com/k1krrish/linkguard"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between pt-0.5 text-[10px] text-zinc-400 hover:text-[#d4f538] transition-colors"
          >
            <span>github.com/k1krrish/linkguard</span>
            <ExternalLink className="h-2.5 w-2.5" />
          </a>
        </div>

        <BackendStatus />
      </div>
    </aside>
  );
}

function Topbar({ onMenu, active }: { onMenu: () => void; active: string }) {
  const { refresh, loadNextSample, sampleBusy } = useApp();
  const [refreshing, setRefreshing] = useState(false);
  const title = NAV.find((n) => n.key === active)?.label ?? "Investigation";

  const handleRefresh = async () => {
    setRefreshing(true);
    refresh();
    setTimeout(() => setRefreshing(false), 450);
  };

  return (
    <header className="no-print flex h-14 items-center gap-3 border-b border-white/[0.07] bg-[#0e1114]/85 px-4 backdrop-blur-xl sm:gap-4 sm:px-6 sticky top-0 z-20">
      <button className="btn-ghost btn-sm shrink-0 lg:hidden" onClick={onMenu} aria-label="Toggle navigation">
        <Menu className="h-4 w-4" />
      </button>

      <div className="flex min-w-0 items-center gap-2.5 text-xs sm:text-sm text-zinc-400">
        <Activity className="hidden h-4 w-4 shrink-0 text-[#d4f538] sm:block" />
        <span className="hidden sm:inline font-medium text-zinc-400">LinkGuard</span>
        <span className="hidden text-zinc-600 sm:inline">/</span>
        <span className="truncate font-display font-semibold tracking-tight text-white">{title}</span>
      </div>

      <div className="ml-auto flex shrink-0 items-center gap-2">
        <button
          className="btn-ghost btn-sm hidden sm:inline-flex text-xs"
          disabled={sampleBusy !== null}
          onClick={() => void loadNextSample(false)}
          title="Simulate a different network incident (cycles through DNS, TCP, HTTP, and packet drops)"
        >
          <FlaskConical className={`h-3.5 w-3.5 text-[#d4f538] ${sampleBusy ? "animate-spin" : ""}`} />
          <span>{sampleBusy ? "Simulating…" : "Simulate"}</span>
        </button>

        <button className="btn-ghost btn-sm text-xs" onClick={handleRefresh} title="Refresh telemetry records">
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin text-[#d4f538]" : ""}`} />
          <span className="hidden sm:inline">Sync</span>
        </button>

        <button className="btn-primary btn-sm text-xs" onClick={() => go("/new")} aria-label="New investigation">
          <PlusCircle className="h-3.5 w-3.5" />
          <span>New Audit</span>
        </button>
      </div>
    </header>
  );
}

function Routes() {
  const { path } = useRoute();
  const [a, id] = path;
  if (!a) return <Overview />;
  if (a === "new") return <NewInvestigation />;
  if (a === "investigations" && id) return <InvestigationDetails id={id} />;
  if (a === "packets") return <PacketExplorer id={id} />;
  if (a === "reports") return <Reports id={id} />;
  if (a === "rules") return <Rules />;
  return <Overview />;
}

function Shell() {
  const route = useRoute();
  const [menu, setMenu] = useState(false);
  const active = route.path[0] === "investigations" ? "" : route.path[0] ?? "";
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [route.path.join("/")]);
  useEffect(() => {
    if (!window.location.hash) go("/");
  }, []);

  return (
    <div className="flex h-full">
      <div className="no-print hidden lg:block">
        <Sidebar active={active} onNavigate={() => {}} />
      </div>
      {menu && (
        <div className="no-print fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={() => setMenu(false)} />
          <div className="relative h-full w-64 shadow-2xl">
            <Sidebar active={active} onNavigate={() => setMenu(false)} />
            <button
              className="btn-ghost btn-sm absolute right-2.5 top-3"
              onClick={() => setMenu(false)}
              aria-label="Close navigation"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Topbar onMenu={() => setMenu(true)} active={active} />
        <main className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <Routes />
          </div>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
