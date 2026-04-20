import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { FileText, ChevronDown, ChevronUp, Download, Eye, Calendar, Tag } from "lucide-react";
import publications from "../data/publications.json";
import { cn } from "../lib/utils";

export default function Publications() {
  const [activeTab, setActiveTab] = useState("2026");
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const tabs = ["2026", "2025", "Archive"];
  const filteredPubs = publications.filter(p => p.year === activeTab);

  return (
    <div className="space-y-12">
      <div className="space-y-4">
        <h1 className="text-4xl font-bold text-white tracking-tight">Publications & Research Papers</h1>
        <p className="text-neutral-500 max-w-2xl">Access our library of peer-reviewed research, whitepapers, and technical documentation defining the edge of modular physics.</p>
      </div>

      {/* TABS COMPONENT */}
      <div className="flex p-1 bg-neutral-900 border border-neutral-800 rounded-2xl w-fit">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "px-6 py-2 rounded-xl text-sm font-bold tracking-tight transition-all",
              activeTab === tab 
              ? "bg-emerald-500 text-black shadow-lg" 
              : "text-neutral-400 hover:text-neutral-200"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* PUBLICATIONS LIST */}
      <div className="grid gap-6">
        <AnimatePresence mode="popLayout">
          {filteredPubs.map((pub) => (
            <motion.div
              key={pub.id}
              layout
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="p-6 rounded-3xl bg-neutral-900 border border-neutral-800 hover:border-emerald-500/30 transition-all group"
            >
              <div className="flex flex-col md:flex-row justify-between gap-4 items-start">
                <div className="space-y-3 flex-1">
                  <div className="flex flex-wrap gap-2">
                    {pub.tags.map(tag => (
                      <span key={tag} className="px-2 py-0.5 rounded-md bg-neutral-800 text-[10px] uppercase font-mono tracking-widest text-emerald-500 border border-neutral-700">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <h3 className="text-xl font-bold text-white group-hover:text-emerald-400 transition-colors leading-tight">
                    {pub.title}
                  </h3>
                  <div className="flex items-center gap-4 text-xs text-neutral-500 font-mono">
                    <span className="flex items-center gap-1"><FileText size={14} /> {pub.journal}</span>
                    <span className="flex items-center gap-1 text-neutral-600">|</span>
                    <span>{pub.authors}</span>
                  </div>
                </div>

                <div className="flex gap-2 w-full md:w-auto">
                  {/* BUTTON WITH DETAILS (Toggle) */}
                  <button 
                    onClick={() => setExpandedId(expandedId === pub.id ? null : pub.id)}
                    className={cn(
                      "flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-bold border transition-all",
                      expandedId === pub.id 
                        ? "bg-neutral-800 border-neutral-700 text-white" 
                        : "bg-neutral-900 border-neutral-800 text-neutral-300 hover:bg-neutral-800"
                    )}
                  >
                    {expandedId === pub.id ? <ChevronUp size={16} /> : <Eye size={16} />}
                    {expandedId === pub.id ? "Hide Abstract" : "View Abstract"}
                  </button>
                  <button className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500 hover:text-black transition-all">
                    <Download size={18} />
                  </button>
                </div>
              </div>

              {/* DETAILS PANEL */}
              <AnimatePresence>
                {expandedId === pub.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-6 pt-6 border-t border-neutral-800 space-y-4">
                      <p className="text-neutral-400 italic font-serif leading-relaxed">
                        {pub.abstract}
                      </p>
                      <div className="flex items-center gap-6 text-[10px] text-neutral-600 font-mono uppercase tracking-widest bg-black/20 p-3 rounded-lg">
                        <span className="flex items-center gap-2 pr-4 border-r border-neutral-800"><Calendar size={12} /> Published: March {pub.year}</span>
                        <span className="flex items-center gap-2"><Tag size={12} /> DOI: 10.1038/nexus.{pub.id}42</span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* CTA Section */}
      <div className="p-8 rounded-3xl bg-neutral-900 border border-neutral-800 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="space-y-1">
          <h4 className="text-lg font-bold text-white">Full Library Access</h4>
          <p className="text-sm text-neutral-500">Request access to restricted archival data and raw computation logs.</p>
        </div>
        <button className="bg-white text-black px-8 py-3 rounded-xl font-bold hover:bg-neutral-200 transition-all whitespace-nowrap">
          Contact Library
        </button>
      </div>
    </div>
  );
}
