"use client";

import { useEffect, useState } from "react";

import { subscribeTags } from "@/lib/firestore";
import type { Entry, EntryInput, Tag } from "@/types";
import TagMultiSelect from "@/components/TagMultiSelect";

interface Props {
  uid: string;
  /** Existing entry when editing; omit for create. */
  initial?: Entry;
  submitLabel: string;
  onSubmit: (input: EntryInput) => Promise<void>;
  onCancel: () => void;
}

/**
 * Shared create/edit form for a dictionary entry. Audio is intentionally
 * skipped for now (audioUrl stays null).
 */
export default function EntryForm({
  uid,
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: Props) {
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
    const unsub = subscribeTags(uid, setAvailableTags, (e) =>
      setError(e.message),
    );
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
    <form onSubmit={handleSubmit}>
      <p>
        <label>
          Word / phrase
          <br />
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            required
          />
        </label>
      </p>

      <p>
        <label>
          Definition
          <br />
          <textarea
            value={definition}
            onChange={(e) => setDefinition(e.target.value)}
            required
            rows={3}
          />
        </label>
      </p>

      <p>
        <label>
          Example sentence
          <br />
          <textarea
            value={exampleSentence}
            onChange={(e) => setExampleSentence(e.target.value)}
            rows={2}
          />
        </label>
      </p>

      <p>
        <label>
          <input
            type="checkbox"
            checked={favorite}
            onChange={(e) => setFavorite(e.target.checked)}
          />{" "}
          Favorite
        </label>
      </p>

      <TagMultiSelect
        uid={uid}
        availableTags={availableTags}
        selected={tags}
        onChange={setTags}
      />

      {error && <p role="alert">Error: {error}</p>}

      <p>
        <button type="submit" disabled={submitting}>
          {submitting ? "Saving…" : submitLabel}
        </button>{" "}
        <button type="button" onClick={onCancel} disabled={submitting}>
          Cancel
        </button>
      </p>
    </form>
  );
}
