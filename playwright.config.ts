import { defineConfig, devices } from "@playwright/test";
const args = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--disable-dev-shm-usage"];
const external = process.env.E2E_URL;
/** Runs against a production build with the embedded database, so no accounts or keys are needed. */
export default defineConfig({
  testDir: "tests/e2e", timeout: 90000, expect: { timeout: 15000 }, workers: 1, retries: process.env.CI ? 1 : 0, reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: { baseURL: external ?? "http://localhost:3100", launchOptions: { args }, trace: "retain-on-failure" },
  projects: [{ name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1360, height: 850 } } }, { name: "mobile", use: { ...devices["Pixel 7"] }, grep: /@mobile/ }],
  webServer: external ? undefined : { command: "npm run db:local && npx next start -p 3100", url: "http://localhost:3100/robots.txt", timeout: 60000, env: { LOCAL_DB: "1", ALLOW_LOCAL_DB_IN_PRODUCTION: "1", LOCAL_ADMIN_PASSWORD: "e2e-password", HASH_SALT: "e2e" } },
});
