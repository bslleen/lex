"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

import { useAuth } from "@/components/AuthProvider";
import EntryForm from "@/components/EntryForm";
import { getEntry, updateEntry } from "@/lib/firestore";
import type { Entry, EntryInput } from "@/types";

export default function EditEntryPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const entryId = params.id;

  const [entry, setEntry] = useState<Entry | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  if (loading) return <main style={{ padding: 24 }}>Signing in…</main>;
  if (error) return <main style={{ padding: 24 }}>Error: {error}</main>;
  if (notFound)
    return (
      <main style={{ padding: 24 }}>
        <p>Entry not found.</p>
        <Link href="/">← Library</Link>
      </main>
    );
  if (!user || !entry) return <main style={{ padding: 24 }}>Loading…</main>;

  async function handleSubmit(input: EntryInput) {
    await updateEntry(user!.uid, entryId, input);
    router.push(`/entry/${entryId}`);
  }

  return (
    <main style={{ padding: 24, maxWidth: 640, margin: "0 auto" }}>
      <p>
        <Link href={`/entry/${entryId}`}>← Cancel</Link>
      </p>
      <h1>Edit entry</h1>
      <EntryForm
        uid={user.uid}
        initial={entry}
        submitLabel="Save changes"
        onSubmit={handleSubmit}
        onCancel={() => router.push(`/entry/${entryId}`)}
      />
    </main>
  );
}
