"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import { useAuth } from "@/components/AuthProvider";
import { getEntries } from "@/lib/firestore";
import type { Entry } from "@/types";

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

export default function LibraryPage() {
  const { user, loading, error: authError } = useAuth();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [listError, setListError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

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

  const grouped = useMemo(() => groupAlphabetically(entries), [entries]);

  if (loading) return <main style={{ padding: 24 }}>Signing in…</main>;
  if (authError)
    return <main style={{ padding: 24 }}>Auth error: {authError}</main>;

  return (
    <main style={{ padding: 24, maxWidth: 640, margin: "0 auto" }}>
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <h1>Lex — Library</h1>
        <Link href="/add">+ Add entry</Link>
      </header>

      <p style={{ fontSize: 12, color: "#666" }}>
        Signed in as {user?.uid} · {entries.length}{" "}
        {entries.length === 1 ? "word" : "words"}
      </p>

      {listError && <p role="alert">Error: {listError}</p>}

      {ready && entries.length === 0 && (
        <div>
          <p>No words yet.</p>
          <Link href="/add">Add your first entry →</Link>
        </div>
      )}

      {grouped.map(({ letter, items }) => (
        <section key={letter}>
          <h2 style={{ borderBottom: "1px solid #ccc" }}>{letter}</h2>
          <ul style={{ listStyle: "none", padding: 0 }}>
            {items.map((entry) => (
              <li key={entry.id} style={{ margin: "8px 0" }}>
                <Link href={`/entry/${entry.id}`}>
                  <strong>{entry.text}</strong>
                </Link>
                {entry.favorite && " ★"}
                <div style={{ fontSize: 13, color: "#444" }}>
                  {entry.definition}
                </div>
                {entry.tags.length > 0 && (
                  <div style={{ fontSize: 12, color: "#777" }}>
                    {entry.tags.map((t) => `#${t}`).join(" ")}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
