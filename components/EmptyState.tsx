import Link from "next/link";

import BackgroundOrbs from "@/components/ui/BackgroundOrbs";

export default function EmptyState() {
  return (
    <div className="relative flex flex-1 flex-col items-center justify-center px-8 text-center">
      <BackgroundOrbs
        orbs={[
          { top: "20%", left: -60, size: 220, color: "#C9B6EA", opacity: 0.5 },
          { bottom: "20%", right: -70, size: 220, color: "#F3B8CE", opacity: 0.45 },
        ]}
      />
      <div className="relative">
        <div className="mb-4 font-serif text-5xl leading-none text-ink">Aa</div>
        <div className="mb-2 text-lg font-semibold text-ink">
          Your dictionary is empty
        </div>
        <div className="mb-7 text-sm leading-relaxed text-taupe">
          Save the words, phrases, and sounds that matter to you — starting
          with just one.
        </div>
        <Link
          href="/add"
          className="inline-block rounded-full bg-plum px-6 py-3.5 text-sm font-semibold text-cream"
        >
          + Add your first word
        </Link>
      </div>
    </div>
  );
}
