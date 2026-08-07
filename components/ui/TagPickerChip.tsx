import { colorForTagName, tagPillColors } from "@/lib/tagColor";

/** Color-coded, toggleable pill used in the Add/Edit tag picker. */
export default function TagPickerChip({
  name,
  active,
  onClick,
}: {
  name: string;
  active: boolean;
  onClick: () => void;
}) {
  const fg = colorForTagName(name);
  const { backgroundColor, color } = tagPillColors(fg);
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className="rounded-full px-3.5 py-2 text-xs font-semibold transition-opacity"
      style={{
        backgroundColor,
        color,
        border: active ? `2px solid ${fg}` : "1px solid transparent",
        opacity: active ? 1 : 0.55,
      }}
    >
      {name}
    </button>
  );
}
