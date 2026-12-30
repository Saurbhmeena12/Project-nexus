import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { GraduationCap, Search, SearchX, ExternalLink, BadgeCheck } from "lucide-react";
import { cn } from "../lib/utils";
import resources from "../data/resources.json";

const ALL = "All";

export default function Resources() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState(ALL);

  const categories = useMemo(
    () => [ALL, ...Array.from(new Set(resources.map((r) => r.category)))],
    [],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return resources.filter((r) => {
      if (activeCategory !== ALL && r.category !== activeCategory) return false;
      if (!q) return true;
      return `${r.name} ${r.desc} ${r.tag} ${r.level}`.toLowerCase().includes(q);
    });
  }, [query, activeCategory]);

  return (
    <div className="space-y-10">
      <div className="space-y-3">
        <p className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.25em] text-teal-300">
          <GraduationCap size={14} /> Free forever · no paywalls
        </p>
        <h1 className="font-display text-4xl md:text-5xl font-bold text-white tracking-tight">
          Free <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-300 to-cyan-400">Resources</span>
        </h1>
        <p className="text-neutral-500 max-w-2xl">
          A hand-picked library of free research papers, datasets, courses, design assets and publishing
          tools — including UI/UX resources for building your own science platform. Every link is free to use.
        </p>
      </div>

      {/* Search + category chips */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Resource category">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              aria-pressed={activeCategory === cat}
              className={cn(
                "px-4 py-1.5 rounded-full text-xs font-bold border transition-all",
                activeCategory === cat
                  ? "bg-gradient-to-r from-teal-400 to-cyan-400 text-black border-transparent"
                  : "border-white/12 text-neutral-400 hover:text-white hover:border-white/25 bg-white/[0.03]",
              )}
            >
              {cat}
            </button>
          ))}
        </div>
        <label className="relative lg:ml-auto w-full lg:w-80">
          <span className="sr-only">Search resources</span>
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search resources…"
            className="w-full bg-neutral-950/70 border border-white/10 rounded-full py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-teal-400/60 transition-colors"
          />
        </label>
      </div>

      <p className="text-xs font-mono text-neutral-500 -mt-4">
        Showing <span className="text-teal-300">{filtered.length}</span> of {resources.length} free resources
      </p>

      {filtered.length === 0 ? (
        <div className="p-12 rounded-3xl border border-dashed border-white/15 text-center space-y-4">
          <SearchX size={28} className="mx-auto text-neutral-600" />
          <p className="text-neutral-400">
            No resources match{query.trim() && <> “<span className="text-teal-300">{query.trim()}</span>”</>}
            {activeCategory !== ALL && <> in <span className="text-white font-bold">{activeCategory}</span></>}.
          </p>
          <button
            onClick={() => { setQuery(""); setActiveCategory(ALL); }}
            className="text-sm font-bold text-teal-300 hover:text-teal-200 transition-colors"
          >
            Clear search & filters
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
          <AnimatePresence mode="popLayout">
            {filtered.map((res, i) => (
              <motion.article
                key={res.id}
                layout
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ delay: Math.min(i * 0.03, 0.3) }}
                className="group p-6 rounded-3xl border border-white/10 bg-panel/80 backdrop-blur hover:border-teal-400/40 transition-all flex flex-col"
              >
                <div className="flex items-center gap-2 mb-3">
                  <span className="px-2 py-0.5 rounded-md bg-teal-400/10 text-[10px] uppercase font-mono tracking-widest text-teal-300 border border-teal-400/25">
                    {res.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-widest text-teal-300">
                    <BadgeCheck size={12} /> Free
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold text-white leading-snug group-hover:text-teal-200 transition-colors">
                  {res.name}
                </h3>
                <p className="text-sm text-neutral-400 leading-relaxed mt-2 flex-1">{res.desc}</p>
                <div className="flex items-center gap-2 mt-4 text-[11px] font-mono text-neutral-500">
                  <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10">{res.tag}</span>
                  <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10">{res.level}</span>
                </div>
                <a
                  href={res.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={`Visit ${res.name} (opens in a new tab)`}
                  className="mt-5 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold border border-teal-400/30 text-teal-300 hover:bg-gradient-to-r hover:from-teal-400 hover:to-cyan-400 hover:text-black hover:border-transparent transition-all"
                >
                  Visit resource <ExternalLink size={15} />
                </a>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
