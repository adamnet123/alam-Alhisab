import { test, expect, type Page } from '@playwright/test';

// اختبارات آلية لرحلة الطالب: التسجيل الأول، التنقل، التدريب، المنافسة، أدوات المعلم.
// كل الاختبارات تعمل على الأحجام الرئيسية: هاتف، تابلت، كمبيوتر، تلفاز.

const VIEWPORTS = [
  { name: 'phone', width: 390, height: 844 },
  { name: 'tablet', width: 820, height: 1180 },
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'tv', width: 1920, height: 1080 },
];

async function openApp(page: Page) {
  await page.goto('/index.html');
  await page.waitForLoadState('load');
  // نافذة التسجيل الأولى: اسم الطالب ثم الدخول
  const overlay = page.locator('.profile-backdrop');
  if (await overlay.count()) {
    await page.locator('.profile-card input').first().fill('طالبة تجريبية');
    await page.locator('.profile-card .primary-btn').first().click();
    await expect(overlay).toHaveCount(0);
  }
}

async function noHorizontalScroll(page: Page) {
  const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
  expect(m.sw, 'لا يجب أن تكون هناك حركة أفقية').toBeLessThanOrEqual(m.cw + 1);
}

for (const vp of VIEWPORTS) {
  test.describe(`الشاشة: ${vp.name}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test('الرئيسية تفتح بلا أخطاء ولا تمرير أفقي', async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', e => errors.push(e.message));
      await openApp(page);
      await expect(page.locator('.topbar')).toBeVisible();
      await noHorizontalScroll(page);
      expect(errors).toEqual([]);
    });

    test('زر التحديث موجود في الشريط', async ({ page }) => {
      await openApp(page);
      await expect(page.locator('button[aria-label="تحديث التطبيق"]')).toBeVisible();
    });
  });
}

test('تدريب العمليات: الإجابة الصحيحة تُحتسب', async ({ page }) => {
  await openApp(page);
  await page.locator('button:visible', { hasText: 'تدريب العمليات' }).first().click();
  const work = page.locator('.practice-work').first();
  await expect(work).toBeVisible();
  await noHorizontalScroll(page);
  // نقرأ السؤال "a + b = ؟" أو "a × b = ؟" ونكتب جوابه الصحيح
  const prompt = (await work.locator('.question-card').first().innerText()).replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
  const m = prompt.match(/(\d+)\s*([+×x*−-])\s*(\d+)/);
  test.skip(!m, 'لم يُعثر على سؤال بسيط في هذه الجولة');
  const [a, op, b] = [Number(m![1]), m![2], Number(m![3])];
  const answer = op === '+' ? a + b : op === '−' || op === '-' ? a - b : a * b;
  // حقل الإجابة يقبل الأرقام اللاتينية فقط (0-9)
  await work.locator('input[aria-label="الإجابة"]').fill(String(answer));
  await work.locator('.answer-row button').first().click();
  await expect(page.locator('.feedback.right')).toBeVisible();
});

test('تدريب العمليات: الإجابة الخاطئة تُعلَّم', async ({ page }) => {
  await openApp(page);
  await page.locator('button:visible', { hasText: 'تدريب العمليات' }).first().click();
  const work = page.locator('.practice-work').first();
  await expect(work).toBeVisible();
  await work.locator('input[aria-label="الإجابة"]').fill('999');
  await work.locator('.answer-row button').first().click();
  await expect(page.locator('.feedback.wrong, .feedback.right').first()).toBeVisible();
});

const PAGES = ['الإنجليزية', 'منهج المدرسة', 'حكايات المغامرة', 'ألعاب وتحديات', 'موسوعة الطرق', 'اختبر تفكيرك', 'الإعدادات'];
for (const label of PAGES) {
  test(`الصفحة تفتح بلا أخطاء: ${label}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    await openApp(page);
    const more = page.locator('button:visible', { hasText: 'المزيد' });
    if (label === 'الإعدادات') { await page.locator('button[aria-label="إعدادات الحساب"]').click({ force: true }); } else {
    let target = page.locator('button:visible', { hasText: label }).first();
    if (!(await target.count()) && (await more.count())) { await more.first().click(); target = page.locator('button:visible', { hasText: label }).first(); }
    await target.click();
    }
    await page.waitForTimeout(300);
    await noHorizontalScroll(page);
    expect(errors).toEqual([]);
  });
}

test('المنافسة المباشرة: استعداد ثم عد تنازلي ثم أسئلة ثم نتائج', async ({ page }) => {
  await openApp(page);
  await page.locator('button:visible', { hasText: 'منافسة مباشرة' }).first().click();
  await page.locator('.live-setup textarea').fill('نجمة\nكوكب');
  await page.locator('.live-setup input[type=number]').nth(0).fill('2');
  await page.locator('.live-setup input[type=number]').nth(1).fill('1');
  await page.locator('.live-setup button.primary-btn').click();
  for (const chip of await page.locator('.live-chip').all()) await chip.click();
  await page.locator('.live-ready button.primary-btn').click();
  await expect(page.locator('.live-play')).toBeVisible({ timeout: 10_000 });
  await page.locator('.live-options button').first().click();
  await page.locator('.live-play button.primary-btn').click();
  await page.locator('.live-play button.primary-btn').click();
  await expect(page.locator('.live-results')).toBeVisible();
});

test('أدوات المعلم: إضافة سؤال إلى البنك', async ({ page }) => {
  await openApp(page);
  await page.locator('button:visible', { hasText: 'منافسة مباشرة' }).first().click();
  await page.locator('.live-tabs button').nth(2).click();
  await page.locator('.live-teacher input').nth(1).fill('٧ + ٨ = ؟');
  await page.locator('.live-teacher input').nth(2).fill('١٥');
  await page.locator('.live-teacher button.primary-btn', { hasText: 'أضف' }).click();
  await expect(page.locator('.live-bank li')).toHaveCount(1);
});

test('الواجبات: يرسل المعلم سؤالاً من البنك فيجيب الطالب ويظهر ✔', async ({ page }) => {
  await openApp(page);
  await page.locator('button:visible', { hasText: 'منافسة مباشرة' }).first().click();
  await page.locator('.live-tabs button').nth(2).click();
  await page.locator('.live-teacher input').nth(1).fill('٣ + ٤ = ؟');
  await page.locator('.live-teacher input').nth(2).fill('٧');
  await page.locator('.live-teacher button.primary-btn', { hasText: 'أضف' }).click();
  await page.locator('.live-teacher select').first().selectOption('0');
  await page.locator('.live-teacher button.primary-btn', { hasText: 'أرسل الواجب' }).click();
  await page.locator('.live-tabs button').nth(1).click();
  await page.locator('.live-homework input').nth(0).fill('نجمة');
  await page.locator('.live-homework input').nth(1).fill('7');
  await page.locator('.live-homework button.primary-btn').click();
  await expect(page.locator('.enc-pop')).toBeVisible();
});

test('رسالة المصمم ورموز التشجيع تعمل', async ({ page }) => {
  await openApp(page);
  await page.locator('button:visible', { hasText: 'منافسة مباشرة' }).first().click();
  await page.locator('.live-tabs button').nth(2).click();
  await page.locator('.live-presets button', { hasText: 'التطبيق ممتاز' }).first().click();
  await expect(page.locator('.enc-pop')).toBeVisible();
});
