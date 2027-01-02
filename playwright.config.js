import { defineConfig, devices } from '@playwright/test'

const PORT = 5174

export default defineConfig({
  testDir: './tests/e2e',
  // A subfolder, so Playwright does not delete the unit test report that shares test-results/.
  outputDir: 'test-results/e2e',
  fullyParallel: true,
  // Software WebGL is heavy, so fewer parallel browsers and a longer wait keep slow machines stable.
  workers: process.env.CI ? 2 : 3,
  // Loading the 3D model in software WebGL can take most of the default 30 seconds.
  timeout: 60_000,
  expect: { timeout: 10_000 },
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  // On CI: annotations, an HTML report with traces and screenshots, and JUnit XML for the test summary.
  reporter: process.env.CI
      ? [['github'], ['html', { open: 'never' }], ['junit', { outputFile: 'test-results/e2e-junit.xml' }]]
      : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'on-first-retry',
    // Screenshots of every test on CI make the report easy to review without running anything.
    screenshot: process.env.CI ? 'on' : 'off',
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