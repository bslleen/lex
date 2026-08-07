import { colorForTagName, tagPillColors } from "@/lib/tagColor";

/** Small read-only color-coded pill, e.g. shown on list rows and Detail. */
export default function TagBadge({ name }: { name: string }) {
  const fg = colorForTagName(name);
  return (
    <span
      className="shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold"
      style={tagPillColors(fg)}
    >
      {name}
    </span>
  );
}
