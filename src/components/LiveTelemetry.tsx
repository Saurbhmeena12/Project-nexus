import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Play, Pause, Radio, Waves, Gauge, BrainCircuit } from "lucide-react";
import { cn } from "../lib/utils";
import { useTheme } from "../lib/theme";

interface TelemetryPoint {
  t: string;
  signal: number;
  entropy: number;
}

const NODES = ["NODE_01", "NODE_02", "NODE_03", "NODE_04"] as const;
const SPEEDS = [1, 2, 4] as const;
const WINDOW = 24;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const timeLabel = (date: Date) =>
  date.toLocaleTimeString([], { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" });

/** One step of the simulated sensor random-walk from the previous sample. */
function nextSample(prev: { signal: number; entropy: number }, nodeIndex: number, tick: number) {
  const drift = Math.sin(tick / 6 + nodeIndex * 1.7) * 2.2;
  const signal = Math.round(clamp(prev.signal + drift + (Math.random() - 0.47) * 9, 24, 97));
  const entropy = Number(clamp(3.1 - signal / 34 + (Math.random() - 0.5) * 0.35, 0.8, 3.4).toFixed(2));
  return { signal, entropy };
}

/** Seed a plausible back-history for a node (no interval needed). */
function seedHistory(nodeIndex: number): TelemetryPoint[] {
  const points: TelemetryPoint[] = [];
  let current = { signal: 52 + nodeIndex * 7, entropy: 2.2 };
  const now = Date.now();
  for (let i = WINDOW - 1; i >= 0; i--) {
    current = nextSample(current, nodeIndex, WINDOW - i);
    points.push({ t: timeLabel(new Date(now - i * 1000)), ...current });
  }
  return points;
}

export default function LiveTelemetry() {
  const { theme } = useTheme();
  const [nodeIndex, setNodeIndex] = useState(0);
  const [running, setRunning] = useState(true);
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>(1);
  const [data, setData] = useState<TelemetryPoint[]>(() => seedHistory(0));
  const [samples, setSamples] = useState(WINDOW);

  const stateRef = useRef({ nodeIndex, tick: WINDOW });
  const dataRef = useRef(data);
  dataRef.current = data;

  // (Re)seed when the node changes.
  useEffect(() => {
    stateRef.current = { nodeIndex, tick: WINDOW };
    setData(seedHistory(nodeIndex));
    setSamples(WINDOW);
  }, [nodeIndex]);

  // Streaming interval — recreated when play/pause or speed changes.
  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => {
      const { nodeIndex: idx, tick } = stateRef.current;
      stateRef.current.tick = tick + 1;
      const last = dataRef.current[dataRef.current.length - 1] ?? { signal: 60, entropy: 2 };
      const point: TelemetryPoint = {
        t: timeLabel(new Date()),
        ...nextSample(last, idx, tick),
      };
      setData((prev) => [...prev.slice(-(WINDOW - 1)), point]);
      setSamples((n) => n + 1);
    }, 1000 / speed);
    return () => clearInterval(interval);
  }, [running, speed]);

  const latest = data[data.length - 1] ?? { signal: 0, entropy: 0, t: "" };
  const coherence = useMemo(
    () => Math.round((latest.signal / (latest.signal + latest.entropy * 12)) * 100),
    [latest],
  );

  const kpis = [
    { label: "Signal Strength", value: `${latest.signal}k`, icon: Waves, accent: "text-teal-300" },
    { label: "System Entropy", value: latest.entropy.toFixed(2), icon: Gauge, accent: "text-amber-300" },
    { label: "Coherence Index", value: `${coherence}%`, icon: BrainCircuit, accent: "text-cyan-300" },
  ];

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 rounded-3xl border border-white/10 bg-panel/80 backdrop-blur space-y-5"
      aria-label="Live telemetry simulator"
    >
      {/* Header + transport controls */}
      <div className="flex flex-col xl:flex-row xl:items-center gap-4">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-white font-display flex items-center gap-2.5">
            <Radio size={18} className="text-teal-300" />
            Live Node Telemetry
            <span
              className={cn(
                "inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 rounded-full border",
                running
                  ? "text-teal-300 border-teal-400/40 bg-teal-400/10"
                  : "text-neutral-400 border-white/10 bg-white/5",
              )}
            >
              <span className={cn("w-1.5 h-1.5 rounded-full", running ? "bg-teal-400 animate-pulse" : "bg-neutral-500")} />
              {running ? "Streaming" : "Paused"}
            </span>
          </h2>
          <p className="text-xs text-neutral-500 font-mono">
            Simulated real-time feed · {samples} samples this session · updates {speed}×/s
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 xl:ml-auto">
          {/* Node selector */}
          <div className="flex p-1 rounded-xl bg-neutral-950 border border-white/10" role="group" aria-label="Sensor node">
            {NODES.map((node, i) => (
              <button
                key={node}
                onClick={() => setNodeIndex(i)}
                aria-pressed={nodeIndex === i}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all",
                  nodeIndex === i ? "bg-gradient-to-r from-teal-400 to-cyan-400 text-black" : "text-neutral-400 hover:text-white",
                )}
              >
                {node}
              </button>
            ))}
          </div>

          {/* Speed */}
          <div className="flex p-1 rounded-xl bg-neutral-950 border border-white/10" role="group" aria-label="Stream speed">
            {SPEEDS.map((s) => (
              <button
                key={s}
                onClick={() => setSpeed(s)}
                aria-pressed={speed === s}
                className={cn(
                  "px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold transition-all",
                  speed === s ? "bg-white/10 text-white" : "text-neutral-500 hover:text-white",
                )}
              >
                {s}×
              </button>
            ))}
          </div>

          <button
            onClick={() => setRunning((r) => !r)}
            aria-pressed={running}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold bg-gradient-to-r from-teal-400 to-cyan-400 text-black hover:opacity-90 transition-opacity"
          >
            {running ? <Pause size={15} /> : <Play size={15} />}
            {running ? "Pause" : "Resume"}
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-3 gap-3">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="p-3.5 rounded-2xl border border-white/10 bg-neutral-950/60">
            <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-neutral-500">
              <kpi.icon size={12} className={kpi.accent} /> {kpi.label}
            </div>
            <div className={cn("mt-1 text-xl sm:text-2xl font-bold font-mono tracking-tight text-white")}>
              {kpi.value}
            </div>
          </div>
        ))}
      </div>

      {/* Live chart */}
      <div className="h-[240px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 5, right: 5, bottom: 0, left: -18 }}>
            <defs>
              <linearGradient id="liveSignal" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={theme.primary} stopOpacity={0.35} />
                <stop offset="95%" stopColor={theme.primary} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" vertical={false} />
            <XAxis dataKey="t" stroke="#525252" fontSize={9} tickLine={false} axisLine={false} interval={5} />
            <YAxis yAxisId="signal" stroke="#525252" fontSize={10} tickLine={false} axisLine={false} domain={[0, 100]} />
            <YAxis yAxisId="entropy" orientation="right" stroke="#525252" fontSize={10} tickLine={false} axisLine={false} domain={[0, 4]} hide />
            <Tooltip
              contentStyle={{ backgroundColor: "#101418", border: "1px solid rgba(255,255,255,0.12)", borderRadius: "12px" }}
              itemStyle={{ color: "#fff", fontSize: "12px" }}
              labelStyle={{ color: "#a3a3a3", fontSize: "11px" }}
            />
            <Area yAxisId="signal" type="monotone" dataKey="signal" name="Signal" stroke={theme.primary} strokeWidth={2} fill="url(#liveSignal)" isAnimationActive={false} dot={false} />
            <Area yAxisId="entropy" type="monotone" dataKey="entropy" name="Entropy" stroke={theme.entropy} strokeWidth={1.5} fill="transparent" isAnimationActive={false} dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.section>
  );
}
