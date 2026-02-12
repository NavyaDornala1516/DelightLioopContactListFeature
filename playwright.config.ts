import { defineConfig, devices } from "@playwright/test";
import dotenv from "dotenv";

dotenv.config();

export default defineConfig({
  testDir: "./tests",

  fullyParallel: false,
  timeout: 120000,

  forbidOnly: !!process.env.CI,
  retries: 1,
  workers: 1,

  reporter: [
    [
      "html",
      { outputFolder: `playwright-report/${Date.now()}`, open: "never" },
    ],
  ],

  use: {
    baseURL: process.env.BASE_URL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    actionTimeout: 60000,
    navigationTimeout: 90000,
  },

  projects: [
    {
      name: "setup",
      testMatch: /auth\.setup\.spec\.ts/,
      fullyParallel: false,
      use: {
        baseURL: process.env.BASE_URL,
        launchOptions: {
          slowMo: 0,
        },
      },
    },

    {
      name: "chromium",
      testMatch: /.*\.spec\.ts/,

      testIgnore: [/auth\.setup\.spec\.ts/],

      dependencies: ["setup"],

      use: {
        ...devices["Desktop Chrome"],

        storageState: "auth/auth.json",
      },
    },
  ],
});
