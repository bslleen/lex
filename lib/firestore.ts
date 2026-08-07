import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  type FirestoreError,
  type Unsubscribe,
} from "firebase/firestore";

import { db } from "@/lib/firebase";
import type { Entry, EntryInput, Tag, TagInput } from "@/types";

/**
 * Normalize a word/phrase for search and de-duplication:
 * strip diacritics, trim, lowercase, and collapse internal whitespace.
 */
export function normalizeText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // remove combining accent marks
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

// --- Collection references (scoped per user) -------------------------------

function entriesCol(uid: string) {
  return collection(db, "users", uid, "entries");
}

function tagsCol(uid: string) {
  return collection(db, "users", uid, "tags");
}

// --- Entries ---------------------------------------------------------------

/** Create a new entry under users/{uid}/entries and return its id. */
export async function addEntry(uid: string, input: EntryInput): Promise<string> {
  const ref = await addDoc(entriesCol(uid), {
    text: input.text,
    normalizedText: normalizeText(input.text),
    definition: input.definition,
    exampleSentence: input.exampleSentence ?? "",
    tags: input.tags ?? [],
    audioUrl: input.audioUrl ?? null,
    favorite: input.favorite ?? false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

/**
 * Patch an existing entry. `updatedAt` is always bumped; `normalizedText`
 * is recomputed automatically whenever `text` is part of the patch.
 */
export async function updateEntry(
  uid: string,
  entryId: string,
  patch: Partial<EntryInput>,
): Promise<void> {
  const data: Record<string, unknown> = { ...patch, updatedAt: serverTimestamp() };
  if (patch.text !== undefined) {
    data.normalizedText = normalizeText(patch.text);
  }
  await updateDoc(doc(db, "users", uid, "entries", entryId), data);
}

/** Delete an entry. */
export async function deleteEntry(uid: string, entryId: string): Promise<void> {
  await deleteDoc(doc(db, "users", uid, "entries", entryId));
}

/**
 * Subscribe to a user's entries (newest first) in real time.
 * Returns the unsubscribe function — call it on cleanup.
 */
export function getEntries(
  uid: string,
  onData: (entries: Entry[]) => void,
  onError?: (error: FirestoreError) => void,
): Unsubscribe {
  const q = query(entriesCol(uid), orderBy("createdAt", "desc"));
  return onSnapshot(
    q,
    (snapshot) => {
      const entries = snapshot.docs.map(
        (d) => ({ id: d.id, ...(d.data() as Omit<Entry, "id">) }),
      );
      onData(entries);
    },
    (error) => onError?.(error),
  );
}

/**
 * Subscribe to a single entry in real time.
 * `onData` receives the entry, or null if it doesn't exist / was deleted.
 * Returns the unsubscribe function.
 */
export function getEntry(
  uid: string,
  entryId: string,
  onData: (entry: Entry | null) => void,
  onError?: (error: FirestoreError) => void,
): Unsubscribe {
  return onSnapshot(
    doc(db, "users", uid, "entries", entryId),
    (snapshot) => {
      if (!snapshot.exists()) {
        onData(null);
        return;
      }
      onData({ id: snapshot.id, ...(snapshot.data() as Omit<Entry, "id">) });
    },
    (error) => onError?.(error),
  );
}

// --- Tags ------------------------------------------------------------------

/** Create a new tag under users/{uid}/tags and return its id. */
export async function addTag(uid: string, input: TagInput): Promise<string> {
  const ref = await addDoc(tagsCol(uid), {
    name: input.name,
    color: input.color,
  });
  return ref.id;
}

/** Fetch a user's tags once, ordered by name. */
export async function getTags(uid: string): Promise<Tag[]> {
  const snapshot = await getDocs(query(tagsCol(uid), orderBy("name")));
  return snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Tag, "id">) }));
}

/**
 * Subscribe to a user's tags in real time, ordered by name.
 * Returns the unsubscribe function.
 */
export function subscribeTags(
  uid: string,
  onData: (tags: Tag[]) => void,
  onError?: (error: FirestoreError) => void,
): Unsubscribe {
  return onSnapshot(
    query(tagsCol(uid), orderBy("name")),
    (snapshot) => {
      onData(
        snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Tag, "id">) })),
      );
    },
    (error) => onError?.(error),
  );
}
