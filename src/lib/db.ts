import { openDB, type DBSchema, type IDBPDatabase } from "idb";

/**
 * Nexus client database (IndexedDB, via `idb`).
 *
 * The portal is a static SPA with no backend, so persistence lives in
 * the browser: lab notes and publication bookmarks survive reloads and
 * work offline. First run seeds two sample notes (once only, guarded
 * by a meta flag) so the Notebook is never empty on first visit.
 */

export interface LabNote {
  id: string;
  title: string;
  body: string;
  tag: string;
  pinned: boolean;
  createdAt: number;
  updatedAt: number;
}

interface NexusDB extends DBSchema {
  notes: {
    key: string;
    value: LabNote;
    indexes: { "by-pinned": number };
  };
  bookmarks: {
    key: string; // publication id, stringified
    value: number; // bookmarked-at timestamp
  };
  meta: {
    key: string;
    value: unknown;
  };
}

const DB_NAME = "nexus-portal-db";
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<NexusDB>> | null = null;

function getDB(): Promise<IDBPDatabase<NexusDB>> {
  dbPromise ??= openDB<NexusDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      const notes = db.createObjectStore("notes", { keyPath: "id" });
      notes.createIndex("by-pinned", "pinned");
      db.createObjectStore("bookmarks");
      db.createObjectStore("meta");
    },
  });
  return dbPromise;
}

function newId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

/* ------------------------------- notes ------------------------------- */

export async function listNotes(): Promise<LabNote[]> {
  const db = await getDB();
  const notes = await db.getAll("notes");
  return notes.sort((a, b) =>
    a.pinned !== b.pinned ? (a.pinned ? -1 : 1) : b.updatedAt - a.updatedAt,
  );
}

export async function createNote(input: {
  title: string;
  body: string;
  tag: string;
  pinned?: boolean;
}): Promise<LabNote> {
  const db = await getDB();
  const now = Date.now();
  const note: LabNote = {
    id: newId(),
    title: input.title.trim(),
    body: input.body.trim(),
    tag: input.tag.trim() || "General",
    pinned: input.pinned ?? false,
    createdAt: now,
    updatedAt: now,
  };
  await db.put("notes", note);
  return note;
}

export async function updateNote(
  id: string,
  patch: Partial<Pick<LabNote, "title" | "body" | "tag" | "pinned">>,
): Promise<void> {
  const db = await getDB();
  const existing = await db.get("notes", id);
  if (!existing) return;
  await db.put("notes", {
    ...existing,
    ...patch,
    title: patch.title !== undefined ? patch.title.trim() : existing.title,
    body: patch.body !== undefined ? patch.body.trim() : existing.body,
    tag: patch.tag !== undefined ? (patch.tag.trim() || "General") : existing.tag,
    updatedAt: Date.now(),
  });
}

export async function deleteNote(id: string): Promise<void> {
  const db = await getDB();
  await db.delete("notes", id);
}

/** Seed sample notes exactly once (meta flag survives later deletions). */
export async function seedNotesIfEmpty(samples: Omit<LabNote, "id" | "createdAt" | "updatedAt">[]): Promise<void> {
  const db = await getDB();
  if (await db.get("meta", "notes-seeded")) return;
  const now = Date.now();
  const tx = db.transaction("notes", "readwrite");
  for (const [i, sample] of samples.entries()) {
    await tx.store.put({
      ...sample,
      id: `seed-${i + 1}`,
      createdAt: now - (samples.length - i) * 86_400_000,
      updatedAt: now - (samples.length - i) * 86_400_000,
    });
  }
  await tx.done;
  await db.put("meta", true, "notes-seeded");
}

/* ----------------------------- bookmarks ----------------------------- */

/** All bookmarked publication keys (stringified ids). */
export async function getBookmarks(): Promise<Set<string>> {
  const db = await getDB();
  const keys = await db.getAllKeys("bookmarks");
  return new Set(keys.map(String));
}

export async function toggleBookmark(pubId: number): Promise<boolean> {
  const db = await getDB();
  const key = String(pubId);
  if (await db.get("bookmarks", key)) {
    await db.delete("bookmarks", key);
    return false;
  }
  await db.put("bookmarks", Date.now(), key);
  return true;
}
