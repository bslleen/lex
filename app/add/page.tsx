"use client";

import { useRouter } from "next/navigation";

import { useAuth } from "@/components/AuthProvider";
import EntryForm from "@/components/EntryForm";
import { addEntry } from "@/lib/firestore";
import type { EntryInput } from "@/types";

export default function AddEntryPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  if (loading) {
    return <main className="flex min-h-screen items-center justify-center bg-cream text-ink-soft">Signing in…</main>;
  }
  if (!user) {
    return <main className="flex min-h-screen items-center justify-center bg-cream text-ink-soft">Not signed in.</main>;
  }

  async function handleSubmit(input: EntryInput) {
    await addEntry(user!.uid, input);
    router.push("/");
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-cream">
      <EntryForm
        uid={user.uid}
        title="New word"
        onSubmit={handleSubmit}
        onClose={() => router.push("/")}
      />
    </div>
  );
}
