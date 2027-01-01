import { defineConfig, devices } from 'playwright/test';

const PORT = '6011';
const MOUSE = '**/*.mouse.e2e.ts';
const TOUCH = '**/*.touch.e2e.ts';
const inCI = process.env.CI !== undefined;
// The build of an app that installed the packed packages, in place of the website's.
const installed = process.env.SITE_DIST;

// The built website, in the three engines. Component tests run the source in Chromium alone.
export default defineConfig({
  testDir: 'e2e',
  testMatch: installed === undefined ? 'website/diag.e2e.mjs' : 'installed/*.e2e.ts',
  fullyParallel: true,
  forbidOnly: inCI,
  reporter: inCI ? [['list'], ['github']] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      testIgnore: TOUCH,
      use: devices['Desktop Chrome'],
    },
    {
      name: 'firefox',
      testIgnore: TOUCH,
      use: devices['Desktop Firefox'],
    },
    {
      name: 'webkit',
      testIgnore: TOUCH,
      use: devices['Desktop Safari'],
    },
    {
      name: 'chromium-phone',
      testIgnore: MOUSE,
      use: devices['Pixel 7'],
    },
    {
      // Playwright has no mobile Firefox: `isMobile` throws there, touch alone works.
      name: 'firefox-phone',
      testIgnore: MOUSE,
      use: {
        ...devices['Desktop Firefox'],
        hasTouch: true,
      },
    },
    {
      name: 'webkit-phone',
      testIgnore: MOUSE,
      use: devices['iPhone 15'],
    },
  ],
  webServer: {
    command: `pnpm exec vite preview --port ${PORT} --strictPort --outDir ${installed ?? 'dist'}`,
    cwd: 'apps/website',
    url: `http://localhost:${PORT}`,
  },
});
