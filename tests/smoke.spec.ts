import { expect, test } from '@playwright/test';

const pages = [
  { path: '/', lang: 'el', h1: /Από τη συζήτηση/, cta: 'Ζητήστε πιλοτικό' },
  { path: '/en/', lang: 'en', h1: /From conversation/, cta: 'Request a pilot' },
];

for (const p of pages) {
  test(`${p.path} renders with language, hreflang and sections`, async ({ page }) => {
    await page.goto(p.path);
    await expect(page.locator('html')).toHaveAttribute('lang', p.lang);
    await expect(page.locator('h1')).toHaveText(p.h1);
    await expect(page.locator('link[rel="alternate"][hreflang="el"]')).toHaveCount(1);
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveCount(1);
    for (const id of ['problem', 'review', 'how', 'compare', 'trust', 'pricing', 'faq']) {
      await expect(page.locator(`#${id}`)).toBeVisible();
    }
    await expect(page.locator('details')).toHaveCount(6);
    const cta = page.getByRole('link', { name: p.cta }).first();
    await expect(cta).toHaveAttribute('href', /^mailto:hello@praktika\.example/);
    await expect(page.locator('[data-hero-demo]')).toHaveAttribute('data-done', 'true', { timeout: 5000 });
  });

  test(`${p.path} has no horizontal overflow at 320px`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    await page.goto(p.path);
    // body uses overflow-x: clip, so scrollWidth alone would hide problems:
    // check that no visible element in header/main sticks out of the viewport.
    const offenders = await page.evaluate(() =>
      [...document.querySelectorAll('header *, main *')]
        .filter((el) => !el.closest('.sr-only') && el.getBoundingClientRect().width > 0)
        .filter((el) => el.getBoundingClientRect().right > window.innerWidth + 0.5 || el.getBoundingClientRect().left < -0.5)
        .map((el) => `${el.tagName.toLowerCase()}.${(el as HTMLElement).className}`),
    );
    expect(offenders).toEqual([]);
  });

  test(`${p.path} hero fits in a 1280x800 fold`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(p.path);
    await page.locator('[data-hero-demo][data-done]').waitFor();
    const bottom = await page.evaluate(() => {
      const hero = document.querySelector('.hero__grid')!;
      return hero.getBoundingClientRect().bottom;
    });
    expect(bottom).toBeLessThanOrEqual(800);
  });
}

test('every face renders Greek without fallback', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const families = ['GFS Didot', 'Literata Variable', 'Commissioner Variable', 'JetBrains Mono Variable'];
  const sample = 'ΆΈΉΊΌΎΏ άέήίόύώ ϊΐϋΰ ΑΠΟΦΑΣΗ Ζωή Ψυχή';
  for (const f of families) {
    const ok = await page.evaluate(
      async ([family, text]) => {
        await document.fonts.load(`24px "${family}"`, text);
        return document.fonts.check(`24px "${family}"`, text);
      },
      [f, sample] as const,
    );
    expect(ok, f).toBe(true);
  }
});

test('language switch links between locales', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'EN', exact: true }).click();
  await expect(page).toHaveURL(/\/en\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('replay respects a mid-sequence change to reduced motion', async ({ page }) => {
  await page.goto('/');
  const demo = page.locator('[data-hero-demo]');
  await page.locator('[data-hero-demo].s3').waitFor();
  await page.locator('[data-replay]').click();
  await expect(demo).not.toHaveClass(/\bs3\b/);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(demo).toHaveAttribute('data-done', 'true', { timeout: 1000 });
  await expect(page.locator('[data-stamp]')).toBeVisible();
  await expect(page.locator('.hero__title [aria-hidden]')).toHaveCount(0);
});
