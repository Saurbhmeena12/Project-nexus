import { useEffect, useMemo, useState, type FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  NotebookPen, Pin, PinOff, Pencil, Trash, Plus, Search, SearchX,
  Database, Tag, CalendarClock,
} from "lucide-react";
import { cn } from "../lib/utils";
import {
  listNotes, createNote, updateNote, deleteNote, seedNotesIfEmpty, type LabNote,
} from "../lib/db";
import sampleNotes from "../data/notes.json";

const ALL_TAGS = "All";

export default function Notebook() {
  const [notes, setNotes] = useState<LabNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);

  // Composer / editor state
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tag, setTag] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Browse state
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState(ALL_TAGS);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await seedNotesIfEmpty(sampleNotes);
        const all = await listNotes();
        if (!cancelled) setNotes(all);
      } catch (err) {
        console.error("Notebook database error:", err);
        if (!cancelled) setDbError("The browser database is unavailable in this context (private/incognito mode?), so notes cannot be saved right now.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const tags = useMemo(
    () => [ALL_TAGS, ...Array.from(new Set(notes.map((n) => n.tag))).sort()],
    [notes],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return notes.filter((note) => {
      if (activeTag !== ALL_TAGS && note.tag !== activeTag) return false;
      if (!q) return true;
      return `${note.title} ${note.body} ${note.tag}`.toLowerCase().includes(q);
    });
  }, [notes, query, activeTag]);

  const pinnedCount = notes.filter((n) => n.pinned).length;
  const canSave = title.trim().length > 0 && body.trim().length > 0 && !saving && !dbError;

  function resetComposer() {
    setTitle("");
    setBody("");
    setTag("");
    setEditingId(null);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!canSave) return;
    setSaving(true);
    try {
      if (editingId) {
        await updateNote(editingId, { title, body, tag });
        setNotes((prev) =>
          prev.map((n) =>
            n.id === editingId
              ? { ...n, title: title.trim(), body: body.trim(), tag: tag.trim() || "General", updatedAt: Date.now() }
              : n,
          ).sort((a, b) => (a.pinned !== b.pinned ? (a.pinned ? -1 : 1) : b.updatedAt - a.updatedAt)),
        );
      } else {
        await createNote({ title, body, tag });
        setNotes(await listNotes());
      }
      resetComposer();
    } catch (err) {
      console.error("Save note failed:", err);
      setDbError("Saving failed — the browser database could not be written.");
    } finally {
      setSaving(false);
    }
  }

  async function handleTogglePin(note: LabNote) {
    try {
      await updateNote(note.id, { pinned: !note.pinned });
      setNotes((prev) =>
        prev
          .map((n) => (n.id === note.id ? { ...n, pinned: !note.pinned, updatedAt: Date.now() } : n))
          .sort((a, b) => (a.pinned !== b.pinned ? (a.pinned ? -1 : 1) : b.updatedAt - a.updatedAt)),
      );
    } catch (err) {
      console.error("Pin toggle failed:", err);
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteNote(id);
      setNotes((prev) => prev.filter((n) => n.id !== id));
      if (editingId === id) resetComposer();
    } catch (err) {
      console.error("Delete failed:", err);
    } finally {
      setConfirmDeleteId(null);
    }
  }

  function handleEdit(note: LabNote) {
    setEditingId(note.id);
    setTitle(note.title);
    setBody(note.body);
    setTag(note.tag);
    document.getElementById("notebook-composer")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const inputClass =
    "w-full bg-neutral-950/70 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-teal-400/60 transition-colors";

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="space-y-3">
        <p className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.25em] text-teal-300">
          <Database size={13} /> IndexedDB · stored locally in your browser
        </p>
        <h1 className="font-display text-4xl md:text-5xl font-bold text-white tracking-tight">
          Lab <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-300 to-cyan-400">Notebook</span>
        </h1>
        <p className="text-neutral-500 max-w-2xl">
          Persistent research notes backed by a real browser database — capture hypotheses, replication
          checklists and review questions. Everything stays on this device; nothing leaves the browser.
        </p>
        <div className="flex flex-wrap gap-2 text-[11px] font-mono uppercase tracking-widest text-neutral-400">
          <span className="px-3 py-1 rounded-full border border-white/10 bg-white/5">{notes.length} notes</span>
          <span className="px-3 py-1 rounded-full border border-teal-400/25 bg-teal-400/10 text-teal-200">{pinnedCount} pinned</span>
        </div>
      </div>

      {dbError && (
        <p role="alert" className="p-4 rounded-2xl border border-amber-400/30 bg-amber-400/10 text-amber-200 text-sm">
          {dbError}
        </p>
      )}

      {/* Composer */}
      <form
        id="notebook-composer"
        onSubmit={handleSave}
        className="p-6 rounded-3xl border border-white/10 bg-panel/80 backdrop-blur space-y-4 scroll-mt-28"
      >
        <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
          {editingId ? <Pencil size={17} className="text-teal-300" /> : <Plus size={17} className="text-teal-300" />}
          {editingId ? "Edit note" : "New note"}
        </h2>
        <label className="block">
          <span className="sr-only">Note title</span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Note title — e.g. Coherence replication checklist" className={inputClass} required />
        </label>
        <label className="block">
          <span className="sr-only">Note body</span>
          <textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write the observation, hypothesis, or TODO…" rows={4} className={cn(inputClass, "resize-y leading-relaxed")} required />
        </label>
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
          <label className="relative sm:w-56">
            <Tag size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500 pointer-events-none" />
            <span className="sr-only">Tag</span>
            <input value={tag} onChange={(e) => setTag(e.target.value)} placeholder="Tag (e.g. Experiments)" list="notebook-tags" className={cn(inputClass, "pl-9")} />
            <datalist id="notebook-tags">
              {tags.filter((t) => t !== ALL_TAGS).map((t) => <option key={t} value={t} />)}
            </datalist>
          </label>
          <span className="text-xs text-neutral-600 font-mono sm:ml-1">
            {body.length} chars · “General” if empty
          </span>
          <div className="flex gap-2 sm:ml-auto">
            {editingId && (
              <button type="button" onClick={resetComposer} className="px-4 py-2.5 rounded-xl text-sm font-bold border border-white/15 text-neutral-300 hover:bg-white/5 transition-colors">
                Cancel edit
              </button>
            )}
            <button
              type="submit"
              disabled={!canSave}
              className="px-5 py-2.5 rounded-xl text-sm font-bold bg-gradient-to-r from-teal-400 to-cyan-400 text-black shadow-[0_0_20px_rgba(45,212,191,0.3)] hover:opacity-95 transition-opacity disabled:opacity-40 disabled:shadow-none"
            >
              {saving ? "Saving…" : editingId ? "Save changes" : "Add to notebook"}
            </button>
          </div>
        </div>
      </form>

      {/* Search + tag filters */}
      <div className="flex flex-col md:flex-row md:items-center gap-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by tag">
          {tags.map((t) => (
            <button
              key={t}
              onClick={() => setActiveTag(t)}
              aria-pressed={activeTag === t}
              className={cn(
                "px-4 py-1.5 rounded-full text-xs font-bold border transition-all",
                activeTag === t
                  ? "bg-gradient-to-r from-teal-400 to-cyan-400 text-black border-transparent"
                  : "border-white/12 text-neutral-400 hover:text-white hover:border-white/25 bg-white/[0.03]",
              )}
            >
              {t}
            </button>
          ))}
        </div>
        <label className="relative md:ml-auto w-full md:w-72">
          <span className="sr-only">Search notes</span>
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500 pointer-events-none" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search notes…" className={cn(inputClass, "rounded-full pl-10")} />
        </label>
      </div>

      {/* Notes list */}
      {loading ? (
        <div className="grid gap-4" aria-label="Loading notes">
          {[0, 1, 2].map((i) => (
            <div key={i} className="p-6 rounded-3xl border border-white/10 bg-panel/60 animate-pulse space-y-3">
              <div className="h-5 bg-white/10 rounded w-1/3" />
              <div className="h-4 bg-white/5 rounded w-full" />
              <div className="h-4 bg-white/5 rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-12 rounded-3xl border border-dashed border-white/15 text-center space-y-4">
          {notes.length === 0 ? <NotebookPen size={28} className="mx-auto text-neutral-600" /> : <SearchX size={28} className="mx-auto text-neutral-600" />}
          <p className="text-neutral-400">
            {notes.length === 0
              ? "No notes yet — write your first entry in the composer above. It will be stored in the browser database."
              : <>No notes match{activeTag !== ALL_TAGS && <> tag “<span className="text-white font-bold">{activeTag}</span>”</>}{query.trim() && <> and “<span className="text-teal-300">{query.trim()}</span>”</>}.</>}
          </p>
          {notes.length > 0 && (
            <button
              onClick={() => { setQuery(""); setActiveTag(ALL_TAGS); }}
              className="text-sm font-bold text-teal-300 hover:text-teal-200 transition-colors"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-4">
          <AnimatePresence mode="popLayout">
            {filtered.map((note) => (
              <motion.article
                key={note.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                className={cn(
                  "group p-6 rounded-3xl border bg-panel/80 backdrop-blur transition-colors",
                  note.pinned ? "border-teal-400/35" : "border-white/10 hover:border-teal-400/25",
                )}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-teal-400/10 text-[10px] uppercase font-mono tracking-widest text-teal-300 border border-teal-400/25">
                        {note.tag}
                      </span>
                      <span className="flex items-center gap-1 text-[11px] text-neutral-500 font-mono">
                        <CalendarClock size={12} />
                        {new Date(note.updatedAt).toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" })}
                        {" · "}
                        {new Date(note.updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                      {note.pinned && <Pin size={13} className="text-teal-300" aria-label="Pinned" />}
                    </div>
                    <h3 className="font-display text-lg font-bold text-white leading-snug">{note.title}</h3>
                  </div>
                  <div className="flex shrink-0 gap-1.5">
                    <button
                      onClick={() => handleTogglePin(note)}
                      aria-pressed={note.pinned}
                      aria-label={note.pinned ? `Unpin "${note.title}"` : `Pin "${note.title}"`}
                      title={note.pinned ? "Unpin" : "Pin to top"}
                      className={cn(
                        "p-2 rounded-lg border transition-colors",
                        note.pinned
                          ? "border-teal-400/40 bg-teal-400/15 text-teal-300"
                          : "border-white/10 text-neutral-400 hover:text-white hover:bg-white/5",
                      )}
                    >
                      {note.pinned ? <PinOff size={15} /> : <Pin size={15} />}
                    </button>
                    <button
                      onClick={() => handleEdit(note)}
                      aria-label={`Edit "${note.title}"`}
                      title="Edit note"
                      className="p-2 rounded-lg border border-white/10 text-neutral-400 hover:text-white hover:bg-white/5 transition-colors"
                    >
                      <Pencil size={15} />
                    </button>
                    {confirmDeleteId === note.id ? (
                      <button
                        onClick={() => handleDelete(note.id)}
                        className="px-3 py-2 rounded-lg text-xs font-bold bg-red-500 text-white hover:bg-red-400 transition-colors"
                      >
                        Confirm delete
                      </button>
                    ) : (
                      <button
                        onClick={() => setConfirmDeleteId(note.id)}
                        aria-label={`Delete "${note.title}"`}
                        title="Delete note"
                        className="p-2 rounded-lg border border-white/10 text-neutral-400 hover:text-red-300 hover:border-red-400/40 transition-colors"
                      >
                        <Trash size={15} />
                      </button>
                    )}
                  </div>
                </div>
                <p className="mt-3 text-sm text-neutral-300 leading-relaxed whitespace-pre-wrap">{note.body}</p>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
