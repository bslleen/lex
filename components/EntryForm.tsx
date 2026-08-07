"use client";

import { useEffect, useState } from "react";

import { subscribeTags } from "@/lib/firestore";
import type { Entry, EntryInput, Tag } from "@/types";
import TagMultiSelect from "@/components/TagMultiSelect";

interface Props {
  uid: string;
  /** Existing entry when editing; omit for create. */
  initial?: Entry;
  title: string;
  onSubmit: (input: EntryInput) => Promise<void>;
  onClose: () => void;
}

/**
 * Shared create/edit form for a dictionary entry. Renders its own header
 * (close / title / Save), matching the design reference's Add screen.
 * Audio recording is intentionally omitted — out of scope for this pass
 * (audioUrl stays null).
 */
export default function EntryForm({ uid, initial, title, onSubmit, onClose }: Props) {
  const [text, setText] = useState(initial?.text ?? "");
  const [definition, setDefinition] = useState(initial?.definition ?? "");
  const [exampleSentence, setExampleSentence] = useState(
    initial?.exampleSentence ?? "",
  );
  const [tags, setTags] = useState<string[]>(initial?.tags ?? []);
  const [favorite, setFavorite] = useState<boolean>(initial?.favorite ?? false);

  const [availableTags, setAvailableTags] = useState<Tag[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = subscribeTags(uid, setAvailableTags, (e) => setError(e.message));
    return unsub;
  }, [uid]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim() || !definition.trim()) {
      setError("Word and definition are required.");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await onSubmit({
        text: text.trim(),
        definition: definition.trim(),
        exampleSentence: exampleSentence.trim(),
        tags,
        favorite,
        audioUrl: null,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed.");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-1 flex-col">
      <div className="flex items-center justify-between px-5 pt-5">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-cream-dark text-[15px] text-ink"
        >
          ✕
        </button>
        <div className="text-base font-semibold text-ink">{title}</div>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-full bg-ink px-4 py-2 text-[13px] font-medium text-cream disabled:opacity-50"
        >
          {submitting ? "Saving…" : "Save"}
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 py-5">
        <label className="block">
          <div className="mb-1.5 text-xs font-semibold text-taupe">Word</div>
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="e.g. Petrichor"
            required
            className="w-full rounded-2xl border border-black/[0.08] bg-white px-3.5 py-3.5 font-serif text-lg text-ink outline-none"
          />
        </label>

        <label className="block">
          <div className="mb-1.5 text-xs font-semibold text-taupe">Definition</div>
          <textarea
            value={definition}
            onChange={(e) => setDefinition(e.target.value)}
            placeholder="What does it mean to you?"
            required
            rows={3}
            className="min-h-[64px] w-full resize-none rounded-2xl border border-black/[0.08] bg-white px-3.5 py-3.5 text-sm text-ink outline-none"
          />
        </label>

        <label className="block">
          <div className="mb-1.5 text-xs font-semibold text-taupe">Example sentence</div>
          <textarea
            value={exampleSentence}
            onChange={(e) => setExampleSentence(e.target.value)}
            placeholder="Use it in a sentence"
            rows={2}
            className="min-h-[56px] w-full resize-none rounded-2xl border border-black/[0.08] bg-white px-3.5 py-3.5 text-sm text-ink outline-none"
          />
        </label>

        <TagMultiSelect
          uid={uid}
          availableTags={availableTags}
          selected={tags}
          onChange={setTags}
        />

        <button
          type="button"
          aria-pressed={favorite}
          onClick={() => setFavorite((f) => !f)}
          className="flex items-center gap-2 self-start rounded-full border border-black/[0.08] px-3.5 py-2 text-sm text-ink-soft"
        >
          <span style={{ color: favorite ? "#6A4E9E" : undefined }}>
            {favorite ? "★" : "☆"}
          </span>
          Favorite
        </button>

        {error && <p role="alert" className="text-sm text-danger">Error: {error}</p>}
      </div>
    </form>
  );
}
