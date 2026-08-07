import MiniSearch from "minisearch";

import type { Entry } from "@/types";

/** Flattened shape MiniSearch actually indexes — tags become one searchable string. */
interface IndexedEntry {
  id: string;
  text: string;
  definition: string;
  exampleSentence: string;
  tagsText: string;
}

function toIndexedEntry(entry: Entry): IndexedEntry {
  return {
    id: entry.id,
    text: entry.text,
    definition: entry.definition,
    exampleSentence: entry.exampleSentence,
    tagsText: entry.tags.join(" "),
  };
}

/**
 * Build a fresh MiniSearch index over the given entries. Cheap enough to
 * call on every Firestore snapshot — callers should rebuild (not mutate)
 * whenever the entries list changes, e.g. via `useMemo(() => buildSearchIndex(entries), [entries])`.
 */
export function buildSearchIndex(entries: Entry[]): MiniSearch<IndexedEntry> {
  const index = new MiniSearch<IndexedEntry>({
    idField: "id",
    fields: ["text", "definition", "exampleSentence", "tagsText"],
    storeFields: [],
    searchOptions: {
      prefix: true, // partial-word matches, e.g. "eph" -> "ephemeral"
      fuzzy: 0.2, // typo tolerance, scaled to term length
      boost: { text: 3, tagsText: 2, definition: 1, exampleSentence: 1 },
    },
  });
  index.addAll(entries.map(toIndexedEntry));
  return index;
}

/**
 * Search entries against a prebuilt index; returns the matching Entry
 * objects (from `entries`) ordered by relevance. Empty/whitespace query
 * returns `entries` unchanged.
 */
export function searchEntries(
  index: MiniSearch<IndexedEntry>,
  entries: Entry[],
  query: string,
): Entry[] {
  const q = query.trim();
  if (!q) return entries;

  const byId = new Map(entries.map((e) => [e.id, e]));
  return index
    .search(q)
    .map((result) => byId.get(result.id))
    .filter((e): e is Entry => e !== undefined);
}
