import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { FileText, ChevronDown, ChevronUp, Download, Eye, Calendar, Tag, Search, SearchX, Bookmark } from "lucide-react";
import { getBookmarks, toggleBookmark } from "../lib/db";
import publications from "../data/publications.json";
import { cn } from "../lib/utils";

type Publication = (typeof publications)[number];

/** Generate a plain-text citation/reprint file and trigger a browser download. */
function downloadCitation(pub: Publication) {
  const content = [
    pub.title,
    "=".repeat(pub.title.length),
    "",
    `Authors:  ${pub.authors}`,
    `Journal: ${pub.journal}`,
    `Year:    ${pub.year}`,
    `DOI:     10.1038/nexus.${pub.id}42`,
    `Tags:    ${pub.tags.join(", ")}`,
    "",
    "Abstract:",
    pub.abstract,
    "",
    "— Nexus Research Portal (nexus-institute.example)",
    "",
  ].join("\n");

  const url = URL.createObjectURL(new Blob([content], { type: "text/plain;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `nexus-${pub.id}-${pub.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60)}.txt`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

// Tabs derived from the data itself: numeric years newest-first, "Archive" last.
const tabs = Array.from(new Set(publications.map((p) => p.year))).sort((a, b) => {
  if (a === "Archive") return 1;
  if (b === "Archive") return -1;
  return Number(b) - Number(a);
});

export default function Publications() {
  const [activeTab, setActiveTab] = useState(tabs[0]);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [bookmarked, setBookmarked] = useState<Set<number>>(new Set());
  const [bookmarksOnly, setBookmarksOnly] = useState(false);

  // Bookmarks persist in IndexedDB (see src/lib/db.ts).
  useEffect(() => {
    let cancelled = false;
    getBookmarks()
      .then((keys) => { if (!cancelled) setBookmarked(new Set([...keys].map(Number))); })
      .catch((err) => console.error("Load bookmarks failed:", err));
    return () => { cancelled = true; };
  }, []);

  async function handleToggleBookmark(pubId: number) {
    try {
      const saved = await toggleBookmark(pubId);
      setBookmarked((prev) => {
        const next = new Set(prev);
        if (saved) next.add(pubId); else next.delete(pubId);
        return next;
      });
    } catch (err) {
      console.error("Toggle bookmark failed:", err);
    }
  }

  const filteredPubs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return publications.filter((p) => {
      if (p.year !== activeTab) return false;
      if (bookmarksOnly && !bookmarked.has(p.id)) return false;
      if (!q) return true;
      return [p.title, p.authors, p.journal, ...p.tags]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [activeTab, query, bookmarksOnly, bookmarked]);

  return (
    <div className="space-y-12">
      <div className="space-y-4">
        <h1 className="font-display text-4xl md:text-5xl font-bold text-white tracking-tight">Publications & Research Papers</h1>
        <p className="text-neutral-500 max-w-2xl">Access our library of peer-reviewed research, whitepapers, and technical documentation defining the edge of modular physics.</p>
      </div>

      {/* Search + tabs */}
      <div className="flex flex-col md:flex-row md:items-center gap-4">
        <div className="flex p-1 bg-neutral-900 border border-neutral-800 rounded-2xl w-fit" role="group" aria-label="Publication year">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              aria-pressed={activeTab === tab}
              className={cn(
                "px-6 py-2 rounded-xl text-sm font-bold tracking-tight transition-all",
                activeTab === tab
                  ? "bg-gradient-to-r from-teal-400 to-cyan-400 text-black shadow-[0_0_20px_rgba(45,212,191,0.3)]"
                  : "text-neutral-400 hover:text-neutral-200"
              )}
            >
              {tab}
            </button>
          ))}
        </div>
        <button
          onClick={() => setBookmarksOnly((v) => !v)}
          aria-pressed={bookmarksOnly}
          className={cn(
            "flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-bold border transition-all whitespace-nowrap",
            bookmarksOnly
              ? "bg-gradient-to-r from-teal-400 to-cyan-400 text-black border-transparent"
              : "bg-neutral-900 border border-white/10 text-neutral-400 hover:text-white"
          )}
        >
          <Bookmark size={15} className={bookmarksOnly ? "fill-black" : ""} />
          Bookmarked{bookmarked.size > 0 && <span className="font-mono text-xs">({bookmarked.size})</span>}
        </button>
        <label className="relative md:ml-auto w-full md:w-80">
          <span className="sr-only">Search publications</span>
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search title, author, journal, tag…"
            className="w-full bg-neutral-900 border border-neutral-800 rounded-2xl py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-teal-500 transition-colors"
          />
        </label>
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
              className="p-6 rounded-3xl border border-white/10 bg-panel/80 backdrop-blur hover:border-teal-400/40 transition-all group"
            >
              <div className="flex flex-col md:flex-row justify-between gap-4 items-start">
                <div className="space-y-3 flex-1">
                  <div className="flex flex-wrap gap-2">
                    {pub.tags.map(tag => (
                      <span key={tag} className="px-2 py-0.5 rounded-md bg-neutral-800 text-[10px] uppercase font-mono tracking-widest text-teal-500 border border-neutral-700">
                        {tag}
                      </span>
                    ))}
                  </div>
                  <h3 className="text-xl font-bold text-white group-hover:text-teal-400 transition-colors leading-tight">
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
                    aria-expanded={expandedId === pub.id}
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
                  <button
                    onClick={() => handleToggleBookmark(pub.id)}
                    aria-pressed={bookmarked.has(pub.id)}
                    aria-label={bookmarked.has(pub.id) ? `Remove bookmark for "${pub.title}"` : `Bookmark "${pub.title}"`}
                    title={bookmarked.has(pub.id) ? "Remove bookmark (saved in database)" : "Bookmark (saved in database)"}
                    className={cn(
                      "p-2 rounded-xl border transition-all",
                      bookmarked.has(pub.id)
                        ? "bg-teal-400/15 text-teal-300 border-teal-400/40"
                        : "bg-neutral-900 border border-white/10 text-neutral-400 hover:text-teal-300 hover:border-teal-400/40"
                    )}
                  >
                    <Bookmark size={18} className={bookmarked.has(pub.id) ? "fill-teal-300" : ""} />
                  </button>
                  <button
                    onClick={() => downloadCitation(pub)}
                    aria-label={`Download citation for "${pub.title}"`}
                    title="Download citation (.txt)"
                    className="p-2 rounded-xl bg-teal-500/10 text-teal-400 border border-teal-500/20 hover:bg-teal-500 hover:text-black transition-all"
                  >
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

        {filteredPubs.length === 0 && (
          <div className="p-12 rounded-3xl border border-dashed border-neutral-800 text-center space-y-4">
            <SearchX size={28} className="mx-auto text-neutral-600" />
            <p className="text-neutral-400">
              No publications in <span className="text-white font-bold">{activeTab}</span>
              {query.trim() && (
                <> match “<span className="text-teal-400">{query.trim()}</span>”</>
              )}
              .
            </p>
            {query.trim() && (
              <button
                onClick={() => setQuery("")}
                className="text-sm font-bold text-teal-400 hover:text-teal-300 transition-colors"
              >
                Clear search
              </button>
            )}
          </div>
        )}
      </div>

      {/* CTA Section */}
      <div className="p-8 rounded-3xl bg-neutral-900 border border-neutral-800 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="space-y-1">
          <h4 className="text-lg font-bold text-white">Full Library Access</h4>
          <p className="text-sm text-neutral-500">Request access to restricted archival data and raw computation logs.</p>
        </div>
        <a
          href="mailto:library@nexus-institute.example?subject=Full%20Library%20Access%20Request"
          className="bg-gradient-to-r from-teal-400 to-cyan-400 text-black px-8 py-3 rounded-xl font-bold hover:opacity-95 transition-opacity whitespace-nowrap"
        >
          Contact Library
        </a>
      </div>
    </div>
  );
}
