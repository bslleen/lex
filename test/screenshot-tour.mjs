import { chromium } from "playwright";

const BASE = "http://localhost:3000";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 800, height: 900 } });
page.on("pageerror", (err) => console.log("[pageerror]", err.message));
page.on("console", (msg) => {
  if (msg.type() === "error") console.log("[console error]", msg.text());
});

await page.goto(BASE);
await page.waitForSelector("text=Signed in as", { timeout: 15000 });

const words = [
  { text: "ephemeral", definition: "Lasting for a very short time.", tag: "adjective" },
  { text: "banter", definition: "Playful, teasing conversation.", tag: "social" },
  { text: "zenith", definition: "The time at which something is most powerful.", tag: "noun" },
];

for (const w of words) {
  await page.goto(`${BASE}/add`);
  await page.waitForSelector('input[type="text"]', { timeout: 15000 });
  await page.fill('input[type="text"]', w.text);
  await page.fill("textarea >> nth=0", w.definition);
  await page.fill('input[placeholder="New tag name"]', w.tag);
  await page.click('button:has-text("Add tag")');
  await page.waitForSelector('button:has-text("Add tag"):not([disabled])', { timeout: 10000 });
  await page.click('button[type="submit"]:has-text("Add entry")');
  await page.waitForURL(BASE + "/", { timeout: 10000 });
  await page.waitForTimeout(500);
  console.log(`after "${w.text}":`, await page.locator("text=Signed in as").innerText());
}

await page.screenshot({ path: "/tmp/lex-1-library.png", fullPage: true });

await page.goto(`${BASE}/add`);
await page.waitForSelector('input[type="text"]', { timeout: 15000 });
await page.screenshot({ path: "/tmp/lex-2-add.png", fullPage: true });

await page.goto(BASE);
await page.waitForSelector("text=Signed in as", { timeout: 15000 });
await page.getByText("ephemeral", { exact: true }).click();
await page.waitForURL(/\/entry\//);
await page.waitForTimeout(1000);
await page.screenshot({ path: "/tmp/lex-3-detail.png", fullPage: true });

await page.click("text=Edit");
await page.waitForURL(/\/edit$/);
await page.waitForSelector('input[type="text"]', { timeout: 15000 });
await page.screenshot({ path: "/tmp/lex-4-edit.png", fullPage: true });

console.log("Screenshots saved.");
await browser.close();
