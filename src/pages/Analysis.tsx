import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import { Info, Download, Filter } from "lucide-react";
import { cn } from "../lib/utils";
import data from "../data/analysis.json";

const { trendData, compositionData } = data;

type TimeRange = "all" | "morning" | "afternoon";

const TIME_RANGES: { id: TimeRange; label: string }[] = [
  { id: "all", label: "Full day" },
  { id: "morning", label: "Morning (08–12)" },
  { id: "afternoon", label: "Afternoon (13–18)" },
];

export default function Analysis() {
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
    <div className="space-y-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-bold text-white tracking-tight">Signal Analysis</h1>
          <p className="text-neutral-500 font-mono text-sm mt-1 uppercase tracking-wider">Synchronous Correlation Matrix v4.2</p>
        </div>
        <a
          href="/dataset_v42.csv"
          download
          className="flex items-center gap-2 bg-emerald-500 text-black px-4 py-2 rounded-lg text-sm font-bold hover:bg-emerald-400 transition-colors"
        >
          <Download size={14} /> Export Dataset
        </a>
      </div>

      {/* Filter controls */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-4 p-4 rounded-2xl bg-neutral-900 border border-neutral-800">
        <span className="flex items-center gap-2 text-sm font-bold text-white">
          <Filter size={14} className="text-emerald-400" /> Filter Parameters
        </span>
        <div className="flex p-1 bg-neutral-950 border border-neutral-800 rounded-xl w-fit" role="group" aria-label="Time range">
          {TIME_RANGES.map((range) => (
            <button
              key={range.id}
              onClick={() => setTimeRange(range.id)}
              aria-pressed={timeRange === range.id}
              className={cn(
                "px-4 py-1.5 rounded-lg text-sm font-bold transition-all",
                timeRange === range.id
                  ? "bg-emerald-500 text-black"
                  : "text-neutral-400 hover:text-neutral-200"
              )}
            >
              {range.label}
            </button>
          ))}
        </div>
        <div className="flex gap-2 lg:ml-auto">
          {[
            { label: "Primary Signal", active: showSignal, toggle: () => setShowSignal((v) => !v), dot: "bg-emerald-500" },
            { label: "System Entropy", active: showEntropy, toggle: () => setShowEntropy((v) => !v), dot: "bg-orange-500" },
          ].map((series) => (
            <button
              key={series.label}
              onClick={series.toggle}
              aria-pressed={series.active}
              className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono uppercase tracking-wider border transition-all",
                series.active
                  ? "border-neutral-700 text-neutral-200 bg-neutral-800"
                  : "border-neutral-800 text-neutral-600 bg-transparent line-through"
              )}
            >
              <span className={cn("w-2 h-2 rounded-full", series.dot)} />
              {series.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chart */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="lg:col-span-2 p-6 rounded-3xl bg-neutral-900 border border-neutral-800"
        >
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              Temporal Signal Variance <Info size={14} className="text-neutral-500" />
            </h3>
            <div className="flex items-center gap-4 text-xs font-mono">
              <div className={cn("flex items-center gap-2 transition-opacity", !showSignal && "opacity-30")}>
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="text-neutral-400 uppercase tracking-tighter">Primary Signal</span>
              </div>
              <div className={cn("flex items-center gap-2 transition-opacity", !showEntropy && "opacity-30")}>
                <div className="w-2 h-2 rounded-full bg-orange-500" />
                <span className="text-neutral-400 uppercase tracking-tighter">System Entropy</span>
              </div>
            </div>
          </div>
          
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="colorSignal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
                <XAxis 
                  dataKey="time" 
                  stroke="#525252" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false} 
                />
                <YAxis 
                  stroke="#525252" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false} 
                  tickFormatter={(val) => `${val}k`}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#171717', border: '1px solid #404040', borderRadius: '12px' }}
                  itemStyle={{ color: '#fff', fontSize: '12px' }}
                />
                {showSignal && (
                  <Area
                    type="monotone"
                    dataKey="signal"
                    stroke="#10b981"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorSignal)"
                  />
                )}
                {showEntropy && (
                  <Area
                    type="monotone"
                    dataKey="entropy"
                    stroke="#f97316"
                    strokeWidth={2}
                    fill="transparent"
                  />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Side Details */}
        <div className="space-y-8">
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="p-6 rounded-3xl bg-neutral-900 border border-neutral-800"
          >
            <h3 className="text-lg font-bold text-white mb-6">Sub-Atomic Distribution</h3>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={compositionData} layout="vertical">
                  <XAxis type="number" hide />
                  <YAxis 
                    dataKey="name" 
                    type="category" 
                    stroke="#a3a3a3" 
                    fontSize={12} 
                    width={80} 
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#171717', border: '1px solid #404040', borderRadius: '12px' }}
                  />
                  <Bar dataKey="value" fill="#10b981" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-xs text-neutral-500 mt-4 leading-relaxed font-mono">
              Current distribution reflects a 12% shift from baseline measurements taken in Q1. High density of bosons suggests pre-entanglement state.
            </p>
          </motion.div>

          {/* Quick Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20">
              <div className="text-neutral-400 text-[10px] font-mono uppercase tracking-widest">Confidence Score</div>
              <div className="text-xl font-bold text-emerald-400 font-mono">98.4%</div>
            </div>
            <div className="p-4 rounded-2xl bg-orange-500/10 border border-orange-500/20">
              <div className="text-neutral-400 text-[10px] font-mono uppercase tracking-widest">Error Margin</div>
              <div className="text-xl font-bold text-orange-400 font-mono">±0.02</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
