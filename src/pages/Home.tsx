import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { AreaChart, Area, ResponsiveContainer, Tooltip } from "recharts";
import {
  Sparkles, ArrowRight, ArrowUpRight, Activity, Zap, Shield,
  FlaskConical, BookOpen, Users, NotebookPen, Microscope, Rocket, GraduationCap,
} from "lucide-react";
import { getResearchSummary, isAIEnabled } from "../lib/gemini";
import { useTheme } from "../lib/theme";
import researchData from "../data/research.json";
import analysisData from "../data/analysis.json";

/** Animated integer count-up (ease-out cubic, ~1.2s). */
function CountUp({ value, suffix = "" }: { value: number; suffix?: string }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const duration = 1200;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      setDisplay(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return (
    <>
      {display}
      {suffix}
    </>
  );
}

/** Circular programme-progress indicator. */
function ProgressRing({ percent }: { percent: number }) {
  const { theme } = useTheme();
  const r = 34;
  const circumference = 2 * Math.PI * r;
  return (
    <div className="relative w-24 h-24 shrink-0" role="img" aria-label={`Programme ${percent}% complete`}>
      <svg viewBox="0 0 84 84" className="w-24 h-24 -rotate-90">
        <circle cx="42" cy="42" r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="7" />
        <motion.circle
          cx="42"
          cy="42"
          r={r}
          fill="none"
          stroke="url(#ringGradient)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference * (1 - percent / 100) }}
          transition={{ duration: 1.4, ease: "easeOut", delay: 0.3 }}
        />
        <defs>
          <linearGradient id="ringGradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={theme.primary} />
            <stop offset="100%" stopColor={theme.secondary} />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-xl font-bold text-white leading-none">
          <CountUp value={percent} suffix="%" />
        </span>
        <span className="text-[9px] font-mono uppercase tracking-widest text-neutral-500 mt-1">Complete</span>
      </div>

      {/* Explore the platform */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-white font-display tracking-tight">Explore the Platform</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { title: "Science Lab", desc: "Hands-on practicals, new data & science news", path: "/lab", icon: Microscope },
            { title: "Projects", desc: "Research programmes you can join", path: "/projects", icon: Rocket },
            { title: "Free Resources", desc: "Papers, datasets, courses & UI/UX libraries", path: "/resources", icon: GraduationCap },
          ].map((tile, i) => (
            <motion.div key={tile.path} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 + i * 0.08 }}>
              <Link
                to={tile.path}
                className="group block p-6 rounded-3xl border border-white/10 bg-gradient-to-br from-teal-400/[0.08] to-transparent hover:border-teal-400/40 transition-all"
              >
                <tile.icon size={24} className="text-teal-300 group-hover:scale-110 transition-transform" />
                <p className="font-display text-lg font-bold text-white mt-3 flex items-center gap-1.5">
                  {tile.title}
                  <ArrowUpRight size={16} className="text-neutral-500 group-hover:text-teal-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                </p>
                <p className="text-sm text-neutral-500 mt-1">{tile.desc}</p>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}

const quickLinks = [
  { title: "Methodology", desc: "Inside our four core techniques", path: "/methodology", icon: FlaskConical },
  { title: "Publications", desc: "Search the paper library", path: "/publications", icon: BookOpen },
  { title: "Team", desc: "Meet the researchers", path: "/team", icon: Users },
  { title: "Lab Notebook", desc: "Your database-backed notes", path: "/notebook", icon: NotebookPen },
];

export default function Home() {
  const { theme } = useTheme();
  const [summary, setSummary] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadSummary() {
      const result = await getResearchSummary(researchData);
      setSummary(result);
      setLoading(false);
    }
    loadSummary();
  }, []);

  const metrics = [
    { label: "Overall Progress", value: <CountUp value={researchData.progress} suffix="%" />, icon: Activity },
    { label: "Active Nodes", value: <CountUp value={researchData.activeNodes} />, icon: Zap },
    { label: "Data Throughput", value: researchData.dataThroughput, icon: Shield },
    { label: "Efficiency Gain", value: researchData.efficiencyGain, icon: Activity },
  ];

  return (
    <div className="space-y-8">
      {/* Hero bento */}
      <section className="grid lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 relative overflow-hidden rounded-3xl border border-white/10 bg-panel/80 backdrop-blur p-8 md:p-12">
          <div aria-hidden="true" className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-teal-400/15 blur-[80px] pointer-events-none" />
          <div className="relative space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-400/10 border border-teal-400/25 text-teal-300 text-[11px] font-mono tracking-[0.2em] uppercase"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" />
              Active Research Programme
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 }}
              className="font-display text-4xl md:text-[3.4rem] font-bold tracking-tight leading-[1.05] text-white"
            >
              Quantum Synchronization in{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-300 to-cyan-400">Biological Systems</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.16 }}
              className="text-lg text-neutral-400 italic font-serif leading-relaxed max-w-xl"
            >
              {researchData.missionStatement}
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.24 }}
              className="flex flex-wrap gap-3 pt-2"
            >
              <Link
                to="/analysis"
                className="inline-flex items-center gap-2 bg-gradient-to-r from-teal-400 to-cyan-400 text-black px-6 py-3 rounded-xl font-bold shadow-[0_0_28px_rgba(45,212,191,0.35)] hover:shadow-[0_0_36px_rgba(45,212,191,0.55)] hover:opacity-95 transition-all"
              >
                Live Analysis <ArrowRight size={18} />
              </Link>
              <Link
                to="/publications"
                className="inline-flex items-center gap-2 border border-white/15 bg-white/5 hover:bg-white/10 text-white px-6 py-3 rounded-xl font-bold transition-all"
              >
                <BookOpen size={18} className="text-teal-300" /> Publications
              </Link>
            </motion.div>
          </div>
        </div>

        {/* Signal snapshot tile */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="lg:col-span-2 rounded-3xl border border-white/10 bg-panel/80 backdrop-blur p-6 flex flex-col"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-mono uppercase tracking-[0.25em] text-neutral-500">Signal Snapshot</p>
              <p className="font-display text-lg font-bold text-white mt-1">Today&apos;s primary signal</p>
              <p className="text-xs text-neutral-500 font-mono mt-0.5">08:00 – 18:00 · all nodes</p>
            </div>
            <ProgressRing percent={researchData.progress} />
          </div>
          <div className="flex-1 min-h-[130px] mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analysisData.trendData} margin={{ top: 4, right: 4, bottom: 0, left: 4 }}>
                <defs>
                  <linearGradient id="heroSpark" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={theme.primary} stopOpacity={0.35} />
                    <stop offset="95%" stopColor={theme.primary} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Tooltip
                  contentStyle={{ backgroundColor: "#101418", border: "1px solid rgba(255,255,255,0.12)", borderRadius: "10px" }}
                  itemStyle={{ color: "#fff", fontSize: "12px" }}
                  labelStyle={{ color: "#a3a3a3", fontSize: "11px" }}
                />
                <Area type="monotone" dataKey="signal" stroke={theme.primary} strokeWidth={2} fill="url(#heroSpark)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <Link to="/analysis" className="inline-flex items-center gap-1.5 text-sm font-bold text-teal-300 hover:text-teal-200 transition-colors mt-2">
            Open live telemetry <ArrowUpRight size={15} />
          </Link>
        </motion.div>
      </section>

      {/* Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric, i) => (
          <motion.div
            key={metric.label}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.08 }}
            className="group p-5 rounded-2xl border border-white/10 bg-panel/80 backdrop-blur hover:border-teal-400/40 transition-colors"
          >
            <div className="flex justify-between items-start">
              <span className="text-neutral-500 text-[10px] font-mono uppercase tracking-[0.2em]">{metric.label}</span>
              <metric.icon className="text-teal-300 group-hover:text-teal-200 transition-colors" size={16} />
            </div>
            <div className="text-2xl md:text-[1.7rem] font-bold font-mono text-white tracking-tight mt-2">{metric.value}</div>
          </motion.div>
        ))}
      </div>

      {/* AI synthesis + findings */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-xl font-bold text-white font-display tracking-tight flex items-center gap-2.5">
              <Sparkles className="text-teal-300" size={21} /> AI Synthesis Analysis
            </h2>
            {!isAIEnabled && (
              <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-500 border border-white/10 rounded-full px-2.5 py-1">
                Offline synthesis — configure Gemini for live AI
              </span>
            )}
          </div>
          <div className="p-7 rounded-3xl border border-teal-400/20 bg-gradient-to-br from-teal-400/[0.07] to-transparent min-h-[190px]">
            {loading ? (
              <div className="flex flex-col gap-4 animate-pulse" aria-label="Loading synthesis">
                <div className="h-4 bg-teal-400/15 rounded w-3/4" />
                <div className="h-4 bg-teal-400/15 rounded w-full" />
                <div className="h-4 bg-teal-400/15 rounded w-5/6" />
              </div>
            ) : (
              <p className="text-neutral-200/90 leading-relaxed whitespace-pre-wrap">{summary}</p>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-bold text-white font-display tracking-tight">Recent Findings</h2>
          <div className="space-y-3">
            {researchData.recentFindings.map((finding, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + i * 0.09 }}
                className="flex gap-3 p-4 rounded-2xl border border-white/10 bg-panel/80 text-sm text-neutral-300 hover:border-teal-400/30 transition-colors"
              >
                <span className="shrink-0 w-6 h-6 rounded-lg bg-gradient-to-br from-teal-400/25 to-cyan-400/10 border border-teal-400/30 text-teal-300 font-mono text-xs font-bold flex items-center justify-center">
                  {i + 1}
                </span>
                <span className="leading-relaxed">{finding}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick links */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {quickLinks.map((link, i) => (
          <motion.div key={link.path} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.08 }}>
            <Link
              to={link.path}
              className="group flex items-center gap-4 p-5 rounded-2xl border border-white/10 bg-panel/80 hover:border-teal-400/40 hover:bg-teal-400/[0.04] transition-all"
            >
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-teal-400/20 to-cyan-400/10 border border-teal-400/25 text-teal-300 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                <link.icon size={20} />
              </div>
              <div className="min-w-0">
                <p className="font-display font-bold text-white flex items-center gap-1.5">
                  {link.title}
                  <ArrowUpRight size={15} className="text-neutral-500 group-hover:text-teal-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                </p>
                <p className="text-xs text-neutral-500 mt-0.5 truncate">{link.desc}</p>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
