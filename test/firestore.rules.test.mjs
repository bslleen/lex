/**
 * Firestore security-rules test — runs against the local emulator, no live
 * project or credentials required.
 *
 * Run with:  npm run test:rules
 * (which wraps this in `firebase emulators:exec`).
 */
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} from "@firebase/rules-unit-testing";
import { doc, getDoc, setDoc } from "firebase/firestore";

const PROJECT_ID = "demo-lex-rules-test";

const sampleEntry = {
  text: "ephemeral",
  normalizedText: "ephemeral",
  definition: "lasting a very short time",
  exampleSentence: "The beauty of the sunset was ephemeral.",
  tags: ["adjective"],
  audioUrl: null,
  favorite: false,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const testEnv = await initializeTestEnvironment({
  projectId: PROJECT_ID,
  firestore: {
    host: "127.0.0.1",
    port: 8080,
    rules: readFileSync("firestore.rules", "utf8"),
  },
});

// Seed one entry into Alice's tree with rules disabled, so read tests have data.
await testEnv.withSecurityRulesDisabled(async (ctx) => {
  await setDoc(doc(ctx.firestore(), "users/alice/entries/seed"), sampleEntry);
});

const alice = testEnv.authenticatedContext("alice");
const bob = testEnv.authenticatedContext("bob");
const anon = testEnv.unauthenticatedContext();

let passed = 0;
async function check(label, promise) {
  await promise;
  passed += 1;
  console.log(`  ✓ ${label}`);
}

console.log("Firestore rules tests (project: %s)\n", PROJECT_ID);

// --- Owner can do everything in their own tree ---
await check(
  "owner can create an entry",
  assertSucceeds(
    setDoc(doc(alice.firestore(), "users/alice/entries/e1"), sampleEntry),
  ),
);
await check(
  "owner can read their own entry",
  assertSucceeds(getDoc(doc(alice.firestore(), "users/alice/entries/seed"))),
);
await check(
  "owner can create a tag",
  assertSucceeds(
    setDoc(doc(alice.firestore(), "users/alice/tags/t1"), {
      name: "adjective",
      color: "#6A4E9E",
    }),
  ),
);

// --- A second account cannot touch the first account's data ---
await check(
  "other user CANNOT read another user's entry",
  assertFails(getDoc(doc(bob.firestore(), "users/alice/entries/seed"))),
);
await check(
  "other user CANNOT write into another user's entries",
  assertFails(
    setDoc(doc(bob.firestore(), "users/alice/entries/hack"), sampleEntry),
  ),
);
await check(
  "other user CANNOT read another user's tags",
  assertFails(getDoc(doc(bob.firestore(), "users/alice/tags/t1"))),
);

// --- Unauthenticated is fully denied ---
await check(
  "anonymous CANNOT read an entry",
  assertFails(getDoc(doc(anon.firestore(), "users/alice/entries/seed"))),
);
await check(
  "anonymous CANNOT write an entry",
  assertFails(
    setDoc(doc(anon.firestore(), "users/alice/entries/x"), sampleEntry),
  ),
);

// --- Bob CAN operate in his own tree (sanity: rules aren't just deny-all) ---
await check(
  "each user can write to their OWN tree",
  assertSucceeds(
    setDoc(doc(bob.firestore(), "users/bob/entries/mine"), sampleEntry),
  ),
);

await testEnv.cleanup();

assert.equal(passed, 9);
console.log(`\nAll ${passed} rules assertions passed ✅`);
