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

  if (loading) {
    return <main className="flex min-h-screen items-center justify-center bg-cream text-ink-soft">Signing in…</main>;
  }
  if (error) {
    return <main className="flex min-h-screen items-center justify-center bg-cream text-danger">Error: {error}</main>;
  }
  if (notFound) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-3 bg-cream text-ink-soft">
        <p>Entry not found.</p>
        <Link href="/" className="text-plum">← Home</Link>
      </main>
    );
  }
  if (!user || !entry) {
    return <main className="flex min-h-screen items-center justify-center bg-cream text-ink-soft">Loading…</main>;
  }

  async function handleSubmit(input: EntryInput) {
    await updateEntry(user!.uid, entryId, input);
    router.push(`/entry/${entryId}`);
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-cream">
      <EntryForm
        uid={user.uid}
        initial={entry}
        title="Edit word"
        onSubmit={handleSubmit}
        onClose={() => router.push(`/entry/${entryId}`)}
      />
    </div>
  );
}
