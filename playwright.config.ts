import { defineConfig, devices } from "@playwright/test";

const PORT = 4173;
const BASE_PATH = "/react-agnostic-table/";

const viewports = [
  { name: "mobile-360", width: 360, height: 740 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "desktop-1280", width: 1280, height: 800 },
];

export default defineConfig({
  testDir: "visual",
  outputDir: "test-results",
  fullyParallel: false,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { outputFolder: "playwright-report", open: "never" }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
  },
  projects: viewports.map(({ name, width, height }) => ({
    name,
    use: { ...devices["Desktop Chrome"], viewport: { width, height } },
  })),
  webServer: {
    // vite.config.ts resolves `base` to "/" for every non-build command, preview included,
    // so the base is passed explicitly to match the built asset URLs.
    command: `npx vite preview --port ${PORT} --strictPort --base ${BASE_PATH}`,
    cwd: "page",
    url: `http://localhost:${PORT}${BASE_PATH}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
