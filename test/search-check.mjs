/**
 * Drives the running dev server against LIVE Firestore to prove:
 *   - partial-word search match
 *   - typo (fuzzy) search match
 *   - definition-only match (query doesn't appear in the word itself)
 *   - toggling a tag filter chip narrows the list
 *
 * Requires `npm run dev` running on :3000 and Anonymous auth enabled.
 */
import { chromium } from "playwright";

const BASE = "http://localhost:3000";

const ENTRIES = [
  { text: "ephemeral", definition: "Lasting for a very short time.", tag: "adjective" },
  { text: "banter", definition: "Playful, teasing conversation.", tag: "social" },
  { text: "zenith", definition: "The point of greatest success, a peak moment.", tag: "noun" },
  { text: "quibble", definition: "A minor, petty objection.", tag: "noun" },
];

function assert(cond, msg) {
  if (!cond) throw new Error("ASSERTION FAILED: " + msg);
  console.log("  ✓ " + msg);
}

const browser = await chromium.launch();
const page = await browser.newPage();

try {
  await page.goto(BASE);
  await page.waitForSelector("text=Signed in as", { timeout: 15000 });

  console.log("Adding 4 entries...");
  for (const e of ENTRIES) {
    await page.goto(`${BASE}/add`);
    await page.waitForSelector('input[type="text"]');
    await page.fill('input[type="text"]', e.text);
    await page.fill("textarea >> nth=0", e.definition);
    await page.fill('input[placeholder="New tag name"]', e.tag);
    await page.click('button:has-text("Add tag")');
    await page.waitForSelector('button:has-text("Add tag"):not([disabled])');
    await page.click('button[type="submit"]:has-text("Add entry")');
    await page.waitForURL(BASE + "/");
  }
  await page.waitForFunction(() => document.querySelectorAll("li strong").length === 4);
  console.log("  ✓ all 4 entries present");

  const searchBox = page.getByLabel("Search entries");

  console.log("\nPartial-word search: 'ephem' should match 'ephemeral'...");
  await searchBox.fill("ephem");
  await page.waitForTimeout(300);
  let words = await page.locator("li strong").allInnerTexts();
  assert(
    words.length === 1 && words[0] === "ephemeral",
    `partial word 'ephem' -> [${words}]`,
  );

  console.log("\nTypo search: 'banther' (extra h) should match 'banter'...");
  await searchBox.fill("banther");
  await page.waitForTimeout(300);
  words = await page.locator("li strong").allInnerTexts();
  assert(words.includes("banter"), `typo 'banther' -> [${words}]`);

  console.log("\nDefinition-only search: 'peak moment' should match 'zenith'...");
  await searchBox.fill("peak moment");
  await page.waitForTimeout(300);
  words = await page.locator("li strong").allInnerTexts();
  assert(
    words.length === 1 && words[0] === "zenith",
    `definition-only 'peak moment' -> [${words}]`,
  );

  console.log("\nClearing search...");
  await searchBox.fill("");
  await page.waitForTimeout(300);
  words = await page.locator("li strong").allInnerTexts();
  assert(words.length === 4, `cleared search shows all 4 -> [${words}]`);

  console.log("\nTag filter: toggling #noun should narrow to zenith + quibble...");
  await page.click('button[aria-pressed]:has-text("#noun")');
  await page.waitForTimeout(300);
  words = await page.locator("li strong").allInnerTexts();
  assert(
    words.length === 2 &&
      words.includes("zenith") &&
      words.includes("quibble") &&
      !words.includes("banter") &&
      !words.includes("ephemeral"),
    `#noun filter -> [${words}]`,
  );

  console.log("\nUntoggling #noun should restore all 4...");
  await page.click('button[aria-pressed]:has-text("#noun")');
  await page.waitForTimeout(300);
  words = await page.locator("li strong").allInnerTexts();
  assert(words.length === 4, `untoggled -> [${words}]`);

  console.log("\nAll search/filter checks passed ✅");
} finally {
  await browser.close();
}
