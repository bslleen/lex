"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";

import { useAuth } from "@/components/AuthProvider";
import EntryForm from "@/components/EntryForm";
import { addEntry } from "@/lib/firestore";
import type { EntryInput } from "@/types";

export default function AddEntryPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  if (loading) return <main style={{ padding: 24 }}>Signing in…</main>;
  if (!user) return <main style={{ padding: 24 }}>Not signed in.</main>;

  async function handleSubmit(input: EntryInput) {
    await addEntry(user!.uid, input);
    router.push("/");
  }

  return (
    <main style={{ padding: 24, maxWidth: 640, margin: "0 auto" }}>
      <p>
        <Link href="/">← Library</Link>
      </p>
      <h1>Add entry</h1>
      <EntryForm
        uid={user.uid}
        submitLabel="Add entry"
        onSubmit={handleSubmit}
        onCancel={() => router.push("/")}
      />
    </main>
  );
}
