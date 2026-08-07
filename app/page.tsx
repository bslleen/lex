"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import { useAuth } from "@/components/AuthProvider";
import { getEntries } from "@/lib/firestore";
import { pickWordOfDay, timeBasedGreeting, todayKey } from "@/lib/wordOfDay";
import type { Entry } from "@/types";
import TagBadge from "@/components/ui/TagBadge";
import BackgroundOrbs from "@/components/ui/BackgroundOrbs";
import Waveform from "@/components/ui/Waveform";
import EmptyState from "@/components/EmptyState";
import BottomNav from "@/components/BottomNav";

export default function HomePage() {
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

  const now = new Date();
  const dateKey = todayKey(now);
  const wotd = useMemo(() => pickWordOfDay(entries, dateKey), [entries, dateKey]);
  const recent = useMemo(
    () => entries.filter((e) => e.id !== wotd?.id).slice(0, 4),
    [entries, wotd],
  );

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
        <div className="relative flex-1 overflow-y-auto">
          <BackgroundOrbs
            orbs={[
              { top: -60, left: -80, size: 260, color: "#C9B6EA", opacity: 0.55 },
              { top: -20, right: -90, size: 220, color: "#F3B8CE", opacity: 0.5 },
              { top: 180, left: 20, size: 200, color: "#AFCBEA", opacity: 0.45 },
            ]}
          />

          <div className="relative px-5 pt-7">
            <div className="mb-0.5 text-sm text-taupe-light">{timeBasedGreeting(now)}</div>
            <div className="mb-1 text-2xl font-semibold text-ink">Your dictionary</div>
            <div className="mb-6 text-[13px] text-taupe">
              {entries.length} {entries.length === 1 ? "word" : "words"} saved
            </div>

            {listError && <p role="alert" className="mb-4 text-sm text-danger">Error: {listError}</p>}

            {wotd && (
              <div
                className="relative rounded-[20px] border border-white/70 p-[22px] shadow-card backdrop-blur-xl"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(222,219,250,0.68), rgba(205,222,248,0.58))",
                }}
              >
                <div className="flex items-start justify-between">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-taupe">
                    Word of the day
                  </div>
                  {wotd.tags[0] && <TagBadge name={wotd.tags[0]} />}
                </div>
                <Link href={`/entry/${wotd.id}`} className="block">
                  <div className="mt-2.5 font-serif text-[34px] text-ink">{wotd.text}</div>
                </Link>
                <div className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-soft">
                  {wotd.definition}
                </div>
                <div className="mt-[18px] flex items-center justify-between">
                  <Waveform seed={wotd.id} count={14} />
                  <button
                    type="button"
                    aria-label="Play pronunciation (not yet available)"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-plum text-[15px] text-cream"
                  >
                    ▶
                  </button>
                </div>
              </div>
            )}
          </div>

          {recent.length > 0 && (
            <div className="px-5 pb-6 pt-7">
              <div className="mb-3 text-[15px] font-semibold text-ink">Recently added</div>
              <div className="flex flex-col gap-1">
                {recent.map((entry) => (
                  <Link
                    key={entry.id}
                    href={`/entry/${entry.id}`}
                    className="flex items-center gap-3 rounded-2xl bg-card-white px-3 py-2.5 hover:bg-cream-dark"
                  >
                    <div className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-plum text-[11px] text-cream">
                      ▶
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-serif text-[17px] text-ink">{entry.text}</div>
                      <div className="truncate text-xs text-taupe">{entry.definition}</div>
                    </div>
                    {entry.tags[0] && <TagBadge name={entry.tags[0]} />}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {!(ready && entries.length === 0) && <BottomNav />}
    </div>
  );
}
