/**
 * Drives the running dev server (http://localhost:3000) with a real headless
 * browser against the LIVE Firebase project (lex-ffa8f), using two tabs that
 * share one anonymous-auth session (same uid, same localStorage).
 *
 * Proves, end-to-end, real Firestore + real-time listeners:
 *   1. Add 6 entries with different tags via the /add form (tab A)
 *   2. Confirm alphabetical grouping renders correctly (tab A)
 *   3. Confirm the entries appeared live on tab B without ever reloading it
 *   4. Edit one entry (tab A) -> confirm tab B updates live, no reload
 *   5. Delete one entry (tab A) -> confirm tab B removes it live, no reload
 *
 * Requires `npm run dev` already running on :3000, and Anonymous auth
 * enabled in the Firebase console for project lex-ffa8f.
 *
 * NOTE: each run signs in as a fresh anonymous user and its entries are
 * left in Firestore under that throwaway uid (harmless — invisible to any
 * other session, real usage always gets its own separate anonymous uid).
 * Delete them from the Firestore console under Authentication > Users if
 * you want to tidy up dev data.
 */
import { chromium } from "playwright";

const BASE = "http://localhost:3000";
const WORDS = [
  { text: "Zephyr", definition: "A gentle breeze.", tags: ["nature"] },
  { text: "apple", definition: "A common fruit.", tags: ["food"] },
  { text: "Mirage", definition: "An optical illusion.", tags: ["nature"] },
  { text: "banter", definition: "Playful teasing talk.", tags: ["social"] },
  { text: "Quartz", definition: "A hard mineral.", tags: ["nature"] },
  { text: "elixir", definition: "A magical potion.", tags: ["fantasy"] },
];

function assert(cond, msg) {
  if (!cond) throw new Error("ASSERTION FAILED: " + msg);
  console.log("  ✓ " + msg);
}

const browser = await chromium.launch();
const context = await browser.newContext();
const tabA = await context.newPage();
const tabB = await context.newPage();

try {
  console.log("Opening tab A and tab B (shared anonymous session)...");
  await tabA.goto(BASE);
  await tabA.waitForSelector("text=Signed in as", { timeout: 15000 });
  await tabB.goto(BASE);
  await tabB.waitForSelector("text=Signed in as", { timeout: 15000 });

  const uidA = await tabA.locator("text=Signed in as").innerText();
  const uidB = await tabB.locator("text=Signed in as").innerText();
  assert(uidA === uidB, `both tabs share the same anonymous uid (${uidA})`);

  console.log("\nAdding 6 entries via tab A...");
  for (const w of WORDS) {
    await tabA.goto(`${BASE}/add`);
    await tabA.fill('input[type="text"]', w.text);
    await tabA.fill("textarea >> nth=0", w.definition);
    for (const tag of w.tags) {
      await tabA.fill('input[placeholder="New tag name"]', tag);
      await tabA.click('button:has-text("Add tag")');
      await tabA.waitForTimeout(300); // allow tag doc to be created + listener to catch up
    }
    await tabA.click('button[type="submit"]:has-text("Add entry")');
    await tabA.waitForURL(BASE + "/");
  }
  console.log(`  ✓ added ${WORDS.length} entries`);

  console.log("\nChecking alphabetical grouping on tab A...");
  await tabA.waitForTimeout(500);
  const headings = await tabA.locator("h2").allInnerTexts();
  const expectedLetters = ["A", "B", "E", "M", "Q", "Z"];
  assert(
    JSON.stringify(headings) === JSON.stringify(expectedLetters),
    `group headings are alphabetical: ${JSON.stringify(headings)}`,
  );

  const wordOrder = await tabA.locator("li strong").allInnerTexts();
  assert(
    JSON.stringify(wordOrder) ===
      JSON.stringify(["apple", "banter", "elixir", "Mirage", "Quartz", "Zephyr"]),
    `words appear in alphabetical order across groups: ${JSON.stringify(wordOrder)}`,
  );

  console.log("\nChecking tab B received all 6 entries live (no reload)...");
  await tabB.waitForFunction(
    (count) => document.querySelectorAll("li strong").length === count,
    WORDS.length,
    { timeout: 10000 },
  );
  const tabBWords = await tabB.locator("li strong").allInnerTexts();
  assert(tabBWords.length === WORDS.length, `tab B shows all ${WORDS.length} entries live`);

  console.log("\nEditing 'apple' on tab A...");
  await tabA.getByText("apple", { exact: true }).click();
  await tabA.waitForURL(/\/entry\//);
  await tabA.click("text=Edit");
  await tabA.waitForURL(/\/edit$/);
  await tabA.fill("textarea >> nth=0", "A common fruit, now UPDATED.");
  await tabA.click('button[type="submit"]:has-text("Save changes")');
  await tabA.waitForURL(/\/entry\/[^/]+$/);

  console.log("Checking tab B reflects the edit live (no reload)...");
  await tabB.waitForFunction(
    () =>
      Array.from(document.querySelectorAll("li")).some((li) =>
        li.textContent?.includes("UPDATED"),
      ),
    { timeout: 10000 },
  );
  assert(true, "tab B shows the edited definition live");

  console.log("\nDeleting 'banter' on tab A...");
  await tabA.goto(BASE);
  await tabA.getByText("banter", { exact: true }).click();
  await tabA.waitForURL(/\/entry\//);
  tabA.once("dialog", (d) => d.accept());
  await tabA.click('button:has-text("Delete")');
  await tabA.waitForURL(BASE + "/");

  console.log("Checking tab B no longer shows 'banter' (no reload)...");
  await tabB.waitForFunction(
    () => !Array.from(document.querySelectorAll("li strong")).some((el) => el.textContent === "banter"),
    { timeout: 10000 },
  );
  const finalTabBWords = await tabB.locator("li strong").allInnerTexts();
  assert(
    !finalTabBWords.includes("banter") && finalTabBWords.length === WORDS.length - 1,
    `tab B live-removed 'banter', now shows ${finalTabBWords.length} entries`,
  );

  console.log("\nAll end-to-end checks passed ✅");
} finally {
  await browser.close();
}
