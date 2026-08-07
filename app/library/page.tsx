"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { useAuth } from "@/components/AuthProvider";
import { getEntries, subscribeTags } from "@/lib/firestore";
import { buildSearchIndex, searchEntries } from "@/lib/search";
import type { Entry, Tag } from "@/types";
import TagBadge from "@/components/ui/TagBadge";
import FilterChip from "@/components/ui/FilterChip";
import BackgroundOrbs from "@/components/ui/BackgroundOrbs";
import EmptyState from "@/components/EmptyState";
import BottomNav from "@/components/BottomNav";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

interface Group {
  letter: string;
  items: Entry[];
}

/** Group entries by uppercased first letter, sorted A→Z, entries A→Z within. */
function groupAlphabetically(entries: Entry[]): Group[] {
  const groups = new Map<string, Entry[]>();
  for (const entry of entries) {
    const first = (entry.text.trim()[0] ?? "#").toUpperCase();
    const key = /[A-Z]/.test(first) ? first : "#";
    const bucket = groups.get(key);
    if (bucket) bucket.push(entry);
    else groups.set(key, [entry]);
  }
  return Array.from(groups.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([letter, items]) => ({
      letter,
      items: items
        .slice()
        .sort((x, y) => x.normalizedText.localeCompare(y.normalizedText)),
    }));
}

function LibraryInner() {
  const favoritesOnly = useSearchParams().get("favorites") === "1";
  const { user, loading, error: authError } = useAuth();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [listError, setListError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const groupRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    if (!user) return;
    const unsub = getEntries(
      user.uid,
      (next) => {
        setEntries(next);
        setReady(true);
      },
      (e) => setListError(e.message),
    );
    return unsub;
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const unsub = subscribeTags(user.uid, setTags, (e) => setListError(e.message));
    return unsub;
  }, [user]);

  const searchIndex = useMemo(() => buildSearchIndex(entries), [entries]);

  function toggleTag(name: string) {
    setSelectedTags((prev) =>
      prev.includes(name) ? prev.filter((t) => t !== name) : [...prev, name],
    );
  }

  const filtered = useMemo(() => {
    let result = favoritesOnly ? entries.filter((e) => e.favorite) : entries;
    if (selectedTags.length > 0) {
      result = result.filter((e) => selectedTags.every((t) => e.tags.includes(t)));
    }
    return searchEntries(searchIndex, result, query);
  }, [entries, favoritesOnly, selectedTags, query, searchIndex]);

  const grouped = useMemo(() => groupAlphabetically(filtered), [filtered]);
  const isFiltering = query.trim() !== "" || selectedTags.length > 0 || favoritesOnly;

  function scrollToLetter(letter: string) {
    const available = grouped.map((g) => g.letter);
    const target = available.find((l) => l >= letter) ?? available[available.length - 1];
    if (target) groupRefs.current[target]?.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  if (loading) {
    return <main className="flex min-h-screen items-center justify-center bg-cream text-ink-soft">Signing in…</main>;
  }
  if (authError) {
    return <main className="flex min-h-screen items-center justify-center bg-cream text-danger">Auth error: {authError}</main>;
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-cream">
      {ready && entries.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="relative flex flex-1 flex-col overflow-hidden">
          <BackgroundOrbs
            orbs={[
              { top: -50, right: -70, size: 200, color: "#AFCBEA", opacity: 0.3 },
              { top: 20, left: -80, size: 180, color: "#C9B6EA", opacity: 0.25 },
            ]}
          />

          <div className="relative px-5 pb-3 pt-5">
            <div className="mb-3.5 text-[22px] font-semibold text-ink">
              {favoritesOnly ? "Favorites" : "Library"}
            </div>
            <div className="mb-3 flex items-center gap-2 rounded-2xl bg-cream-dark px-3.5 py-2.5">
              <span className="text-sm text-taupe">⌕</span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search your words"
                aria-label="Search entries"
                className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-taupe"
              />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              <FilterChip label="All" active={selectedTags.length === 0} onClick={() => setSelectedTags([])} />
              {tags.map((tag) => (
                <FilterChip
                  key={tag.id}
                  label={tag.name}
                  active={selectedTags.includes(tag.name)}
                  onClick={() => toggleTag(tag.name)}
                />
              ))}
            </div>
          </div>

          {listError && <p role="alert" className="px-5 text-sm text-danger">Error: {listError}</p>}

          <div className="relative flex flex-1 overflow-hidden">
            <div className="flex-1 overflow-y-auto">
              {ready && isFiltering && filtered.length === 0 && (
                <p className="px-5 py-6 text-sm text-taupe">No matches.</p>
              )}
              {grouped.map(({ letter, items }) => (
                <div key={letter} ref={(el) => { groupRefs.current[letter] = el; }}>
                  <div className="sticky top-0 z-10 bg-cream-dark px-5 py-1 text-xs font-bold tracking-wide text-taupe">
                    {letter}
                  </div>
                  {items.map((entry) => (
                    <Link
                      key={entry.id}
                      href={`/entry/${entry.id}`}
                      className="flex items-center gap-3 border-b border-black/[0.04] px-5 py-2.5 hover:bg-black/[0.03]"
                    >
                      <div className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full bg-ink text-[10px] text-cream">
                        ▶
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-serif text-base text-ink">{entry.text}</div>
                        <div className="truncate text-[11px] text-taupe">{entry.definition}</div>
                      </div>
                      {entry.tags[0] && <TagBadge name={entry.tags[0]} />}
                    </Link>
                  ))}
                </div>
              ))}
            </div>

            <div className="flex w-[18px] flex-col items-center justify-center gap-[1px] py-2">
              {ALPHABET.map((letter) => (
                <button
                  key={letter}
                  type="button"
                  onClick={() => scrollToLetter(letter)}
                  className="text-[9px] font-semibold text-taupe-faint"
                >
                  {letter}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {!(ready && entries.length === 0) && <BottomNav />}
    </div>
  );
}

export default function LibraryPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-cream" />}>
      <LibraryInner />
    </Suspense>
  );
}
