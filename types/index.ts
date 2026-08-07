import type { Timestamp } from "firebase/firestore";

/**
 * A single dictionary entry in a user's personal Lex library.
 * Kept intentionally minimal for now — extend as screens are built out.
 */
export interface Entry {
  id: string;
  uid: string; // owner (Firebase Auth user id)
  word: string;
  definition: string;
  tag?: string;
  audioUrl?: string; // pronunciation clip stored in Firebase Storage
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

/** Shape used when creating a new entry (server fills id/timestamps). */
export type NewEntry = Pick<Entry, "word" | "definition"> &
  Partial<Pick<Entry, "tag" | "audioUrl">>;
