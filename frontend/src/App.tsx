import {
  Activity,
  BookOpenCheck,
  ExternalLink,
  FileText,
  FlaskConical,
  LayoutDashboard,
  Menu,
  PackageSearch,
  PlusCircle,
  RefreshCw,
  ShieldCheck,
  X,
} from "lucide-react";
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
  { to: "/", key: "", label: "Overview", icon: LayoutDashboard },
  { to: "/new", key: "new", label: "New Audit", icon: PlusCircle },
  { to: "/packets", key: "packets", label: "Packets", icon: PackageSearch },
  { to: "/reports", key: "reports", label: "Reports", icon: FileText },
  { to: "/rules", key: "rules", label: "Rules", icon: BookOpenCheck },
];

function BackendStatusPill() {
  const { health, healthError } = useApp();
  const up = !!health && !healthError;
  return (
    <div
      className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 text-xs font-medium"
      role="status"
      title={up ? `LinkGuard Engine v${health!.version}` : "Backend status"}
    >
      <span className="relative flex h-2 w-2">
        {up && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />}
        <span
          className={`relative inline-flex h-2 w-2 rounded-full ${
            up ? "bg-emerald-400 shadow-[0_0_8px_#10b981]" : healthError ? "bg-red-500" : "bg-zinc-500"
          }`}
        />
      </span>
      <span className={up ? "text-emerald-400" : healthError ? "text-red-400" : "text-zinc-400"}>
        {up ? `Live v${health!.version}` : healthError ? "Offline" : "Connecting…"}
      </span>
    </div>
  );
}

function Topbar({ onMenu, active }: { onMenu: () => void; active: string }) {
  const { refresh, loadNextSample, sampleBusy } = useApp();
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = () => {
    setRefreshing(true);
    refresh();
    setTimeout(() => setRefreshing(false), 450);
  };

  return (
    <header className="no-print sticky top-0 z-30 border-b border-white/[0.06] bg-[#090b0d]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
        {/* Brand + Mobile Menu */}
        <div className="flex items-center gap-3">
          <button
            className="btn-ghost btn-sm lg:hidden"
            onClick={onMenu}
            aria-label="Toggle navigation"
          >
            <Menu className="h-4 w-4" />
          </button>

          <a href="#/" className="flex items-center gap-2.5 group">
            <span className="grid h-8 w-8 place-items-center rounded-lg border border-[#d4f538]/40 bg-[#d4f538]/10 text-[#d4f538] transition-all group-hover:shadow-[0_0_16px_rgba(212,245,56,0.3)]">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <span className="font-display text-sm font-semibold tracking-tight text-white">
              LinkGuard
            </span>
          </a>

          {/* Desktop Nav Pills */}
          <nav className="hidden lg:flex items-center gap-1 ml-4 rounded-full border border-white/[0.07] bg-white/[0.02] p-1" aria-label="Main">
            {NAV.map((n) => {
              const on = active === n.key;
              return (
                <a
                  key={n.key}
                  href={`#${n.to}`}
                  aria-current={on ? "page" : undefined}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-all ${
                    on
                      ? "bg-white/[0.10] text-white shadow-sm"
                      : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]"
                  }`}
                >
                  <n.icon className={`h-3.5 w-3.5 ${on ? "text-[#d4f538]" : ""}`} />
                  <span>{n.label}</span>
                </a>
              );
            })}
          </nav>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <BackendStatusPill />
          </div>

          <a
            href="https://linkguard-de1c.onrender.com/#/"
            target="_blank"
            rel="noreferrer"
            className="hidden xl:inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.02] px-3 py-1 text-xs text-zinc-300 hover:border-[#d4f538]/40 hover:text-[#d4f538] transition-colors"
            title="Live Cloud Deployment on Render"
          >
            <span>Cloud</span>
            <ExternalLink className="h-3 w-3" />
          </a>

          <button
            className="btn-ghost btn-sm hidden sm:inline-flex text-xs rounded-full"
            disabled={sampleBusy !== null}
            onClick={() => void loadNextSample(false)}
            title="Simulate a network incident"
          >
            <FlaskConical className={`h-3.5 w-3.5 text-[#d4f538] ${sampleBusy ? "animate-spin" : ""}`} />
            <span>{sampleBusy ? "Simulating…" : "Simulate"}</span>
          </button>

          <button
            className="btn-ghost btn-sm rounded-full"
            onClick={handleRefresh}
            title="Refresh telemetry"
            aria-label="Refresh telemetry"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin text-[#d4f538]" : ""}`} />
          </button>

          <button
            className="btn-primary btn-sm rounded-full px-3.5 text-xs"
            onClick={() => go("/new")}
          >
            <PlusCircle className="h-3.5 w-3.5" />
            <span>New Audit</span>
          </button>
        </div>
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
    <div className="flex min-h-full flex-col">
      <Topbar onMenu={() => setMenu((m) => !m)} active={active} />

      {/* Mobile Drawer */}
      {menu && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/75 backdrop-blur-sm" onClick={() => setMenu(false)} />
          <div className="relative z-10 w-64 bg-[#0e1114] border-r border-white/[0.08] p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-white/[0.07]">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-[#d4f538]" />
                  <span className="font-display font-semibold text-white">LinkGuard</span>
                </div>
                <button className="btn-ghost btn-xs" onClick={() => setMenu(false)} aria-label="Close menu">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <nav className="mt-4 space-y-1">
                {NAV.map((n) => {
                  const on = active === n.key;
                  return (
                    <a
                      key={n.key}
                      href={`#${n.to}`}
                      onClick={() => setMenu(false)}
                      className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-medium ${
                        on ? "bg-[#d4f538]/15 text-[#d4f538]" : "text-zinc-400 hover:bg-white/[0.04] hover:text-white"
                      }`}
                    >
                      <n.icon className="h-4 w-4" />
                      <span>{n.label}</span>
                    </a>
                  );
                })}
              </nav>
            </div>
            <div className="space-y-2 border-t border-white/[0.07] pt-3">
              <BackendStatusPill />
              <a
                href="https://linkguard-de1c.onrender.com/#/"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.02] px-3 py-2 text-xs text-zinc-300"
              >
                <span>Live Cloud</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1">
        <div className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6 lg:py-6">
          <Routes />
        </div>
      </main>
    </div>
  );
}

export function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}

export default App;
