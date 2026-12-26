// Visual QA + docs screenshot walkthrough.
// Usage (with Vite dev server running): node tools/visual-check.mjs
// If Playwright's browser launch is blocked in a sandbox, run with permission to launch Edge.
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { chromium } from '@playwright/test';

const base = process.env.BASE_URL || 'http://127.0.0.1:5173';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'docs', 'screenshots');
const fixture = path.join(root, 'e2e', 'fixtures', 'portrait-placeholder.jpg');
await mkdir(outDir, { recursive: true });

const errors = [];
const checks = {};

function watch(page, label) {
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`[${label}] console: ${message.text()}`);
  });
  page.on('pageerror', (error) => errors.push(`[${label}] pageerror: ${error.message}`));
}

async function settle(page, ms = 500) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(ms);
}

async function autoScroll(page) {
  await page.evaluate(async () => {
    const step = Math.max(320, Math.floor(window.innerHeight * 0.72));
    const max = document.documentElement.scrollHeight;
    for (let y = 0; y < max; y += step) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 110));
    }
    window.scrollTo(0, max);
    await new Promise((resolve) => setTimeout(resolve, 220));
    window.scrollTo(0, 0);
    await new Promise((resolve) => setTimeout(resolve, 250));
  });
}

async function overflow(page) {
  return page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
    overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
  }));
}

async function scrollToSection(page, id, offset = 128) {
  await page.evaluate(
    ({ id: targetId, offset: topOffset }) => {
      const element = document.getElementById(targetId);
      if (!element) return;
      const top = element.getBoundingClientRect().top + window.scrollY - topOffset;
      window.scrollTo({ top: Math.max(0, top), left: 0, behavior: 'instant' });
    },
    { id, offset },
  );
  await page.waitForTimeout(650);
}

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({ channel: 'msedge', headless: true });

try {
  // ---------- desktop ----------
  const desktop = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
  });
  const page = await desktop.newPage();
  watch(page, 'desktop');
  await page.goto(`${base}/`, { waitUntil: 'networkidle' });
  await settle(page, 900);
  checks.homeTitle = await page.title();
  checks.homeH1 = await page.locator('h1').first().innerText();
  await page.screenshot({ path: path.join(outDir, 'home-desktop.png') });

  await autoScroll(page);
  await page.screenshot({ path: path.join(outDir, 'home-desktop-full.png'), fullPage: true });

  const homeSections = page.locator('main > section');
  await homeSections.nth(1).scrollIntoViewIfNeeded();
  await page.waitForTimeout(650);
  await page.screenshot({ path: path.join(outDir, 'home-desktop-dimensions.png') });
  await homeSections.nth(5).scrollIntoViewIfNeeded();
  await page.waitForTimeout(650);
  await page.screenshot({ path: path.join(outDir, 'home-desktop-principles.png') });
  await homeSections.nth(6).scrollIntoViewIfNeeded();
  await page.waitForTimeout(650);
  await page.screenshot({ path: path.join(outDir, 'home-desktop-faq.png') });
  checks.homeDesktopOverflow = await overflow(page);

  // upload flow
  await page.getByRole('link', { name: /开始颜值分析/ }).first().click();
  await page.waitForURL(/#\/upload/);
  await page.getByTestId('service-status').getByText('演示模式', { exact: true }).first().waitFor({ timeout: 10000 });
  await page.getByTestId('photo-input').setInputFiles(fixture);
  await page.getByTestId('photo-count').waitFor({ timeout: 15000 });
  await page.getByLabel('第 1 张照片的类型').selectOption('front');
  await page.locator('#gender').selectOption('male');
  await page.locator('#age-band').selectOption('25-30');
  await page.locator('#height').fill('178');
  await page.locator('button[aria-pressed]').filter({ hasText: '骨相轮廓' }).click();
  await page.locator('button[aria-pressed]').filter({ hasText: '拍照上镜' }).click();
  await page.getByTestId('consent-checkbox').check({ force: true });
  await settle(page, 400);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(outDir, 'upload-desktop.png'), fullPage: false });
  checks.uploadPhotoCount = await page.getByTestId('photo-count').innerText();
  checks.uploadDesktopOverflow = await overflow(page);

  await page.getByTestId('submit-analysis').click();
  await page.waitForURL(/#\/analyzing/, { timeout: 15000 });
  await page.getByTestId('analyzing-title').waitFor({ timeout: 10000 });
  await page.waitForTimeout(350);
  checks.analyzingTitle = await page.getByTestId('analyzing-title').innerText();
  await page.screenshot({ path: path.join(outDir, 'analyzing-desktop.png') });
  await page.waitForURL(/#\/report\/demo/, { timeout: 25000 });
  await page.locator('[data-dimension-card]').first().waitFor({ timeout: 15000 });
  await settle(page, 2000);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
  checks.demoBannerReport = await page.getByTestId('demo-banner').first().isVisible();
  checks.reportDimensionCards = await page.locator('[data-dimension-card]').count();
  await page.screenshot({ path: path.join(outDir, 'report-desktop-top.png') });
  await autoScroll(page);
  await page.screenshot({ path: path.join(outDir, 'report-desktop-full.png'), fullPage: true });
  await scrollToSection(page, 'dimensions');
  await page.screenshot({ path: path.join(outDir, 'report-desktop-dimensions.png') });
  await scrollToSection(page, 'positioning');
  await page.screenshot({ path: path.join(outDir, 'report-desktop-positioning.png') });
  await scrollToSection(page, 'style');
  await page.screenshot({ path: path.join(outDir, 'report-desktop-style.png') });
  await scrollToSection(page, 'priorities');
  await page.screenshot({ path: path.join(outDir, 'report-desktop-priorities.png') });
  await scrollToSection(page, 'summary');
  await page.screenshot({ path: path.join(outDir, 'report-desktop-summary.png') });
  checks.reportDesktopOverflow = await overflow(page);

  // advice
  await page.locator('#priorities').getByRole('link', { name: /查看完整行动方案/ }).click();
  await page.waitForURL(/#\/report\/demo\/advice/);
  await page.locator('[data-advice-card]').first().waitFor({ timeout: 15000 });
  await settle(page, 600);
  await page.evaluate(() => window.scrollTo(0, 0));
  checks.demoBannerAdvice = await page.getByTestId('demo-banner').first().isVisible();
  checks.adviceCards = await page.locator('[data-advice-card]').count();
  await page.screenshot({ path: path.join(outDir, 'advice-desktop-top.png') });
  await autoScroll(page);
  await page.screenshot({ path: path.join(outDir, 'advice-desktop-full.png'), fullPage: true });
  await page.locator('#advice-list').scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(outDir, 'advice-desktop-cards.png') });
  await page.getByRole('group', { name: '按优先级筛选' }).getByRole('button', { name: '高', exact: true }).click();
  await page.waitForTimeout(250);
  checks.adviceHighCount = await page.locator('[data-advice-card]').count();
  checks.adviceCountText = await page.getByTestId('advice-count').innerText();
  checks.adviceDesktopOverflow = await overflow(page);

  // ---------- mobile ----------
  const mobileContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  });
  const mobile = await mobileContext.newPage();
  watch(mobile, 'mobile');
  await mobile.goto(`${base}/`, { waitUntil: 'networkidle' });
  await settle(mobile, 800);
  await mobile.screenshot({ path: path.join(outDir, 'home-mobile.png') });
  await autoScroll(mobile);
  await mobile.screenshot({ path: path.join(outDir, 'home-mobile-full.png'), fullPage: true });
  checks.homeMobileOverflow = await overflow(mobile);

  await mobile.goto(`${base}/#/upload`, { waitUntil: 'networkidle' });
  await mobile.getByTestId('service-status').getByText('演示模式', { exact: true }).first().waitFor({ timeout: 10000 });
  await mobile.getByTestId('photo-input').setInputFiles(fixture);
  await mobile.getByTestId('photo-count').waitFor({ timeout: 15000 });
  await settle(mobile, 400);
  await mobile.screenshot({ path: path.join(outDir, 'upload-mobile-top.png') });
  await mobile.getByTestId('consent-checkbox').scrollIntoViewIfNeeded();
  await mobile.waitForTimeout(300);
  await mobile.screenshot({ path: path.join(outDir, 'upload-mobile-form.png') });
  checks.uploadMobileOverflow = await overflow(mobile);

  await mobile.goto(`${base}/#/report/demo`, { waitUntil: 'networkidle' });
  await mobile.locator('[data-dimension-card]').first().waitFor({ timeout: 15000 });
  await settle(mobile, 2000);
  await mobile.evaluate(() => window.scrollTo(0, 0));
  await mobile.screenshot({ path: path.join(outDir, 'report-mobile-top.png') });
  await autoScroll(mobile);
  await mobile.screenshot({ path: path.join(outDir, 'report-mobile-full.png'), fullPage: true });
  await scrollToSection(mobile, 'dimensions', 136);
  await mobile.screenshot({ path: path.join(outDir, 'report-mobile-dimensions.png') });
  await scrollToSection(mobile, 'positioning', 136);
  await mobile.screenshot({ path: path.join(outDir, 'report-mobile-positioning.png') });
  await scrollToSection(mobile, 'style', 136);
  await mobile.screenshot({ path: path.join(outDir, 'report-mobile-style.png') });
  checks.reportMobileOverflow = await overflow(mobile);

  await mobile.goto(`${base}/#/report/demo/advice`, { waitUntil: 'networkidle' });
  await mobile.locator('[data-advice-card]').first().waitFor({ timeout: 15000 });
  await settle(mobile, 500);
  await mobile.evaluate(() => window.scrollTo(0, 0));
  await mobile.screenshot({ path: path.join(outDir, 'advice-mobile-top.png') });
  await autoScroll(mobile);
  await mobile.screenshot({ path: path.join(outDir, 'advice-mobile-full.png'), fullPage: true });
  await mobile.locator('[data-advice-card]').first().scrollIntoViewIfNeeded();
  await mobile.waitForTimeout(500);
  await mobile.screenshot({ path: path.join(outDir, 'advice-mobile-card.png') });
  checks.adviceMobileOverflow = await overflow(mobile);

  checks.consoleErrors = errors;
  await writeFile(path.join(outDir, 'qa-summary.json'), JSON.stringify(checks, null, 2), 'utf8');
  console.log(JSON.stringify(checks, null, 2));
} finally {
  await browser.close();
}
