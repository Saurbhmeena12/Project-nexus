import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  FlaskConical, Clock, Gauge, ChevronDown, ChevronUp, Shield,
  NotebookPen, Check, Download, Search, Database, Sparkles,
} from "lucide-react";
import { cn } from "../lib/utils";
import { createNote } from "../lib/db";
import practicals from "../data/practicals.json";
import datasets from "../data/datasets.json";
import scienceNews from "../data/science.json";

function downloadDatasetsCsv(rows: typeof datasets) {
  const header = ["Dataset", "Domain", "Size", "Format", "Updated", "License", "Source"];
  const lines = [
    header.join(","),
    ...rows.map((d) =>
      [d.name, d.domain, d.size, d.format, d.updated, d.license, d.source]
        .map((v) => `"${String(v).replaceAll('"', '""')}"`)
        .join(","),
    ),
  ];
  const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "nexus-datasets-index.csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function Lab() {
  const [openId, setOpenId] = useState<string | null>(practicals[0]?.id ?? null);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [savingId, setSavingId] = useState<string | null>(null);
  const [saveErrorId, setSaveErrorId] = useState<string | null>(null);
  const [datasetQuery, setDatasetQuery] = useState("");

  const filteredDatasets = useMemo(() => {
    const q = datasetQuery.trim().toLowerCase();
    if (!q) return datasets;
    return datasets.filter((d) =>
      `${d.name} ${d.domain} ${d.format} ${d.license} ${d.source}`.toLowerCase().includes(q),
    );
  }, [datasetQuery]);

  async function handleSaveObservation(practical: (typeof practicals)[number]) {
    setSavingId(practical.id);
    setSaveErrorId(null);
    try {
      await createNote({
        title: `Lab observation — ${practical.title}`,
        body: `${practical.observation}\n\nMaterials used: ${practical.materials.join(", ")}.\n\nMy observations:\n`,
        tag: "Lab Practicals",
      });
      setSavedIds((prev) => new Set(prev).add(practical.id));
    } catch (err) {
      console.error("Save observation failed:", err);
      setSaveErrorId(practical.id);
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="space-y-3">
        <p className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.25em] text-teal-300">
          <FlaskConical size={14} /> Practicals · Datasets · Science news
        </p>
        <h1 className="font-display text-4xl md:text-5xl font-bold text-white tracking-tight">
          Nexus <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-300 to-cyan-400">Science Lab</span>
        </h1>
        <p className="text-neutral-500 max-w-2xl">
          A creative, hands-on corner of the portal: step-by-step practical experiments you can run anywhere,
          a searchable index of new datasets, and the latest science dispatches. Save any observation
          straight into your Lab Notebook database.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6 items-start">
        {/* Practicals */}
        <section className="lg:col-span-2 space-y-5" aria-label="Practical experiments">
          <h2 className="font-display text-xl font-bold text-white">Hands-on Practicals</h2>
          {practicals.map((practical, i) => {
            const isOpen = openId === practical.id;
            const isSaved = savedIds.has(practical.id);
            return (
              <motion.article
                key={practical.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className="rounded-3xl border border-white/10 bg-panel/80 backdrop-blur overflow-hidden"
              >
                <button
                  onClick={() => setOpenId(isOpen ? null : practical.id)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center gap-4 p-6 text-left hover:bg-white/[0.02] transition-colors"
                >
                  <div className="w-11 h-11 shrink-0 rounded-xl bg-gradient-to-br from-teal-400/20 to-cyan-400/10 border border-teal-400/25 text-teal-300 flex items-center justify-center">
                    <FlaskConical size={20} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-display font-bold text-white leading-snug">{practical.title}</h3>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-[11px] font-mono text-neutral-500">
                      <span>{practical.domain}</span>
                      <span className="inline-flex items-center gap-1"><Gauge size={11} className="text-teal-300" /> {practical.difficulty}</span>
                      <span className="inline-flex items-center gap-1"><Clock size={11} className="text-teal-300" /> {practical.duration}</span>
                    </div>
                  </div>
                  {isOpen ? <ChevronUp size={18} className="text-neutral-500 shrink-0" /> : <ChevronDown size={18} className="text-neutral-500 shrink-0" />}
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="overflow-hidden"
                    >
                      <div className="px-6 pb-6 space-y-5 border-t border-white/10 pt-5">
                        <div>
                          <h4 className="text-xs font-mono uppercase tracking-widest text-neutral-400 mb-2">Materials</h4>
                          <ul className="flex flex-wrap gap-2">
                            {practical.materials.map((m) => (
                              <li key={m} className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-xs text-neutral-300">{m}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="text-xs font-mono uppercase tracking-widest text-neutral-400 mb-2">Method</h4>
                          <ol className="space-y-2">
                            {practical.steps.map((step, idx) => (
                              <li key={idx} className="flex gap-3 text-sm text-neutral-300 leading-relaxed">
                                <span className="shrink-0 w-6 h-6 rounded-lg bg-teal-400/10 border border-teal-400/25 text-teal-300 font-mono text-xs font-bold flex items-center justify-center">{idx + 1}</span>
                                <span>{step}</span>
                              </li>
                            ))}
                          </ol>
                        </div>
                        <p className="flex gap-2.5 p-4 rounded-2xl bg-amber-400/10 border border-amber-400/25 text-sm text-amber-200">
                          <Shield size={16} className="shrink-0 mt-0.5" />
                          <span><strong className="font-bold">Safety:</strong> {practical.safety}</span>
                        </p>
                        <p className="text-sm text-neutral-400 italic font-serif leading-relaxed border-l-2 border-teal-400/50 pl-4">
                          {practical.observation}
                        </p>
                        <div className="flex flex-wrap items-center gap-3">
                          {isSaved ? (
                            <span className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold bg-teal-400/15 text-teal-200 border border-teal-400/40">
                              <Check size={15} /> Saved to Notebook
                              <Link to="/notebook" className="underline underline-offset-2 hover:text-white">View notes</Link>
                            </span>
                          ) : (
                            <button
                              onClick={() => handleSaveObservation(practical)}
                              disabled={savingId === practical.id}
                              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold bg-gradient-to-r from-teal-400 to-cyan-400 text-black shadow-[0_0_20px_rgba(45,212,191,0.3)] hover:opacity-95 transition-opacity disabled:opacity-50"
                            >
                              <NotebookPen size={15} />
                              {savingId === practical.id ? "Saving to database…" : "Save observation to Notebook"}
                            </button>
                          )}
                          {saveErrorId === practical.id && (
                            <span role="alert" className="text-xs text-red-300">Save failed — database unavailable in this browser context.</span>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.article>
            );
          })}
        </section>

        {/* New in science */}
        <section className="space-y-5 lg:sticky lg:top-8" aria-label="New in science">
          <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
            <Sparkles size={18} className="text-teal-300" /> New in Science
          </h2>
          {scienceNews.map((item, i) => (
            <motion.article
              key={item.title}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 + i * 0.07 }}
              className="p-5 rounded-3xl border border-white/10 bg-panel/80 backdrop-blur hover:border-teal-400/30 transition-colors space-y-2"
            >
              <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono uppercase tracking-widest">
                <span className="px-2 py-0.5 rounded-md bg-teal-400/10 text-teal-300 border border-teal-400/25">{item.tag}</span>
                <span className="text-neutral-500">{item.date}</span>
              </div>
              <h3 className="font-display font-bold text-white leading-snug">{item.title}</h3>
              <p className="text-xs text-neutral-500 font-mono">{item.source}</p>
              <p className="text-sm text-neutral-400 leading-relaxed">{item.summary}</p>
            </motion.article>
          ))}
        </section>
      </div>

      {/* New data explorer */}
      <section className="space-y-5" aria-label="Dataset explorer">
        <div className="flex flex-col md:flex-row md:items-end gap-4">
          <div className="space-y-1.5">
            <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
              <Database size={18} className="text-teal-300" /> New Data Explorer
            </h2>
            <p className="text-sm text-neutral-500">Fresh datasets from Nexus and partner open-data programmes. Export the current view as CSV.</p>
          </div>
          <div className="flex gap-3 md:ml-auto w-full md:w-auto">
            <label className="relative flex-1 md:w-72">
              <span className="sr-only">Search datasets</span>
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500 pointer-events-none" />
              <input
                type="search"
                value={datasetQuery}
                onChange={(e) => setDatasetQuery(e.target.value)}
                placeholder="Search datasets…"
                className="w-full bg-neutral-950/70 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-teal-400/60 transition-colors"
              />
            </label>
            <button
              onClick={() => downloadDatasetsCsv(filteredDatasets)}
              disabled={filteredDatasets.length === 0}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold bg-gradient-to-r from-teal-400 to-cyan-400 text-black hover:opacity-95 transition-opacity disabled:opacity-40 whitespace-nowrap"
            >
              <Download size={15} /> CSV
            </button>
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-panel/80 backdrop-blur overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[760px]">
              <thead>
                <tr className="border-b border-white/10 text-left text-[10px] font-mono uppercase tracking-widest text-neutral-500">
                  <th scope="col" className="px-6 py-4 font-medium">Dataset</th>
                  <th scope="col" className="px-4 py-4 font-medium">Domain</th>
                  <th scope="col" className="px-4 py-4 font-medium">Size</th>
                  <th scope="col" className="px-4 py-4 font-medium">Format</th>
                  <th scope="col" className="px-4 py-4 font-medium">Updated</th>
                  <th scope="col" className="px-4 py-4 font-medium">License</th>
                  <th scope="col" className="px-6 py-4 font-medium">Source</th>
                </tr>
              </thead>
              <tbody>
                {filteredDatasets.map((d) => (
                  <tr key={d.name} className="border-b border-white/5 last:border-0 hover:bg-white/[0.03] transition-colors">
                    <td className="px-6 py-4 font-bold text-white">{d.name}</td>
                    <td className="px-4 py-4 text-neutral-400">{d.domain}</td>
                    <td className="px-4 py-4 font-mono text-xs text-neutral-400 whitespace-nowrap">{d.size}</td>
                    <td className="px-4 py-4"><span className="px-2 py-0.5 rounded bg-teal-400/10 text-teal-300 border border-teal-400/25 text-[10px] font-mono uppercase tracking-widest">{d.format}</span></td>
                    <td className="px-4 py-4 font-mono text-xs text-neutral-400 whitespace-nowrap">{d.updated}</td>
                    <td className="px-4 py-4 text-neutral-400 whitespace-nowrap">{d.license}</td>
                    <td className="px-6 py-4 text-neutral-400 whitespace-nowrap">{d.source}</td>
                  </tr>
                ))}
                {filteredDatasets.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-10 text-center text-neutral-500">
                      No datasets match “{datasetQuery.trim()}”.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
        <p className="text-xs text-neutral-600 font-mono">
          Showing {filteredDatasets.length} of {datasets.length} datasets · full research data files live in Free Resources
        </p>
      </section>
    </div>
  );
}
