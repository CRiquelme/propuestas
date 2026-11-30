import { defineConfig, devices } from "@playwright/test";
import { origin, portOf } from "./src/shared/http/origins";

const e2eOrigin = origin("E2E_ORIGIN");

export default defineConfig({
  testDir: "./e2e",
  outputDir: "./test-results",
  use: { baseURL: e2eOrigin, ...devices["Desktop Chrome"] },
  webServer: {
    command: `next build && next start -p ${portOf(e2eOrigin)}`,
    url: e2eOrigin,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
