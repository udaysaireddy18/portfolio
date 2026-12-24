import { test as base, expect, type Page } from "@playwright/test";
import { labs, labHref } from "../../src/config/labs"; import { content } from "../../src/config/content";
export const pages = ["/", "/identity", "/achievements", "/innovation", "/perspective", "/intelligence", "/projects", ...content.projects.map((p) => `/projects/${p.slug}`), "/labs", "/professional", "/terminal", ...labs.map(labHref)];
export async function prefs(page: Page, p: Record<string, unknown> = {}) { await page.addInitScript((state) => { if (!localStorage.getItem("fifth-ui")) localStorage.setItem("fifth-ui", JSON.stringify({ state, version: 0 })); }, { mode: "immersive", theme: "void", quality: "lite", qualityChosen: true, motion: true, introSeen: true, lastPath: null, ...p }); }
/** Fails a test if the page logs an error, throws, or requests something that is missing. */
export const test = base.extend<{ clean: string[] }>({ clean: [async ({ page }, use) => { const bad: string[] = []; page.on("console", (m) => { if (m.type() === "error") bad.push(`console: ${m.text()}`); }); page.on("pageerror", (e) => bad.push(`error: ${e.message}`)); page.on("response", (r) => { if (r.status() >= 400) bad.push(`${r.status()} ${r.url()}`); }); await use(bad); expect(bad).toEqual([]); }, { auto: true }] });
export { expect };
