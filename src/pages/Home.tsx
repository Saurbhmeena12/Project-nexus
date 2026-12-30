import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { Sparkles, ArrowRight, Activity, Zap, Shield, Microscope, BookOpen } from "lucide-react";
import { getResearchSummary, isAIEnabled } from "../lib/gemini";
import researchData from "../data/research.json";

export default function Home() {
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

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-neutral-900 border border-neutral-800 p-8 md:p-16">
        <div className="relative z-10 max-w-2xl space-y-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-mono tracking-widest uppercase"
          >
            <Microscope size={14} /> Active Research Project
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-6xl font-bold tracking-tighter text-white"
          >
            {researchData.project}
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-lg text-neutral-400 italic font-serif"
          >
            {researchData.missionStatement}
          </motion.p>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="pt-4"
          >
            <div className="flex flex-wrap gap-3">
              <Link
                to="/analysis"
                className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-black px-6 py-3 rounded-xl font-bold transition-all"
              >
                Explore Data <ArrowRight size={18} />
              </Link>
              <Link
                to="/publications"
                className="flex items-center gap-2 bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-white px-6 py-3 rounded-xl font-bold transition-all"
              >
                <BookOpen size={18} /> Publications
              </Link>
            </div>
          </motion.div>
        </div>
        
        {/* Abstract design elements */}
        <div className="absolute top-0 right-0 w-1/2 h-full hidden lg:block opacity-20 pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-l from-emerald-500/30 to-transparent" />
          <svg className="w-full h-full text-emerald-500" viewBox="0 0 100 100" preserveAspectRatio="none">
            <path d="M0,50 Q25,0 50,50 T100,50" fill="none" stroke="currentColor" strokeWidth="0.5" />
            <path d="M0,60 Q25,10 50,60 T100,60" fill="none" stroke="currentColor" strokeWidth="0.2" />
            <path d="M0,40 Q25,-10 50,40 T100,40" fill="none" stroke="currentColor" strokeWidth="0.2" />
          </svg>
        </div>
      </section>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Overall Progress", value: `${researchData.progress}%`, icon: Activity },
          { label: "Active Nodes", value: researchData.activeNodes, icon: Zap },
          { label: "Data Throughput", value: researchData.dataThroughput, icon: Shield },
          { label: "Efficiency Gain", value: researchData.efficiencyGain, icon: Activity },
        ].map((metric, i) => (
          <motion.div
            key={metric.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-2 hover:border-emerald-500/50 transition-colors cursor-default"
          >
            <div className="flex justify-between items-start">
              <span className="text-neutral-500 text-xs font-mono uppercase tracking-wider">{metric.label}</span>
              <metric.icon className="text-emerald-500" size={16} />
            </div>
            <div className="text-2xl font-bold font-mono text-white tracking-tight">{metric.value}</div>
            {metric.label === "Overall Progress" && (
              <div
                className="h-1.5 rounded-full bg-neutral-800 overflow-hidden"
                role="progressbar"
                aria-valuenow={researchData.progress}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Overall research progress"
              >
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${researchData.progress}%` }}
                  transition={{ duration: 1, delay: 0.3 }}
                  className="h-full rounded-full bg-emerald-500"
                />
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {/* AI Insight Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center gap-3">
            <Sparkles className="text-emerald-400" size={24} />
            <h2 className="text-2xl font-bold text-white tracking-tight">AI Synthesis Analysis</h2>
            {!isAIEnabled && (
              <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-500 border border-neutral-800 rounded-full px-2.5 py-1">
                Offline synthesis — configure Gemini for live AI
              </span>
            )}
          </div>
          <div className="p-8 rounded-3xl bg-emerald-500/5 border border-emerald-500/10 min-h-[200px]">
            {loading ? (
              <div className="flex flex-col gap-4 animate-pulse">
                <div className="h-4 bg-emerald-500/20 rounded w-3/4"></div>
                <div className="h-4 bg-emerald-500/20 rounded w-full"></div>
                <div className="h-4 bg-emerald-500/20 rounded w-5/6"></div>
              </div>
            ) : (
              <p className="text-emerald-100/80 leading-relaxed font-sans prose prose-invert max-w-none">
                {summary}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-white tracking-tight">Recent Findings</h2>
          <div className="space-y-4">
            {researchData.recentFindings.map((finding, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + i * 0.1 }}
                className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 text-sm text-neutral-400 hover:text-neutral-200 transition-colors"
              >
                <span className="text-emerald-500 font-mono mr-2">[{i+1}]</span>
                {finding}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
