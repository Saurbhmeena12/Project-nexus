import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { Rocket, ArrowUpRight, User } from "lucide-react";
import { cn } from "../lib/utils";
import projects from "../data/projects.json";

const ALL = "All";
const STATUSES = [ALL, "Active", "Recruiting", "Completed"] as const;

const statusStyles: Record<string, string> = {
  Active: "bg-teal-400/15 text-teal-300 border-teal-400/40",
  Recruiting: "bg-amber-400/15 text-amber-300 border-amber-400/40",
  Completed: "bg-white/5 text-neutral-400 border-white/15",
};

export default function Projects() {
  const [activeStatus, setActiveStatus] = useState<(typeof STATUSES)[number]>(ALL);

  const filtered = useMemo(
    () => projects.filter((p) => activeStatus === ALL || p.status === activeStatus),
    [activeStatus],
  );

  return (
    <div className="space-y-10">
      <div className="space-y-3">
        <p className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.25em] text-teal-300">
          <Rocket size={14} /> Research programmes & open projects
        </p>
        <h1 className="font-display text-4xl md:text-5xl font-bold text-white tracking-tight">
          Science <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-300 to-cyan-400">Projects</span>
        </h1>
        <p className="text-neutral-500 max-w-2xl">
          The institute&apos;s active and completed projects — from the quantum coherence platform to
          citizen-science field kits anyone can join. Recruiting projects welcome new contributors.
        </p>
      </div>

      {/* Status filter */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by project status">
        {STATUSES.map((status) => {
          const count = status === ALL ? projects.length : projects.filter((p) => p.status === status).length;
          return (
            <button
              key={status}
              onClick={() => setActiveStatus(status)}
              aria-pressed={activeStatus === status}
              className={cn(
                "px-4 py-1.5 rounded-full text-xs font-bold border transition-all",
                activeStatus === status
                  ? "bg-gradient-to-r from-teal-400 to-cyan-400 text-black border-transparent"
                  : "border-white/12 text-neutral-400 hover:text-white hover:border-white/25 bg-white/[0.03]",
              )}
            >
              {status} <span className="font-mono opacity-70">({count})</span>
            </button>
          );
        })}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <AnimatePresence mode="popLayout">
          {filtered.map((project, i) => (
            <motion.article
              key={project.id}
              layout
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ delay: Math.min(i * 0.05, 0.25) }}
              className="group p-7 rounded-3xl border border-white/10 bg-panel/80 backdrop-blur hover:border-teal-400/40 transition-all flex flex-col"
            >
              <div className="flex items-center justify-between gap-3 mb-4">
                <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-neutral-500">{project.domain}</span>
                <span className={cn("px-2.5 py-1 rounded-full text-[10px] font-mono uppercase tracking-widest border inline-flex items-center gap-1.5", statusStyles[project.status])}>
                  <span className={cn("w-1.5 h-1.5 rounded-full", project.status === "Active" ? "bg-teal-400 animate-pulse" : project.status === "Recruiting" ? "bg-amber-400 animate-pulse" : "bg-neutral-500")} />
                  {project.status}
                </span>
              </div>

              <h2 className="font-display text-xl font-bold text-white leading-snug group-hover:text-teal-200 transition-colors">
                {project.title}
              </h2>
              <p className="text-sm text-neutral-400 leading-relaxed mt-2 flex-1">{project.summary}</p>

              <div className="mt-5 space-y-2">
                <div className="flex justify-between text-[11px] font-mono text-neutral-500">
                  <span>Progress</span>
                  <span className="text-teal-300">{project.progress}%</span>
                </div>
                <div
                  className="h-1.5 rounded-full bg-white/5 overflow-hidden"
                  role="progressbar"
                  aria-valuenow={project.progress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${project.title} progress`}
                >
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: `${project.progress}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.9, ease: "easeOut" }}
                    className="h-full rounded-full bg-gradient-to-r from-teal-400 to-cyan-400"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 mt-5">
                {project.tags.map((tag) => (
                  <span key={tag} className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[10px] uppercase font-mono tracking-widest text-neutral-400">
                    {tag}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 mt-6 pt-5 border-t border-white/10">
                <span className="inline-flex items-center gap-1.5 text-xs text-neutral-400">
                  <User size={13} className="text-teal-300" /> {project.lead}
                </span>
                <Link
                  to={project.link.path}
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-teal-300 hover:text-teal-200 transition-colors"
                >
                  {project.link.label} <ArrowUpRight size={15} />
                </Link>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
