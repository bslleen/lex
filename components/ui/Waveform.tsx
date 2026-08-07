import { seededBars } from "@/lib/waveform";

/**
 * Purely decorative waveform, matching the design reference (whose own play
 * buttons are no-ops too — this is a visual motif, not a real audio player).
 */
export default function Waveform({
  seed,
  count = 14,
  height = 20,
  color = "#22201D",
}: {
  seed: string;
  count?: number;
  height?: number;
  color?: string;
}) {
  const bars = seededBars(seed, count);
  return (
    <div className="flex items-center gap-[3px]" style={{ height }}>
      {bars.map((h, i) => (
        <div
          key={i}
          className="w-[2.5px] shrink-0 rounded-full opacity-55"
          style={{ height: h, background: color }}
        />
      ))}
    </div>
  );
}
