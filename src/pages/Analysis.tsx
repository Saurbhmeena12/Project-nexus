import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import { Info, Download, Filter, Radio } from "lucide-react";
import { cn } from "../lib/utils";
import LiveTelemetry from "../components/LiveTelemetry";
import { useTheme } from "../lib/theme";
import data from "../data/analysis.json";

const { trendData, compositionData } = data;

type TimeRange = "all" | "morning" | "afternoon";

const TIME_RANGES: { id: TimeRange; label: string }[] = [
  { id: "all", label: "Full day" },
  { id: "morning", label: "Morning (08–12)" },
  { id: "afternoon", label: "Afternoon (13–18)" },
];

const tooltipStyle = {
  contentStyle: { backgroundColor: "#101418", border: "1px solid rgba(255,255,255,0.12)", borderRadius: "12px" },
  itemStyle: { color: "#fff", fontSize: "12px" },
  labelStyle: { color: "#a3a3a3", fontSize: "11px" },
};

export default function Analysis() {
  const { theme } = useTheme();
  const [timeRange, setTimeRange] = useState<TimeRange>("all");
  const [showSignal, setShowSignal] = useState(true);
  const [showEntropy, setShowEntropy] = useState(true);

  const filteredTrendData = useMemo(() => {
    if (timeRange === "all") return trendData;
    return trendData.filter((point) => {
      const hour = parseInt(point.time.split(":")[0], 10);
      return timeRange === "morning" ? hour < 13 : hour >= 13;
    });
  }, [timeRange]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div className="space-y-2">
          <p className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.25em] text-teal-300">
            <Radio size={13} /> Signal Analysis
          </p>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-white tracking-tight">
            Correlation <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-300 to-cyan-400">Matrix v4.2</span>
          </h1>
          <p className="text-neutral-500 font-mono text-xs uppercase tracking-wider">Synchronous correlation · live + recorded channels</p>
        </div>
        <a
          href="/dataset_v42.csv"
          download
          className="flex items-center gap-2 bg-gradient-to-r from-teal-400 to-cyan-400 text-black px-5 py-2.5 rounded-xl text-sm font-bold shadow-[0_0_24px_rgba(45,212,191,0.3)] hover:opacity-95 transition-opacity"
        >
          <Download size={15} /> Export Dataset
        </a>
      </div>

      {/* NEW in v2: live telemetry deck */}
      <LiveTelemetry />

      {/* Recorded-data filters */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-4 p-4 rounded-2xl border border-white/10 bg-panel/80 backdrop-blur">
        <span className="flex items-center gap-2 text-sm font-bold text-white">
          <Filter size={14} className="text-teal-300" /> Recorded Data Filters
        </span>
        <div className="flex p-1 bg-neutral-950 border border-white/10 rounded-xl w-fit" role="group" aria-label="Time range">
          {TIME_RANGES.map((range) => (
            <button
              key={range.id}
              onClick={() => setTimeRange(range.id)}
              aria-pressed={timeRange === range.id}
              className={cn(
                "px-4 py-1.5 rounded-lg text-sm font-bold transition-all",
                timeRange === range.id
                  ? "bg-gradient-to-r from-teal-400 to-cyan-400 text-black"
                  : "text-neutral-400 hover:text-neutral-200"
              )}
            >
              {range.label}
            </button>
          ))}
        </div>
        <div className="flex gap-2 lg:ml-auto">
          {[
            { label: "Primary Signal", active: showSignal, toggle: () => setShowSignal((v) => !v), dot: "bg-teal-400" },
            { label: "System Entropy", active: showEntropy, toggle: () => setShowEntropy((v) => !v), dot: "bg-amber-400" },
          ].map((series) => (
            <button
              key={series.label}
              onClick={series.toggle}
              aria-pressed={series.active}
              className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono uppercase tracking-wider border transition-all",
                series.active
                  ? "border-white/15 text-neutral-200 bg-white/5"
                  : "border-white/10 text-neutral-600 bg-transparent line-through"
              )}
            >
              <span className={cn("w-2 h-2 rounded-full", series.dot)} />
              {series.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main chart */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="lg:col-span-2 p-6 rounded-3xl border border-white/10 bg-panel/80 backdrop-blur"
        >
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
              Temporal Signal Variance <Info size={14} className="text-neutral-500" />
            </h3>
            <div className="flex items-center gap-4 text-xs font-mono">
              <div className={cn("flex items-center gap-2 transition-opacity", !showSignal && "opacity-30")}>
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: theme.primary }} />
                <span className="text-neutral-400 uppercase tracking-tighter">Primary Signal</span>
              </div>
              <div className={cn("flex items-center gap-2 transition-opacity", !showEntropy && "opacity-30")}>
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: theme.entropy }} />
                <span className="text-neutral-400 uppercase tracking-tighter">System Entropy</span>
              </div>
            </div>
          </div>

          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={filteredTrendData}>
                <defs>
                  <linearGradient id="colorSignal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={theme.primary} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={theme.primary} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" vertical={false} />
                <XAxis dataKey="time" stroke="#525252" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#525252" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(val) => `${val}k`} />
                <Tooltip {...tooltipStyle} />
                {showSignal && (
                  <Area type="monotone" dataKey="signal" stroke={theme.primary} strokeWidth={2} fillOpacity={1} fill="url(#colorSignal)" />
                )}
                {showEntropy && (
                  <Area type="monotone" dataKey="entropy" stroke={theme.entropy} strokeWidth={2} fill="transparent" />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Side details */}
        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15 }}
            className="p-6 rounded-3xl border border-white/10 bg-panel/80 backdrop-blur"
          >
            <h3 className="font-display text-lg font-bold text-white mb-6">Sub-Atomic Distribution</h3>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={compositionData} layout="vertical">
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" stroke="#a3a3a3" fontSize={12} width={80} axisLine={false} tickLine={false} />
                  <Tooltip {...tooltipStyle} />
                  <Bar dataKey="value" fill={theme.primary} radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-xs text-neutral-500 mt-4 leading-relaxed font-mono">
              Current distribution reflects a 12% shift from baseline measurements taken in Q1. High density of bosons suggests pre-entanglement state.
            </p>
          </motion.div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-teal-400/10 border border-teal-400/25">
              <div className="text-neutral-400 text-[10px] font-mono uppercase tracking-widest">Confidence Score</div>
              <div className="text-xl font-bold text-teal-300 font-mono mt-1">98.4%</div>
            </div>
            <div className="p-4 rounded-2xl bg-amber-400/10 border border-amber-400/25">
              <div className="text-neutral-400 text-[10px] font-mono uppercase tracking-widest">Error Margin</div>
              <div className="text-xl font-bold text-amber-300 font-mono mt-1">±0.02</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
