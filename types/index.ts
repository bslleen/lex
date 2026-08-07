import type { Timestamp } from "firebase/firestore";

/**
 * A single dictionary entry.
 * Stored at: users/{userId}/entries/{entryId}
 */
export interface Entry {
  id: string;
  text: string; // the word/phrase as the user typed it
  normalizedText: string; // lowercased, accent-stripped — for search/dedupe
  definition: string;
  exampleSentence: string;
  tags: string[]; // tag names (or tag ids) applied to this entry
  audioUrl: string | null; // pronunciation clip in Firebase Storage, if any
  favorite: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

/** Fields accepted when creating/updating an entry (server derives the rest). */
export interface EntryInput {
  text: string;
  definition: string;
  exampleSentence?: string;
  tags?: string[];
  audioUrl?: string | null;
  favorite?: boolean;
}

/**
 * A user-defined tag.
 * Stored at: users/{userId}/tags/{tagId}
 */
export interface Tag {
  id: string;
  name: string;
  color: string; // hex string, e.g. "#6A4E9E"
}

/** Fields accepted when creating a tag. */
export interface TagInput {
  name: string;
  color: string;
}
