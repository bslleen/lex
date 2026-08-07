/** Deterministic decorative waveform bar heights, seeded by a stable key (e.g. entry id). */
export function seededBars(seed: string, count: number): number[] {
  let s = 0;
  for (let i = 0; i < seed.length; i++) s = (s << 5) - s + seed.charCodeAt(i);
  const bars: number[] = [];
  for (let i = 0; i < count; i++) {
    bars.push(4 + Math.round(Math.abs(Math.sin(s * 0.7 + i * 1.3)) * 16));
  }
  return bars;
}
