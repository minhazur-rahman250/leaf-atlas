import { defineConfig } from 'playwright/test';
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  workers: 2,
  reporter: 'list',
  use: { baseURL: 'http://127.0.0.1:4391/leaf-atlas/', channel: process.env.CI ? undefined : 'chrome' },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1280, height: 850 } } },
    { name: 'phone', use: { viewport: { width: 375, height: 740 } } },
  ],
  webServer: {
    command: 'npx astro preview --port 4391 --host 127.0.0.1',
    url: 'http://127.0.0.1:4391/leaf-atlas/',
    reuseExistingServer: false,
  },
});
