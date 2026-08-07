/**
 * Deterministic color coding for tags, echoing the design reference's
 * fixed per-category palette (Idiom=purple, Slang=pink, Formal=blue, ...)
 * but generalized to arbitrary user-created tag names via a stable hash,
 * since real tags aren't limited to 5 fixed categories.
 */
const PALETTE = [
  "#5B3E96", // purple
  "#8A3B60", // pink/mauve
  "#33507D", // blue
  "#2F6B3D", // green
  "#8A5A2B", // amber
  "#2E6E68", // teal
];

function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h << 5) - h + s.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

/** Stable foreground color for a tag name — same name always maps to the same hue. */
export function colorForTagName(name: string): string {
  return PALETTE[hashString(name) % PALETTE.length];
}

/** Mixes a hex color toward white to produce a soft pastel background. */
export function tintBackground(hex: string, amount = 0.85): string {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const mix = (channel: number) => Math.round(channel + (255 - channel) * amount);
  return `#${[mix(r), mix(g), mix(b)]
    .map((c) => c.toString(16).padStart(2, "0"))
    .join("")}`;
}

/** Inline style pair for a color-coded tag pill, matching the reference's pill look. */
export function tagPillColors(fg: string): { backgroundColor: string; color: string } {
  return { backgroundColor: tintBackground(fg), color: fg };
}
