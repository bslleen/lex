"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

import { useAuth } from "@/components/AuthProvider";
import { deleteEntry, getEntry } from "@/lib/firestore";
import type { Entry } from "@/types";
import TagBadge from "@/components/ui/TagBadge";
import BackgroundOrbs from "@/components/ui/BackgroundOrbs";
import Waveform from "@/components/ui/Waveform";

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
  if (!entry) {
    return <main className="flex min-h-screen items-center justify-center bg-cream text-ink-soft">Loading…</main>;
  }

  return (
    <div className="mx-auto min-h-screen max-w-md bg-cream">
      <div className="relative">
        <BackgroundOrbs
          orbs={[
            { top: -40, right: -60, size: 220, color: "#AFCBEA", opacity: 0.4 },
            { top: 100, left: -70, size: 200, color: "#F3B8CE", opacity: 0.35 },
          ]}
        />

        <div className="relative px-5 pb-8 pt-5">
          <Link
            href="/"
            aria-label="Back to Home"
            className="mb-5 flex h-9 w-9 items-center justify-center rounded-full bg-white/60 text-base text-ink"
          >
            ←
          </Link>

          <div className="rounded-[20px] border border-white/70 bg-white/60 p-[26px] shadow-card backdrop-blur-xl">
            <div className="font-serif text-4xl text-ink">{entry.text}</div>

            {entry.tags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {entry.tags.map((t) => (
                  <TagBadge key={t} name={t} />
                ))}
              </div>
            )}

            <div className="mt-4 text-[15px] leading-relaxed text-ink-soft">
              {entry.definition}
            </div>

            {entry.exampleSentence && (
              <div className="mt-3.5 text-sm italic leading-relaxed text-taupe">
                &ldquo;{entry.exampleSentence}&rdquo;
              </div>
            )}

            <div className="mt-[22px] flex items-center gap-3 rounded-2xl bg-white/50 px-4 py-3.5">
              <button
                type="button"
                aria-label="Play pronunciation (not yet available)"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink text-[13px] text-cream"
              >
                ▶
              </button>
              <div className="flex-1">
                <Waveform seed={entry.id} count={24} height={22} />
              </div>
            </div>

            <div className="mt-[22px] flex gap-2.5">
              <Link
                href={`/entry/${entry.id}/edit`}
                className="flex-1 rounded-2xl border border-black/10 py-3 text-center text-sm font-medium text-ink"
              >
                Edit
              </Link>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 rounded-2xl border border-danger/25 py-3 text-sm font-medium text-danger disabled:opacity-50"
              >
                {deleting ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
