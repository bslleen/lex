"use client";

import { useState } from "react";

import { addTag } from "@/lib/firestore";
import type { Tag } from "@/types";

interface Props {
  uid: string;
  /** All tags that currently exist for this user. */
  availableTags: Tag[];
  /** Selected tag names. */
  selected: string[];
  onChange: (next: string[]) => void;
}

const DEFAULT_TAG_COLOR = "#6A4E9E";

/**
 * Multi-select over the user's tags. Checkboxes toggle selection; the text
 * field creates a brand-new tag (persisted to users/{uid}/tags) and selects it.
 * Entries store tag *names* in their `tags` array.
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

    // If it already exists, just select it.
    const exists = availableTags.some(
      (t) => t.name.toLowerCase() === name.toLowerCase(),
    );
    if (!exists) {
      setBusy(true);
      try {
        await addTag(uid, { name, color: DEFAULT_TAG_COLOR });
      } finally {
        setBusy(false);
      }
    }
    if (!selected.includes(name)) onChange([...selected, name]);
    setNewTag("");
  }

  return (
    <fieldset>
      <legend>Tags</legend>

      {availableTags.length === 0 ? (
        <p>No tags yet — create one below.</p>
      ) : (
        <ul style={{ listStyle: "none", padding: 0 }}>
          {availableTags.map((tag) => (
            <li key={tag.id}>
              <label>
                <input
                  type="checkbox"
                  checked={selected.includes(tag.name)}
                  onChange={() => toggle(tag.name)}
                />{" "}
                {tag.name}
              </label>
            </li>
          ))}
        </ul>
      )}

      <div>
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
        />
        <button type="button" onClick={() => void handleAddTag()} disabled={busy}>
          {busy ? "Adding…" : "Add tag"}
        </button>
      </div>

      {selected.length > 0 && <p>Selected: {selected.join(", ")}</p>}
    </fieldset>
  );
}
