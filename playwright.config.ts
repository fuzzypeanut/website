import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  workers: 1,
  timeout: 18000,
  use: {
    viewport: { width: 1440, height: 960 },
    reducedMotion: "reduce",
    actionTimeout: 3500,
  },
});
