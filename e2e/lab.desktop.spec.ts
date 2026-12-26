import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { createDemoReport } from '../src/shared/demo-report';

const fixture = path.resolve(process.cwd(), 'e2e', 'fixtures', 'portrait-placeholder.jpg');

function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`);
  });
  return errors;
}

async function horizontalOverflow(page: Page): Promise<boolean> {
  return page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
}

test.describe('V2 颜值实验室', () => {
  test('从示例报告进入实验室，点五官放大、换背景、看氛围联想/幽默、一键美颜并找五官', async ({ page }) => {
    const errors = watchErrors(page);

    await page.goto('/#/report/demo');
    await expect(page.getByTestId('open-lab')).toBeVisible();
    await expect(page.getByTestId('open-lab')).toContainText('进入颜值实验室');
    await page.getByTestId('open-lab').click();
    await expect(page).toHaveURL(/#\/report\/demo\/lab/);
    await expect(page.getByTestId('lab-page')).toBeVisible();
    await expect(page.getByTestId('demo-banner')).toContainText('固定示例');
    await expect(page.getByTestId('demo-banner')).toContainText('不对应你的上传照片');
    await expect(page.getByTestId('lab-feature-explorer')).toBeVisible();

    // Six clickable regions on the sample portrait, with a zoomed crop and annotation when clicking the nose.
    await expect(page.locator('[data-testid^="lab-hotspot-"]')).toHaveCount(6);
    await page.getByTestId('lab-feature-panel').waitFor();
    await expect(page.getByTestId('lab-feature-panel')).toContainText('眼睛');
    await page.getByTestId('lab-hotspot-nose').click();
    await expect(page.getByTestId('lab-feature-panel')).toContainText('鼻子');
    await expect(page.getByTestId('lab-feature-score')).toContainText('6.5');
    await expect(page.getByTestId('lab-feature-panel')).toContainText('鼻梁线条顺直');
    await expect(page.getByTestId('lab-zoom-image')).toBeVisible();
    await expect(page.getByTestId('lab-zoom-image')).toHaveAttribute('src', /^data:image\/jpeg/);
    await page.getByTestId('lab-feature-mouth').click();
    await expect(page.getByTestId('lab-feature-panel')).toContainText('嘴唇');
    await expect(page.getByTestId('lab-feature-score')).toContainText('7');
    await expect(page.getByTestId('lab-zoom-image')).toBeVisible();

    // Four bright background themes switch the page state.
    await expect(page.getByTestId('lab-theme-switcher').getByRole('button')).toHaveCount(4);
    await page.getByTestId('lab-theme-mint').click();
    await expect(page.getByTestId('lab-page')).toHaveAttribute('data-theme', 'mint');
    await expect(page.getByTestId('lab-theme-mint')).toHaveAttribute('aria-pressed', 'true');
    await page.getByTestId('lab-theme-peach').click();
    await expect(page.getByTestId('lab-page')).toHaveAttribute('data-theme', 'peach');

    // Vibe matches: exactly three, with a celebrity and an anime reference, and honest boundaries.
    await expect(page.getByTestId('vibe-match-card')).toHaveCount(3);
    await expect(page.locator('[data-testid="vibe-match-card"][data-kind="celebrity"]')).toHaveCount(2);
    await expect(page.locator('[data-testid="vibe-match-card"][data-kind="anime"]')).toHaveCount(1);
    await expect(page.getByTestId('vibe-section')).toContainText('白敬亭');
    await expect(page.getByTestId('vibe-section')).toContainText('夏目贵志');
    await expect(page.getByTestId('vibe-section')).toContainText('不是人脸识别');
    await expect(page.getByTestId('vibe-section')).toContainText('仅供娱乐');

    // Humor copy is present, playful, and explicitly limited to photos/styling.
    await expect(page.getByTestId('humor-card')).toContainText('我爱说真话');
    await expect(page.getByTestId('humor-line')).toHaveCount(4);
    await expect(page.getByTestId('humor-card')).toContainText('只拿照片和造型开涮');
    await expect(page.getByTestId('humor-card')).not.toContainText('你长得很丑');

    // Feature finder: category tabs, self-identification cards and summary.
    await page.getByRole('tab', { name: '鼻子分类' }).click();
    await page.getByTestId('finder-option-nose-rounded').click();
    await expect(page.getByTestId('finder-option-nose-rounded')).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('tab', { name: '眼睛分类' }).click();
    await page.getByTestId('finder-option-eyes-almond').click();
    await expect(page.getByTestId('finder-summary')).toContainText('圆润鼻头');
    await expect(page.getByTestId('finder-summary')).toContainText('杏眼');

    // One-tap glow runs locally and yields a downloadable JPEG plus an honest boundary.
    await expect(page.getByTestId('beauty-boost')).toContainText('不改五官形状');
    await expect(page.getByTestId('beauty-after')).toHaveCount(0);
    await page.getByTestId('beauty-apply').click();
    await expect(page.getByTestId('beauty-after')).toBeVisible({ timeout: 20_000 });
    await expect(page.getByTestId('beauty-after')).toHaveAttribute('src', /^data:image\/jpeg/);
    await expect(page.getByTestId('beauty-download')).toHaveAttribute('download', /yuelao-eye-sample.*\.jpg/);
    await page.getByTestId('beauty-preset-cool').click();
    await expect(page.getByTestId('beauty-after')).toHaveCount(0);
    await page.getByTestId('beauty-apply').click();
    await expect(page.getByTestId('beauty-after')).toBeVisible({ timeout: 20_000 });

    expect(await horizontalOverflow(page)).toBe(false);
    expect(errors).toEqual([]);
  });

  test('真实模式上传后，实验室显示用户自己的照片；刷新释放预览，氛围联想与文字仍可看', async ({ page }) => {
    const errors = watchErrors(page);
    const demo = createDemoReport({ createdAt: '2026-12-26T00:00:00.000Z' });
    const aiReport = {
      ...demo,
      schemaVersion: 2 as const,
      id: 'e2e-real-lab',
      mode: 'ai' as const,
      model: 'mock-vision',
      photosAnalyzed: 1,
    };

    await page.route('**/api/health', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true, mode: 'ai', model: 'mock-vision' }),
      }),
    );
    await page.route('**/api/analyze', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true, report: aiReport }),
      }),
    );

    await page.goto('/#/upload');
    await expect(page.getByTestId('service-status')).toContainText('真实 AI 分析已连接');
    await page.getByTestId('photo-input').setInputFiles(fixture);
    await expect(page.getByTestId('photo-count')).toHaveText('已添加 1 / 4');
    await page.getByTestId('consent-checkbox').check({ force: true });
    await page.getByTestId('submit-analysis').click();
    await page.waitForURL(/#\/report\/e2e-real-lab/, { timeout: 25_000 });
    await expect(page.getByTestId('demo-banner')).toHaveCount(0);
    await expect(page.getByTestId('open-lab')).toBeVisible();

    await page.getByTestId('open-lab').click();
    await expect(page).toHaveURL(/#\/report\/e2e-real-lab\/lab/);
    await expect(page.getByTestId('lab-photo-unavailable')).toHaveCount(0);
    await expect(page.getByRole('img', { name: '你上传的第 1 张照片' })).toBeVisible();
    await expect(page.locator('[data-testid^="lab-hotspot-"]')).toHaveCount(6);
    await page.getByTestId('lab-hotspot-nose').click();
    await expect(page.getByTestId('lab-zoom-image')).toBeVisible();
    await expect(page.getByTestId('lab-zoom-image')).toHaveAttribute('src', /^data:image\/jpeg/);
    await expect(page.getByTestId('beauty-after')).toHaveCount(0);
    await page.getByTestId('beauty-apply').click();
    await expect(page.getByTestId('beauty-after')).toBeVisible({ timeout: 20_000 });

    // The report (text only) survives reload; the user photo and crop previews do not.
    await page.reload();
    await expect(page.getByTestId('lab-photo-unavailable')).toBeVisible();
    await expect(page.getByTestId('beauty-unavailable')).toBeVisible();
    await expect(page.getByTestId('lab-feature-explorer')).toHaveCount(0);
    await expect(page.getByTestId('vibe-match-card')).toHaveCount(3);
    await expect(page.getByTestId('humor-card')).toBeVisible();
    await expect(page.getByTestId('feature-finder')).toBeVisible();
    const stored = await page.evaluate(() => window.sessionStorage.getItem('yuelao-eye.report.v2'));
    expect(stored).not.toBeNull();
    expect(stored).not.toContain('data:image');
    expect(stored).not.toContain('blob:');

    // The clear-data control releases the text report and returns home.
    await page.getByTestId('lab-clear-data').click();
    await expect(page.getByTestId('lab-clear-data')).toContainText('再次点击确认清除');
    await page.getByTestId('lab-clear-data').click();
    await expect(page).toHaveURL(/#\/$/);
    expect(await page.evaluate(() => window.sessionStorage.getItem('yuelao-eye.report.v2'))).toBeNull();
    expect(errors).toEqual([]);
  });
});
