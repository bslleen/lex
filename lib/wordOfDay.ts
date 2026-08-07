import type { Entry } from "@/types";

/**
 * Deterministically picks one entry as "word of the day" — stable for the
 * whole day (changes at midnight local time), rather than random per render.
 */
export function pickWordOfDay(entries: Entry[], dateKey: string): Entry | null {
  if (entries.length === 0) return null;
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash << 5) - hash + dateKey.charCodeAt(i);
    hash |= 0;
  }
  const index = Math.abs(hash) % entries.length;
  return entries[index];
}

/** YYYY-MM-DD in local time, used as the stable seed for pickWordOfDay. */
export function todayKey(now: Date): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function timeBasedGreeting(now: Date): string {
  const hour = now.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}
