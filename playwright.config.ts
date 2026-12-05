<<<<<<< HEAD
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    },
  ],
  webServer: [
    {
      command: 'uv run uvicorn backend.main:app --port 8000',
      url: 'http://localhost:8000/api/products',
      reuseExistingServer: false,
      timeout: 30000,
      env: {
        DB_PATH: '/tmp/test-e2e.db',
      },
    },
    {
      command: 'npm run dev --workspace=frontend',
      url: 'http://localhost:5173',
      reuseExistingServer: false,
      timeout: 30000,
    },
  ],
});
=======
import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  use: {
    baseURL: 'http://localhost:5173',
    channel: 'chrome',
    headless: true,
  },
  webServer: [
    {
      command: 'uv run uvicorn backend.app.main:app --port 8000',
      port: 8000,
      reuseExistingServer: false,
      env: { DB_PATH: 'backend/data/e2e_test.db' },
      timeout: 30_000,
    },
    {
      command: 'npm run dev --workspace=frontend',
      port: 5173,
      reuseExistingServer: false,
      timeout: 30_000,
    },
  ],
})
>>>>>>> xuanan
