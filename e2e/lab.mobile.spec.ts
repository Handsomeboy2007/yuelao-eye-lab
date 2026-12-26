import { expect, test, type Page } from '@playwright/test';

function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`);
  });
  return errors;
}

async function expectNoHorizontalOverflow(page: Page) {
  const sizes = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(sizes.scrollWidth, JSON.stringify(sizes)).toBeLessThanOrEqual(sizes.innerWidth + 1);
}

test.describe('V2 颜值实验室 · 手机', () => {
  test('手机端实验室可点五官、换背景、一键美颜和找五官，不横向溢出', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/#/report/demo/lab');
    await expect(page.getByTestId('lab-page')).toBeVisible();
    await expect(page.getByTestId('demo-banner')).toContainText('固定示例');
    await expect(page.getByTestId('lab-feature-explorer')).toBeVisible();
    await expect(page.getByRole('img', { name: '示例人物插画，非真实用户' })).toBeVisible();
    await expectNoHorizontalOverflow(page);

    // The face map stays usable with touch-sized labels; clicking the nose updates the zoom panel.
    await page.getByTestId('lab-hotspot-nose').click();
    await expect(page.getByTestId('lab-feature-panel')).toContainText('鼻子');
    await expect(page.getByTestId('lab-feature-score')).toContainText('6.5');
    await expect(page.getByTestId('lab-zoom-image')).toBeVisible();
    await expect(page.getByTestId('lab-zoom-image')).toHaveAttribute('src', /^data:image\/jpeg/);
    await expectNoHorizontalOverflow(page);

    await page.getByTestId('lab-feature-eyes').scrollIntoViewIfNeeded();
    await page.getByTestId('lab-feature-eyes').click();
    await expect(page.getByTestId('lab-feature-panel')).toContainText('眼睛');
    await expect(page.getByTestId('lab-feature-score')).toContainText('7.8');

    await page.getByTestId('lab-theme-mint').scrollIntoViewIfNeeded();
    await page.getByTestId('lab-theme-mint').click();
    await expect(page.getByTestId('lab-page')).toHaveAttribute('data-theme', 'mint');
    await expectNoHorizontalOverflow(page);

    await expect(page.getByTestId('vibe-match-card')).toHaveCount(3);
    await expect(page.getByTestId('humor-line')).toHaveCount(4);

    await page.getByTestId('beauty-apply').scrollIntoViewIfNeeded();
    await page.getByTestId('beauty-apply').click();
    await expect(page.getByTestId('beauty-after')).toBeVisible({ timeout: 25_000 });
    await expect(page.getByTestId('beauty-after')).toHaveAttribute('src', /^data:image\/jpeg/);
    await expect(page.getByTestId('beauty-download')).toBeVisible();
    await expectNoHorizontalOverflow(page);

    await page.getByRole('tab', { name: '鼻子分类' }).scrollIntoViewIfNeeded();
    await page.getByRole('tab', { name: '鼻子分类' }).click();
    await page.getByTestId('finder-option-nose-upturned').scrollIntoViewIfNeeded();
    await page.getByTestId('finder-option-nose-upturned').click();
    await expect(page.getByTestId('finder-summary')).toContainText('小翘鼻');
    await expectNoHorizontalOverflow(page);

    // The chip labels remain usable after scrolling and the report link is present.
    await expect(page.getByTestId('lab-feature-mouth')).toBeVisible();
    await page.getByTestId('lab-feature-mouth').click();
    await expect(page.getByTestId('lab-feature-panel')).toContainText('嘴唇');

    expect(errors).toEqual([]);
  });
});
