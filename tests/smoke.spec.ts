import { expect, test } from '@playwright/test';

const pages = [
  { path: '/el/', lang: 'el', h1: /Από τη συζήτηση/, cta: 'Ζητήστε πιλοτικό' },
  { path: '/', lang: 'en', h1: /From conversation/, cta: 'Request a pilot' },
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
    const subject = p.lang === 'en' ? 'Voxilo pilot' : 'Πιλοτικό Voxilo';
    const href = 'mailto:marselotska@gmail.com?subject=' + encodeURIComponent(subject);
    await expect(cta).toHaveAttribute('href', href);
    await expect(page.locator('a[href^="mailto:"]')).toHaveCount(6);
    await expect(page.locator('a[href^="mailto:"]:not([href="' + href + '"])')).toHaveCount(0);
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
  const families = ['Commissioner Variable', 'JetBrains Mono Variable'];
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
  await page.getByRole('link', { name: 'ΕΛ', exact: true }).click();
  await expect(page).toHaveURL(/\/el\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'el');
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

for (const path of ['/', '/el/']) {
  test('sample audio and edited draft '+path, async ({page})=>{
    await page.goto(path);
    await page.locator('.hot[data-open="0"]').click();
    await page.locator('audio').evaluate(async a=>{if (!(a instanceof HTMLAudioElement)) throw Error(); await a.play();a.pause()});
    await page.locator('[data-next="1"]').click();
    await page.locator('#owner').fill('Anna');
    await page.locator('#due').fill('Wednesday');
    await page.locator('[data-next="2"]').click();
    await expect(page.locator('textarea')).toHaveValue(/Anna will send the final website copy by Wednesday/);
    await page.keyboard.press('Escape');
    await expect(page.locator('dialog')).toBeHidden();
  });
}

for (const path of ['/', '/el/']) {
  test('timestamp plays audio and each language keeps its own edits '+path, async ({page})=>{
    await page.setViewportSize({width: 360, height: 740});
    await page.goto(path);
    await page.locator('[data-listen]').click();
    await expect(page.locator('audio')).toHaveJSProperty('paused',false);
    await page.locator('[data-step="2"]').click();
    const draft=page.locator('textarea');
    await draft.fill('English edits');
    await page.locator('select').selectOption('el');
    await expect(draft).toHaveValue(/Παρασκευή/);
    await draft.fill('Ελληνικό κείμενο');
    await page.locator('select').selectOption('en');
    await expect(draft).toHaveValue('English edits');
    await page.locator('select').selectOption('el');
    await expect(draft).toHaveValue('Ελληνικό κείμενο');
    await expect(page.locator('audio')).toHaveJSProperty('paused',true);
  });
}
