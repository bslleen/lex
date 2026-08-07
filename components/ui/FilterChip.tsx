/** Pill filter chip for the Library filter row — uniform plum accent when active. */
export default function FilterChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`shrink-0 whitespace-nowrap rounded-full border px-3.5 py-2 text-xs font-medium transition-colors ${
        active
          ? "border-plum bg-plum text-cream"
          : "border-black/10 bg-transparent text-ink-soft"
      }`}
    >
      {label}
    </button>
  );
}
