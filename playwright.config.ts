import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 60000,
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
      timeout: 30000,
      env: {
        DATABASE_URL: 'sqlite:///test_e2e.db',
      },
    },
    {
      command: 'npm run dev --workspace=frontend',
      port: 5173,
      reuseExistingServer: false,
      timeout: 30000,
    },
  ],
});
