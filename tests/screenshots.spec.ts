import { test, type Page } from '@playwright/test';

// Captures the screenshot set in docs/screenshots. Run against `pnpm preview`.
const OUT = 'docs/screenshots';
const viewports = {
  desktop: { width: 1440, height: 900 },
  tablet: { width: 834, height: 1112 },
  mobile: { width: 390, height: 844 },
} as const;
const langs = { el: '/el/', en: '/' } as const;

async function settle(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  await page.locator('[data-hero-demo][data-done]').waitFor({ timeout: 8000 });
}

async function revealAll(page: Page) {
  await page.evaluate(() => document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-in')));
  await page.waitForTimeout(600);
}

for (const [device, viewport] of Object.entries(viewports)) {
  for (const [lang, path] of Object.entries(langs)) {
    test(`screenshot ${device}-${lang}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto(path);
      await settle(page);
      await page.screenshot({ path: `${OUT}/${device}-${lang}.png` });
      await revealAll(page);
      await page.screenshot({ path: `${OUT}/${device}-${lang}-full.png`, fullPage: true });
    });
  }
}

for (const [lang, path] of Object.entries(langs)) {
  test(`screenshot desktop-${lang}-dark`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.setViewportSize(viewports.desktop);
    await page.goto(path);
    await settle(page);
    await page.screenshot({ path: `${OUT}/desktop-${lang}-dark.png` });
  });
}

test('screenshot desktop-el-dark-full', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.setViewportSize(viewports.desktop);
  await page.goto('/el/');
  await settle(page);
  await revealAll(page);
  await page.screenshot({ path: `${OUT}/desktop-el-dark-full.png`, fullPage: true });
});

test('screenshot reduced motion hero', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize(viewports.desktop);
  await page.goto('/el/');
  await settle(page);
  await page.screenshot({ path: `${OUT}/desktop-el-reduced-motion.png` });
});

test('screenshot hero mid-sequence', async ({ page }) => {
  await page.setViewportSize(viewports.desktop);
  await page.goto('/el/');
  await page.evaluate(() => document.fonts.ready);
  await page.locator('#demo').evaluate(el => el.scrollIntoView());
  await page.locator('[data-hero-demo].s3:not(.s4)').waitFor({ timeout: 4000 });
  await page.screenshot({ path: `${OUT}/desktop-el-sequence.png`, fullPage: false });
});

test('og image', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 630 });
  await page.goto('/');
  await settle(page);
  await page.screenshot({ path: 'public/og.png' });
});
