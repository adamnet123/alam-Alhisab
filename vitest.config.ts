import { defineConfig } from 'vitest/config';

// اختبارات الوحدات فقط؛ اختبارات الواجهة (Playwright) في tests/e2e تعمل بالأمر pnpm test:e2e
export default defineConfig({
  test: { include: ['src/**/*.test.ts', 'src/**/*.test.tsx'] },
});
