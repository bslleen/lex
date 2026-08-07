/**
 * End-to-end verification against the LIVE Vercel production deployment.
 * Adds an entry, confirms it appears on Home + Library, edits it, deletes
 * it — proving auth, Firestore reads/writes, and rules all work in prod.
 */
import { chromium } from "playwright";

const BASE = "https://lex-six-lilac.vercel.app";

function assert(cond, msg) {
  if (!cond) throw new Error("ASSERTION FAILED: " + msg);
  console.log("  ✓ " + msg);
}

async function waitReady(page) {
  await page.waitForFunction(() => !document.body.textContent?.includes("Signing in"), { timeout: 20000 });
}

const browser = await chromium.launch();
const page = await browser.newPage();
page.on("console", (msg) => { if (msg.type() === "error") console.log("[console error]", msg.text()); });
page.on("pageerror", (e) => console.log("[pageerror]", e.message));

try {
  console.log("Loading live site, confirming fresh anonymous sign-up...");
  await page.goto(BASE, { waitUntil: "domcontentloaded", timeout: 30000 });
  await waitReady(page);
  await page.waitForSelector("text=Your dictionary is empty", { timeout: 15000 });
  assert(true, "signed up anonymously and Empty state rendered (auth + authorized domain both working)");

  console.log("\nAdding an entry on the live site...");
  await page.goto(`${BASE}/add`);
  await page.waitForSelector('input[type="text"]');
  await page.fill('input[type="text"]', "Petrichor");
  await page.fill("textarea >> nth=0", "The earthy smell after rain.");
  await page.fill("textarea >> nth=1", "The garden smelled of petrichor.");
  await page.fill('input[placeholder="New tag name"]', "Formal");
  await page.click('button:has-text("Add tag")');
  await page.waitForSelector('button:has-text("Add tag"):not([disabled])');
  await page.click('button[type="submit"]:has-text("Save")');
  await page.waitForURL(BASE + "/", { timeout: 15000 });
  await page.waitForFunction(() => document.querySelectorAll("a[href^='/entry/']").length >= 1, { timeout: 15000 });
  assert(true, "entry saved to live Firestore and Home updated");

  console.log("\nChecking Library...");
  await page.goto(`${BASE}/library`);
  await waitReady(page);
  await page.waitForFunction(() => document.querySelectorAll("a[href^='/entry/']").length >= 1, { timeout: 15000 });
  const words = await page.locator("a[href^='/entry/'] .font-serif").allInnerTexts();
  assert(words.includes("Petrichor"), `Library shows the new entry -> [${words}]`);

  console.log("\nSearching for it...");
  await page.fill('input[aria-label="Search entries"]', "earthy");
  await page.waitForTimeout(500);
  const found = await page.locator("a[href^='/entry/'] .font-serif").allInnerTexts();
  assert(found.length === 1 && found[0] === "Petrichor", `search (definition match) -> [${found}]`);

  console.log("\nOpening Detail, editing...");
  await page.getByText("Petrichor", { exact: true }).click();
  await page.waitForURL(/\/entry\//);
  await page.click("text=Edit");
  await page.waitForURL(/\/edit$/);
  await page.waitForSelector('input[type="text"]');
  await page.fill("textarea >> nth=0", "UPDATED on live site.");
  await page.click('button[type="submit"]:has-text("Save")');
  await page.waitForURL(/\/entry\/[^/]+$/, { timeout: 15000 });
  await page.waitForSelector("text=UPDATED", { timeout: 10000 });
  assert(true, "edit persisted on live Firestore");

  console.log("\nDeleting...");
  page.once("dialog", (d) => d.accept());
  await page.click('button:has-text("Delete")');
  await page.waitForURL(BASE + "/", { timeout: 15000 });
  await page.waitForSelector("text=Your dictionary is empty", { timeout: 15000 });
  assert(true, "delete persisted, back to Empty state");

  console.log("\n✅ Live production site fully verified end-to-end.");
} finally {
  await browser.close();
}
