"use client";

import { useState } from "react";

import { addTag } from "@/lib/firestore";
import { colorForTagName } from "@/lib/tagColor";
import type { Tag } from "@/types";
import TagPickerChip from "@/components/ui/TagPickerChip";

interface Props {
  uid: string;
  /** All tags that currently exist for this user. */
  availableTags: Tag[];
  /** Selected tag names. */
  selected: string[];
  onChange: (next: string[]) => void;
}

/**
 * Multi-select over the user's tags, rendered as color-coded pills. Multiple
 * tags can be active at once (the design reference is single-select, but
 * the app's data model — and prior tested behavior — supports many tags per
 * entry, so that capability is kept). The text field creates a brand-new
 * tag (persisted to users/{uid}/tags) and selects it.
 */
export default function TagMultiSelect({
  uid,
  availableTags,
  selected,
  onChange,
}: Props) {
  const [newTag, setNewTag] = useState("");
  const [busy, setBusy] = useState(false);

  function toggle(name: string) {
    if (selected.includes(name)) {
      onChange(selected.filter((n) => n !== name));
    } else {
      onChange([...selected, name]);
    }
  }

  async function handleAddTag() {
    const name = newTag.trim();
    if (!name) return;

    const exists = availableTags.some(
      (t) => t.name.toLowerCase() === name.toLowerCase(),
    );
    if (!exists) {
      setBusy(true);
      try {
        await addTag(uid, { name, color: colorForTagName(name) });
      } finally {
        setBusy(false);
      }
    }
    if (!selected.includes(name)) onChange([...selected, name]);
    setNewTag("");
  }

  return (
    <div>
      <div className="mb-2 text-xs font-semibold text-taupe">Tags</div>

      <div className="flex flex-wrap gap-2">
        {availableTags.map((tag) => (
          <TagPickerChip
            key={tag.id}
            name={tag.name}
            active={selected.includes(tag.name)}
            onClick={() => toggle(tag.name)}
          />
        ))}
      </div>

      <div className="mt-2.5 flex gap-2">
        <input
          type="text"
          placeholder="New tag name"
          value={newTag}
          onChange={(e) => setNewTag(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              void handleAddTag();
            }
          }}
          className="min-w-0 flex-1 rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-sm text-ink outline-none"
        />
        <button
          type="button"
          onClick={() => void handleAddTag()}
          disabled={busy}
          className="shrink-0 rounded-xl border border-black/[0.08] bg-white px-3 py-2 text-sm font-medium text-ink-soft disabled:opacity-50"
        >
          {busy ? "Adding…" : "Add tag"}
        </button>
      </div>
    </div>
  );
}
