import { NavLink, useLocation } from "react-router-dom";
import { Atom, BarChart3, FlaskConical, BookOpen, NotebookPen, Users, Menu, X, Activity, SwatchBook, Microscope, Rocket, GraduationCap, Palette } from "lucide-react";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "../lib/utils";
import researchData from "../data/research.json";
import { useTheme } from "../lib/theme";

const navItems = [
  { name: "Overview", path: "/", icon: Atom, hint: "Programme status" },
  { name: "Analysis", path: "/analysis", icon: BarChart3, hint: "Live telemetry & charts" },
  { name: "Science Lab", path: "/lab", icon: Microscope, hint: "Practicals, data & news" },
  { name: "Projects", path: "/projects", icon: Rocket, hint: "Research programmes" },
  { name: "Publications", path: "/publications", icon: BookOpen, hint: "Paper library" },
  { name: "Free Resources", path: "/resources", icon: GraduationCap, hint: "Papers, data, UI/UX & tools" },
  { name: "Methodology", path: "/methodology", icon: FlaskConical, hint: "Core techniques" },
  { name: "Notebook", path: "/notebook", icon: NotebookPen, hint: "Database-backed notes" },
  { name: "Team", path: "/team", icon: Users, hint: "Researchers" },
];

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav className="space-y-1" aria-label="Primary">
      {navItems.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          end={item.path === "/"}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              "group relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all",
              isActive
                ? "bg-gradient-to-r from-teal-400/15 to-cyan-400/5 text-teal-200 border border-teal-400/30"
                : "text-neutral-400 hover:text-white hover:bg-white/5 border border-transparent"
            )
          }
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-1 rounded-full bg-gradient-to-b from-teal-300 to-cyan-400" />
              )}
              <item.icon size={18} className={isActive ? "text-teal-300" : "text-neutral-500 group-hover:text-teal-300 transition-colors"} />
              <span className="flex flex-col">
                <span>{item.name}</span>
                <span className="text-[11px] text-neutral-500 font-normal">{item.hint}</span>
              </span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

function ThemePicker() {
  const { theme, themes, setThemeById, customHex, setCustomColor } = useTheme();
  return (
    <div className="mt-6">
      <p className="px-3.5 mb-2 text-[10px] font-mono uppercase tracking-[0.25em] text-neutral-600 flex items-center gap-1.5">
        <SwatchBook size={12} className="text-teal-300" /> Accent Theme
      </p>
      <div className="flex items-center gap-2 px-3.5" role="group" aria-label="Accent theme">
        {themes.map((t) => (
          <button
            key={t.id}
            onClick={() => setThemeById(t.id)}
            aria-pressed={theme.id === t.id}
            aria-label={`${t.name} theme`}
            title={t.name}
            style={{ background: `linear-gradient(135deg, ${t.primary}, ${t.secondary})` }}
            className={
              "w-8 h-8 rounded-full transition-transform hover:scale-110 " +
              (theme.id === t.id ? "ring-2 ring-white/80 ring-offset-2 ring-offset-neutral-950 scale-105" : "opacity-70 hover:opacity-100")
            }
          />
        ))}
        <label
          title="Custom colour — pick any colour"
          className={
            "relative w-8 h-8 rounded-full cursor-pointer overflow-hidden flex items-center justify-center transition-transform hover:scale-110 " +
            (theme.id === "custom" ? "ring-2 ring-white/80 ring-offset-2 ring-offset-neutral-950 scale-105" : "opacity-70 hover:opacity-100")
          }
          style={{ background: `conic-gradient(from 0deg, #f87171, #fbbf24, #34d399, #38bdf8, #a78bfa, #f472b6, #f87171)` }}
        >
          <Palette size={14} className="text-black pointer-events-none" />
          <span className="sr-only">Custom colour theme</span>
          <input
            type="color"
            value={customHex}
            onChange={(e) => setCustomColor(e.target.value)}
            className="absolute inset-0 opacity-0 cursor-pointer"
            aria-label="Pick a custom accent colour"
          />
        </label>
        <span className="ml-1 text-[11px] font-mono text-neutral-400">{theme.name}</span>
      </div>
    </div>
  );
}

function SidebarBody({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex flex-col h-full">
      <NavLink to="/" onClick={onNavigate} className="flex items-center gap-3 px-2 py-1 group">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-400 to-cyan-500 flex items-center justify-center text-black shadow-[0_0_24px_rgba(45,212,191,0.35)] group-hover:shadow-[0_0_32px_rgba(45,212,191,0.55)] transition-shadow">
          <Atom size={22} />
        </div>
        <div className="flex flex-col">
          <span className="font-display font-bold text-white tracking-tight leading-none">NEXUS</span>
          <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-teal-300/80">Research Portal</span>
        </div>
      </NavLink>

      <div className="mt-8 flex-1 overflow-y-auto">
        <p className="px-3.5 mb-2 text-[10px] font-mono uppercase tracking-[0.25em] text-neutral-600">Instrument Deck</p>
        <NavList onNavigate={onNavigate} />
      </div>

      {/* Accent theme picker */}
      <ThemePicker />

      {/* Network status card */}
      <div className="mt-6 p-4 rounded-2xl border border-white/10 bg-white/[0.03] space-y-3">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-60" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-400" />
          </span>
          <span className="text-xs font-bold text-white flex items-center gap-1.5">
            <Activity size={13} className="text-teal-300" /> Sensor Network
          </span>
          <span className="ml-auto text-[10px] font-mono text-neutral-500">v2.2.0</span>
        </div>
        <div className="flex items-baseline justify-between text-[11px] font-mono text-neutral-500">
          <span>{researchData.activeNodes} nodes online</span>
          <span className="text-teal-300">{researchData.progress}%</span>
        </div>
        <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
          <div className="h-full rounded-full bg-gradient-to-r from-teal-400 to-cyan-400" style={{ width: `${researchData.progress}%` }} />
        </div>
      </div>
    </div>
  );
}

export default function Sidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-72 z-40 flex-col border-r border-white/10 bg-neutral-950/80 backdrop-blur-xl px-5 py-6">
        <SidebarBody />
      </aside>

      {/* Mobile top bar */}
      <header className="lg:hidden fixed top-0 inset-x-0 z-40 h-16 bg-neutral-950/85 backdrop-blur-xl border-b border-white/10 px-4 flex items-center justify-between">
        <NavLink to="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-teal-400 to-cyan-500 flex items-center justify-center text-black">
            <Atom size={20} />
          </div>
          <span className="font-display font-bold text-white tracking-tight">NEXUS</span>
        </NavLink>
        <button
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isOpen}
          aria-controls="mobile-sidebar"
          className="p-2 rounded-lg text-neutral-300 hover:text-white hover:bg-white/5"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </header>

      {/* Mobile drawer */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
            />
            <motion.aside
              id="mobile-sidebar"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.25 }}
              className="lg:hidden fixed inset-y-0 left-0 z-50 w-72 border-r border-white/10 bg-neutral-950 px-5 py-6"
            >
              <SidebarBody onNavigate={() => setIsOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
