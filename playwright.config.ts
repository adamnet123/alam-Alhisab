import { defineConfig } from '@playwright/test';

// الاختبار الآلي لواجهة الطالب. يشغّل الموقع المبني من مجلد dist.
// لتشغيله: pnpm build:pages ثم pnpm test:e2e
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 90_000,
  use: {
    baseURL: process.env.APP_URL ?? 'http://127.0.0.1:4173/',
    launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH, args: ['--no-sandbox'] } : {},
  },
  webServer: process.env.APP_URL ? undefined : {
    command: 'pnpm exec vite preview --base ./ --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173/',
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
