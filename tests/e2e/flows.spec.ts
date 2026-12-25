import AxeBuilder from "@axe-core/playwright";
import { expect, prefs, test } from "./helpers";
test("the intro can be skipped, replays on reload, and the core opens pages by keyboard", async ({ page }) => { await prefs(page, { introSeen: true, quality: "low" }); await page.goto("/"); const skip = page.getByRole("button", { name: /skip/i }); await expect(skip).toBeVisible({ timeout: 30000 }); await skip.click(); await expect(page.getByRole("heading", { level: 1 })).toBeVisible(); await page.reload(); await expect(skip).toBeVisible(); await skip.click(); const link = page.getByRole("main").getByRole("link", { name: /meet uday|identity/i }).first(); await link.focus(); await page.keyboard.press("Enter"); await expect(page).toHaveURL(/identity/); });
test("the site works without WebGL", async ({ page }) => { await prefs(page, { quality: "high" }); await page.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, t: string, ...a: unknown[]) { return /webgl|webgpu/.test(t) ? null : (g as (...x: unknown[]) => unknown).call(this, t, ...a); } as typeof g; }); await page.goto("/"); await expect(page.getByRole("heading", { level: 1 })).toBeVisible(); await page.goto("/labs/graphics/terrain"); await expect(page.getByRole("alert").filter({ hasText: /WebGL/ })).toBeVisible(); });
test("text is readable without JavaScript", async ({ browser }) => { const c = await browser.newContext({ javaScriptEnabled: false }), p = await c.newPage(); await p.goto("/professional"); await expect(p.getByText("Aditya University", { exact: false }).first()).toBeVisible(); await p.goto("/projects/sharex"); await expect(p.getByRole("heading", { level: 1 })).toBeVisible(); await c.close(); });
test("command palette finds and opens things @mobile", async ({ page }) => { await prefs(page); await page.goto("/identity"); await page.getByRole("button", { name: /^Search/ }).click(); await page.getByRole("combobox").fill("terrain"); await page.keyboard.press("Enter"); await expect(page).toHaveURL(/graphics\/terrain/); });
test("modes, theme and motion are kept", async ({ page }) => { await prefs(page); await page.goto("/projects/sharex"); await page.getByRole("button", { name: "Menu and settings" }).click(); await page.getByRole("radio", { name: /Developer/ }).click(); await expect(page).toHaveURL(/projects\/sharex/); await expect(page.getByRole("complementary", { name: "Developer panel" })).toBeVisible(); await page.getByRole("button", { name: "Menu and settings" }).click(); await page.getByRole("switch", { name: /Light theme/ }).click(); await page.keyboard.press("Escape"); await page.reload(); await expect(page.locator("html")).toHaveAttribute("data-theme", "pearl"); await expect(page.locator("html")).toHaveAttribute("data-mode", "developer"); const axe = await new AxeBuilder({ page }).withTags(["wcag2aa"]).analyze(); expect(axe.violations.map((v) => v.id + v.nodes[0].target)).toEqual([]); });
test("the assistant answers with sources, admits gaps and offers pages @mobile", async ({ page }) => { await prefs(page); await page.goto("/identity"); await page.getByRole("button", { name: /^Ask/ }).click(); const d = page.getByRole("dialog"); await expect(d.getByText(/not Uday himself/)).toBeVisible(); const box = d.getByRole("textbox"); await box.fill("What is the status of ShareX?"); await page.keyboard.press("Enter"); await expect(d.getByRole("log")).toContainText("In Development"); await box.fill("What is his salary?"); await page.keyboard.press("Enter"); await expect(d.getByRole("log")).toContainText("not on this site"); await d.getByRole("link", { name: /Open ShareX/ }).click(); await expect(page).toHaveURL(/projects\/sharex/); });
test("the terminal reads the portfolio and cannot run programs @mobile", async ({ page }) => { await prefs(page); await page.goto("/terminal"); const i = page.getByLabel("Command", { exact: false }).first(); await i.fill("project sharex"); await i.press("Enter"); await expect(page.getByRole("log")).toContainText("In Development"); await i.fill("rm -rf /"); await i.press("Enter"); await expect(page.getByRole("log")).toContainText("cannot run programs"); await i.fill("open graph-algorithms"); await i.press("Enter"); await expect(page).toHaveURL(/labs\/engineering\/graph-algorithms/); });
test("SQL runs in the browser and respects constraints", async ({ page }) => { await prefs(page); await page.goto("/labs/engineering/database"); await page.getByRole("button", { name: "Run query" }).click({ timeout: 30000 }); await expect(page.getByRole("cell", { name: "Databases" })).toBeVisible(); await page.getByLabel("Your SQL").fill("INSERT INTO enrolments VALUES (1, 5, 140);"); await page.getByRole("button", { name: "Run query" }).click(); await expect(page.getByRole("alert").filter({ hasText: "CHECK" })).toBeVisible(); });
test("innovation pairs both projects with cover captions", async ({ page }) => { await prefs(page); await page.goto("/innovation"); await expect(page.getByRole("heading", { level: 3, name: "ShareX" })).toBeVisible(); await expect(page.getByRole("heading", { level: 3, name: "ColoursFlux" })).toBeVisible(); await expect(page.getByText("Offline-first festival companion", { exact: true })).toBeVisible(); await expect(page.getByRole("link", { name: "Read the case study", exact: true })).toHaveCount(2); });
test("the gallery is empty while the exposure simulator stays available", async ({ page }) => { await prefs(page); await page.goto("/perspective"); await expect(page.getByRole("heading", { name: "The gallery", exact: true })).toBeVisible(); await expect(page.getByText("Nothing is hanging here yet.")).toBeVisible(); await expect(page.getByRole("region", { name: "Photographs" })).toHaveCount(0); await expect(page.getByRole("heading", { name: "Take the picture", exact: true })).toBeVisible(); });
test("the camera asks first, runs locally and stops", async ({ page }) => { test.setTimeout(150000); await prefs(page); const out: string[] = []; page.on("request", (r) => { if (r.method() === "POST" && !/analytics/.test(r.url())) out.push(r.url()); }); await page.goto("/labs/ai/computer-vision"); await page.getByRole("tab", { name: "Filters" }).click(); await page.getByRole("button", { name: "Allow the camera" }).click(); await expect(page.getByText("Camera on")).toBeVisible({ timeout: 60000 }); await page.getByRole("button", { name: "Stop camera" }).click(); await expect(page.getByRole("button", { name: "Allow the camera" })).toBeVisible(); expect(await page.evaluate(() => (document.querySelector("video") as HTMLVideoElement).srcObject)).toBeNull(); expect(out).toEqual([]); });
test("résumé downloads as a PDF", async ({ request }) => { const r = await request.get("/api/resume"); expect(r.headers()["content-type"]).toBe("application/pdf"); expect((await r.body()).subarray(0, 5).toString()).toBe("%PDF-"); });
test("search engines and installs get what they need", async ({ request }) => { const m = await (await request.get("/manifest.webmanifest")).json(); for (const i of m.icons) expect((await request.get(i.src)).status()).toBe(200); expect(await (await request.get("/sitemap.xml")).text()).toContain("/projects/sharex"); expect(await (await request.get("/sitemap.xml")).text()).toContain("/projects/coloursflux"); expect((await request.get("/opengraph-image")).headers()["content-type"]).toBe("image/png"); expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /admin"); });
test("essential pages open offline", async ({ page, context, clean }) => { await prefs(page); await page.goto("/"); await page.evaluate(() => navigator.serviceWorker.ready); await page.waitForTimeout(2500); await page.goto("/identity"); await page.waitForLoadState("networkidle"); await context.setOffline(true); await page.goto("/professional"); await expect(page.getByRole("heading", { level: 1 })).toBeVisible(); await page.goto("/labs/graphics/cloth"); await expect(page.getByRole("heading", { level: 1 })).toHaveText("You are offline."); await context.setOffline(false); clean.length = 0; });

test("a new scroll at a dimension boundary goes forward or back", async ({ page }) => {
  await prefs(page);
  await page.goto("/identity");
  await page.getByRole("button", { name: "Sound effects" }).click();
  await expect(page.getByRole("button", { name: "Sound effects" })).toHaveAttribute("aria-pressed", "false");
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.mouse.wheel(0, 120);
  await expect(page).toHaveURL(/achievements$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Achievements");
  await page.mouse.wheel(0, -120);
  await expect(page).toHaveURL(/identity$/);
});

test("scrolling enters each chapter at the top and ends at Contact", async ({ page }) => {
  await prefs(page);
  await page.goto("/identity");
  await page.getByRole("button", { name: "Sound effects" }).click();
  for (const target of ["achievements", "innovation", "perspective", "intelligence", "#contact"]) {
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.mouse.wheel(0, 120);
    await expect(page).toHaveURL(new RegExp("/" + target + "$"));
    if (target !== "#contact") await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
    else await expect(page.locator("#contact-h")).toBeInViewport();
    await page.waitForTimeout(200); // Start a new gesture after the previous wheel burst.
  }
});

test("Identity switches scenes and lets visitors explore skills @mobile", async ({ page }) => {
  await prefs(page);
  await page.goto("/identity");
  const photo = page.getByRole("button", { name: "Photographer" });
  await photo.click();
  await expect(photo).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".id-scene")).toHaveAttribute("data-lens", "true");
  await page.getByRole("button", { name: "Software Developer" }).click();
  await expect(photo).toHaveAttribute("aria-pressed", "false");
  await page.getByRole("button", { name: /Development tools/ }).click();
  await expect(page.locator(".skill-system")).toContainText("VS Code");
});

test("journey milestones show the right institution @mobile", async ({page}) => {
  await prefs(page);
  await page.goto("/identity#education");
  await page.getByRole("button", {name:/Internship/}).click();
  await expect(page.locator("#milestone")).toContainText("TECNINIT");
  await page.getByRole("button", {name:"Next milestone"}).click();
  await expect(page.locator("#milestone")).toContainText("Aditya University");
});

test("contact topics preserve custom text and submit with a mocked endpoint @mobile", async ({page}) => {
  await prefs(page);
  await page.route("**/api/contact", route => route.fulfill({json:{ok:true}}));
  await page.goto("/#contact");
  const form = page.getByRole("form", {name:"Contact"});
  const topic = form.getByRole("button", {name:"Project idea"});
  await form.getByRole("textbox", {name:"Subject"}).fill("Portfolio enquiry");
  await topic.click();
  await expect(form.getByRole("textbox", {name:"Subject"})).toHaveValue("Project idea");
  await topic.click();
  await expect(form.getByRole("textbox", {name:"Subject"})).toHaveValue("Portfolio enquiry");
  await form.getByLabel("Name", {exact:true}).fill("Test User");
  await form.getByLabel("Email", {exact:true}).fill("test@example.com");
  await form.getByLabel("Message", {exact:true}).fill("Testing the contact form.");
  await form.getByRole("button", {name:"Send message"}).click();
  await expect(page.getByText("Message received.")).toBeVisible();
});

test("audio works across gestures without an enable prompt @mobile", async ({ page }) => {
  await prefs(page, { sound: false });
  await page.addInitScript(() => {
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      const context = this.context;
      const record = () => {
        if (context.state === "running") document.documentElement.dataset.lastCue = String(this.buffer?.duration);
      };
      if (context.state === "running") record();
      else context.addEventListener("statechange", record, { once: true });
      start.apply(this, args);
    };
  });
  await page.goto("/");
  await expect(page.getByText("Enable sound", { exact: true })).toHaveCount(0);
  await expect(page.locator(".lite-home")).toBeAttached();
  await page.locator("#name").click();
  await expect(page.locator("html")).toHaveAttribute("data-last-cue", "3");
  await page.getByRole("button", {name: "Project idea"}).click();
  await expect(page.locator("html")).toHaveAttribute("data-last-cue", "0.4");
  await page.getByRole("button", {name: "Sound effects"}).click();
  await expect(page.getByRole("button", {name: "Sound effects"})).toHaveAttribute("aria-pressed", "false");
});
