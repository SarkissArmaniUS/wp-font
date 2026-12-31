import { defineConfig, devices } from '@playwright/test'

const PORT = 5174

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  // Software WebGL is heavy, so fewer parallel browsers and a longer wait keep slow machines stable.
  workers: process.env.CI ? 2 : 3,
  expect: { timeout: 10_000 },
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      // Software rendering, so WebGL also works on CI machines without a GPU.
      use: { ...devices['Desktop Chrome'], launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } },
    },
  ],
  webServer: {
    // WordPress is mocked in the tests, so the URL only needs to be a stable fake host.
    command: `npm run dev -- --port ${PORT} --strictPort --bypass-lock`,
    url: `http://localhost:${PORT}`,
    env: { VITE_WP_URL: 'http://wp.test' },
    reuseExistingServer: !process.env.CI,
  },
})
