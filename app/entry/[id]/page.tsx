"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

import { useAuth } from "@/components/AuthProvider";
import { deleteEntry, getEntry } from "@/lib/firestore";
import type { Entry } from "@/types";

export default function EntryDetailPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const entryId = params.id;

  const [entry, setEntry] = useState<Entry | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!user) return;
    const unsub = getEntry(
      user.uid,
      entryId,
      (next) => {
        setEntry(next);
        setNotFound(next === null);
      },
      (e) => setError(e.message),
    );
    return unsub;
  }, [user, entryId]);

  async function handleDelete() {
    if (!user) return;
    if (!confirm("Delete this entry? This cannot be undone.")) return;
    setDeleting(true);
    try {
      await deleteEntry(user.uid, entryId);
      router.push("/");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed.");
      setDeleting(false);
    }
  }

  if (loading) return <main style={{ padding: 24 }}>Signing in…</main>;
  if (error) return <main style={{ padding: 24 }}>Error: {error}</main>;
  if (notFound)
    return (
      <main style={{ padding: 24 }}>
        <p>Entry not found.</p>
        <Link href="/">← Library</Link>
      </main>
    );
  if (!entry) return <main style={{ padding: 24 }}>Loading…</main>;

  return (
    <main style={{ padding: 24, maxWidth: 640, margin: "0 auto" }}>
      <p>
        <Link href="/">← Library</Link>
      </p>

      <h1>
        {entry.text} {entry.favorite && "★"}
      </h1>

      <p>{entry.definition}</p>

      {entry.exampleSentence && (
        <blockquote style={{ color: "#555" }}>
          “{entry.exampleSentence}”
        </blockquote>
      )}

      {entry.tags.length > 0 && (
        <p style={{ color: "#777" }}>{entry.tags.map((t) => `#${t}`).join(" ")}</p>
      )}

      <hr />
      <p>
        <Link href={`/entry/${entry.id}/edit`}>Edit</Link>{" "}
        <button type="button" onClick={handleDelete} disabled={deleting}>
          {deleting ? "Deleting…" : "Delete"}
        </button>
      </p>
    </main>
  );
}
