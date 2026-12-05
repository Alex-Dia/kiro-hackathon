import { defineConfig } from '@playwright/test';
import path from 'path';

const e2eDb = path.resolve(__dirname, 'test_e2e.db');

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
      command: `DATABASE_URL=sqlite:///${e2eDb} uv run python backend/seed.py && DATABASE_URL=sqlite:///${e2eDb} uv run uvicorn backend.app.main:app --port 8000`,
      port: 8000,
      reuseExistingServer: false,
      timeout: 30000,
    },
    {
      command: 'npm run dev --workspace=frontend',
      port: 5173,
      reuseExistingServer: false,
      timeout: 30000,
    },
  ],
});
