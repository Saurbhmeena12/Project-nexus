import { motion } from "motion/react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from "recharts";
import { Info, Download, Filter } from "lucide-react";

const trendData = [
  { time: "08:00", signal: 45, entropy: 2.1 },
  { time: "09:00", signal: 52, entropy: 2.3 },
  { time: "10:00", signal: 48, entropy: 2.0 },
  { time: "11:00", signal: 61, entropy: 1.8 },
  { time: "12:00", signal: 55, entropy: 2.4 },
  { time: "13:00", signal: 67, entropy: 2.2 },
  { time: "14:00", signal: 73, entropy: 1.9 },
  { time: "15:00", signal: 69, entropy: 2.0 },
  { time: "16:00", signal: 82, entropy: 1.7 },
  { time: "17:00", signal: 78, entropy: 1.8 },
  { time: "18:00", signal: 85, entropy: 1.6 },
];

const compositionData = [
  { name: "Protons", value: 400 },
  { name: "Electrons", value: 300 },
  { name: "Neutrons", value: 300 },
  { name: "Bosons", value: 200 },
];

export default function Analysis() {
  return (
    <div className="space-y-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-bold text-white tracking-tight">Signal Analysis</h1>
          <p className="text-neutral-500 font-mono text-sm mt-1 uppercase tracking-wider">Synchronous Correlation Matrix v4.2</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 bg-neutral-900 border border-neutral-800 px-4 py-2 rounded-lg text-sm hover:bg-neutral-800 transition-colors">
            <Filter size={14} /> Filter Parameters
          </button>
          <button className="flex items-center gap-2 bg-emerald-500 text-black px-4 py-2 rounded-lg text-sm font-bold hover:bg-emerald-400 transition-colors">
            <Download size={14} /> Export Dataset
          </button>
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
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="text-neutral-400 uppercase tracking-tighter">Primary Signal</span>
              </div>
              <div className="flex items-center gap-2">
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
                <Area 
                  type="monotone" 
                  dataKey="signal" 
                  stroke="#10b981" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorSignal)" 
                />
                <Area 
                  type="monotone" 
                  dataKey="entropy" 
                  stroke="#f97316" 
                  strokeWidth={2}
                  fill="transparent" 
                />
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
