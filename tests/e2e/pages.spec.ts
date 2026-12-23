import AxeBuilder from "@axe-core/playwright";
import { expect, pages, prefs, test } from "./helpers";
for (const path of pages) test(`${path} works, fits and is accessible @mobile`, async ({ page }) => {
  await prefs(page); await page.emulateMedia({ reducedMotion: "reduce" }); const r = await page.goto(path); expect(r!.status()).toBe(200); await page.waitForLoadState("networkidle"); await expect(page.locator("h1")).toHaveCount(1); await expect(page).toHaveTitle(/\S/);
  await expect(page.getByText(/^Loading the (laboratory|demonstration)$/)).toHaveCount(0, { timeout: 30000 });
  // Load sections that wait to be near the screen.
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += innerHeight) { scrollTo(0, y); await new Promise((f) => setTimeout(f, 60)); } scrollTo(0, 0); }); await page.waitForTimeout(400);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), "sideways overflow").toBeLessThanOrEqual(1);
  const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze(); expect(axe.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
});
