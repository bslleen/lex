/**
 * Styling-pass verification against the LIVE dev server + live Firestore.
 *
 * 1. Screenshots every screen (Empty, Home, Library, Detail, Add, Edit) at
 *    desktop width for side-by-side comparison against the design reference.
 * 2. Re-runs the functional regression suite (add/search/typo/definition
 *    match, tag filter narrow, edit, delete) that was passing before this
 *    styling pass, to confirm nothing broke.
 * 3. Repeats a subset at a mobile viewport (375x812, iPhone-ish) and checks
 *    for horizontal overflow.
 */
import { chromium } from "playwright";

const BASE = "http://localhost:3000";

// Same word set as the design reference, for an apples-to-apples visual diff.
const REFERENCE_ENTRIES = [
  { text: "Sonder", definition: "The realization that each passerby has a life as vivid as your own.", example: "I felt a rush of sonder watching the train pull away.", tag: "Phrase" },
  { text: "Petrichor", definition: "The pleasant, earthy smell after rain falls on dry ground.", example: "The whole garden smelled of petrichor this morning.", tag: "Formal" },
  { text: "In the weeds", definition: "Overwhelmed and behind on tasks, especially at work.", example: "I'm totally in the weeds this week.", tag: "Idiom" },
  { text: "Hiraeth", definition: "A deep longing for a home you cannot return to.", example: "Visiting the old house filled her with hiraeth.", tag: "Formal" },
  { text: "Ephemeral", definition: "Lasting for a very short time; fleeting.", example: "Cherry blossoms are ephemeral, gone within a week.", tag: "Formal" },
];

function assert(cond, msg) {
  if (!cond) throw new Error("ASSERTION FAILED: " + msg);
  console.log("  ✓ " + msg);
}

async function waitReady(page) {
  await page.waitForFunction(() => !document.body.textContent?.includes("Signing in"), { timeout: 15000 });
}

/** Waits until at least `n` entry links are rendered (real-time listener caught up). */
async function waitForEntryCount(page, n) {
  await page.waitForFunction(
    (min) => document.querySelectorAll("a[href^='/entry/']").length >= min,
    n,
    { timeout: 15000 },
  );
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 900, height: 1000 } });
page.on("pageerror", (e) => console.log("[pageerror]", e.message));

try {
  console.log("Loading Home (should be Empty state, fresh session)...");
  await page.goto(BASE);
  await waitReady(page);
  await page.waitForSelector("text=Your dictionary is empty", { timeout: 15000 });
  await page.screenshot({ path: "/tmp/lex-styled-empty.png", fullPage: true });
  assert(
    (await page.locator("text=Your dictionary is empty").count()) === 1,
    "Empty state shown for fresh account",
  );

  console.log("\nAdding 5 reference entries...");
  for (const w of REFERENCE_ENTRIES) {
    await page.goto(`${BASE}/add`);
    await page.waitForSelector('input[type="text"]');
    await page.fill('input[type="text"]', w.text);
    await page.fill("textarea >> nth=0", w.definition);
    await page.fill("textarea >> nth=1", w.example);
    await page.fill('input[placeholder="New tag name"]', w.tag);
    await page.click('button:has-text("Add tag")');
    await page.waitForSelector('button:has-text("Add tag"):not([disabled])');
    await page.click('button[type="submit"]:has-text("Save")');
    await page.waitForURL(BASE + "/", { timeout: 10000 });
  }
  await page.goto(`${BASE}/library`);
  await waitReady(page);
  await waitForEntryCount(page, REFERENCE_ENTRIES.length);
  console.log(`  ✓ added ${REFERENCE_ENTRIES.length} entries (confirmed via Library)`);

  console.log("\nScreenshotting Home (word of day + recently added)...");
  await page.goto(BASE);
  await waitReady(page);
  await page.waitForFunction(() => document.querySelectorAll("a[href^='/entry/']").length >= 1, { timeout: 15000 });
  await page.screenshot({ path: "/tmp/lex-styled-home.png", fullPage: true });

  console.log("\nScreenshotting Library (grouped, chips, scrubber)...");
  await page.goto(`${BASE}/library`);
  await waitReady(page);
  await waitForEntryCount(page, REFERENCE_ENTRIES.length);
  await page.screenshot({ path: "/tmp/lex-styled-library.png", fullPage: true });

  const words = await page.locator("a[href^='/entry/'] .font-serif").allInnerTexts();
  assert(words.length === 5, `library shows all 5 entries -> [${words}]`);
  assert(
    JSON.stringify(words) === JSON.stringify([...words].sort((a, b) => a.localeCompare(b))),
    "entries render in alphabetical order",
  );

  console.log("\nSearch: partial word 'ephem'...");
  await page.fill('input[aria-label="Search entries"]', "ephem");
  await page.waitForTimeout(400);
  let visible = await page.locator("a[href^='/entry/'] .font-serif").allInnerTexts();
  assert(visible.length === 1 && visible[0] === "Ephemeral", `partial match -> [${visible}]`);

  console.log("Search: typo 'hiraith' (should fuzzy-match Hiraeth)...");
  await page.fill('input[aria-label="Search entries"]', "hiraith");
  await page.waitForTimeout(400);
  visible = await page.locator("a[href^='/entry/'] .font-serif").allInnerTexts();
  assert(visible.includes("Hiraeth"), `typo match -> [${visible}]`);

  console.log("Search: definition-only 'earthy smell' (should match Petrichor)...");
  await page.fill('input[aria-label="Search entries"]', "earthy smell");
  await page.waitForTimeout(400);
  visible = await page.locator("a[href^='/entry/'] .font-serif").allInnerTexts();
  assert(visible.length === 1 && visible[0] === "Petrichor", `definition-only match -> [${visible}]`);

  await page.fill('input[aria-label="Search entries"]', "");
  await page.waitForTimeout(400);

  console.log("\nTag filter: toggling 'Formal' chip should narrow to 3...");
  await page.click('button[aria-pressed]:has-text("Formal")');
  await page.waitForTimeout(400);
  visible = await page.locator("a[href^='/entry/'] .font-serif").allInnerTexts();
  assert(
    visible.length === 3 && visible.every((w) => ["Petrichor", "Hiraeth", "Ephemeral"].includes(w)),
    `Formal filter -> [${visible}]`,
  );
  await page.click('button[aria-pressed]:has-text("All")');
  await page.waitForTimeout(400);

  console.log("\nScreenshotting Detail (Sonder)...");
  await page.getByText("Sonder", { exact: true }).click();
  await page.waitForURL(/\/entry\//);
  await page.waitForSelector("text=Phrase", { timeout: 10000 });
  await page.screenshot({ path: "/tmp/lex-styled-detail.png", fullPage: true });
  assert((await page.locator("text=Phrase").count()) >= 1, "Detail shows tag pill");

  console.log("\nScreenshotting Edit (Sonder)...");
  await page.goto(BASE + "/library");
  await waitReady(page);
  await waitForEntryCount(page, REFERENCE_ENTRIES.length);
  await page.getByText("Sonder", { exact: true }).click();
  await page.waitForURL(/\/entry\//);
  await page.click("text=Edit");
  await page.waitForURL(/\/edit$/);
  await page.waitForSelector('input[type="text"]');
  await page.screenshot({ path: "/tmp/lex-styled-edit.png", fullPage: true });

  console.log("\nEditing definition and saving...");
  await page.fill("textarea >> nth=0", "UPDATED: a rush of empathy for strangers.");
  await page.click('button[type="submit"]:has-text("Save")');
  await page.waitForURL(/\/entry\/[^/]+$/);
  await page.waitForSelector("text=UPDATED", { timeout: 10000 });
  assert(
    (await page.locator("text=UPDATED").count()) === 1,
    "edit persisted and shows on Detail",
  );

  console.log("\nDeleting 'Sonder'...");
  page.once("dialog", (d) => d.accept());
  await page.click('button:has-text("Delete")');
  await page.waitForURL(BASE + "/");
  await page.goto(BASE + "/library");
  await waitReady(page);
  await waitForEntryCount(page, REFERENCE_ENTRIES.length - 1);
  const afterDelete = await page.locator("a[href^='/entry/'] .font-serif").allInnerTexts();
  assert(!afterDelete.includes("Sonder") && afterDelete.length === 4, `delete removed entry -> [${afterDelete}]`);

  console.log("\nAdding Add-screen screenshot...");
  await page.goto(BASE + "/add");
  await page.waitForSelector('input[type="text"]');
  await page.screenshot({ path: "/tmp/lex-styled-add.png", fullPage: true });

  console.log("\n=== Mobile viewport pass (375x812) ===");
  await page.setViewportSize({ width: 375, height: 812 });
  for (const url of [BASE, BASE + "/library", BASE + "/add"]) {
    await page.goto(url);
    await waitReady(page);
    await page.waitForTimeout(500);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    assert(!overflow, `no horizontal overflow at ${url}`);
  }
  await page.goto(BASE);
  await waitReady(page);
  await page.waitForFunction(() => document.querySelectorAll("a[href^='/entry/']").length >= 1, { timeout: 15000 });
  await page.screenshot({ path: "/tmp/lex-styled-mobile-home.png", fullPage: true });
  await page.goto(BASE + "/library");
  await waitReady(page);
  await waitForEntryCount(page, REFERENCE_ENTRIES.length - 1);
  await page.screenshot({ path: "/tmp/lex-styled-mobile-library.png", fullPage: true });

  console.log("\nAll checks passed ✅");
} finally {
  await browser.close();
}
