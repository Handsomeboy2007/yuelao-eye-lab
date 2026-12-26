import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';

const fixture = path.resolve(process.cwd(), 'e2e', 'fixtures', 'portrait-placeholder.jpg');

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

test.describe('mobile responsive experience', () => {
  test('mobile menu, upload, report and advice fit a phone viewport', async ({ page }) => {
    const errors = watchErrors(page);

    await page.goto('/');
    await expect(page.getByRole('heading', { name: /把颜值/ })).toBeVisible();
    await expect(page.getByRole('button', { name: '打开导航菜单' })).toBeVisible();
    await expectNoHorizontalOverflow(page);

    // Menu opens, exposes links, closes with Escape, and navigates to upload.
    await page.getByRole('button', { name: '打开导航菜单' }).click();
    const mobileNav = page.locator('#mobile-navigation');
    await expect(mobileNav).toBeVisible();
    await expect(mobileNav.getByRole('link', { name: '评估体系' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(mobileNav).toHaveCount(0);

    await page.getByRole('button', { name: '打开导航菜单' }).click();
    await mobileNav.getByRole('link', { name: '开始分析', exact: true }).click();
    await expect(page).toHaveURL(/#\/upload/);
    await expect(mobileNav).toHaveCount(0);
    await expect(
      page.getByTestId('service-status').getByText('演示模式', { exact: true }).first(),
    ).toBeVisible({ timeout: 10_000 });
    await expectNoHorizontalOverflow(page);

    await page.getByTestId('photo-input').setInputFiles(fixture);
    await expect(page.getByTestId('photo-count')).toHaveText('已添加 1 / 4');
    await expect(page.getByTestId('photo-card-0')).toBeVisible();
    await expect(page.getByTestId('consent-checkbox')).toBeVisible({ timeout: 500 });
    await expectNoHorizontalOverflow(page);

    // In portrait mode the two-column desktop form stacks, and preview/delete controls stay present.
    await expect(page.getByRole('button', { name: /删除第 1 张照片/ })).toBeVisible();
    await page.getByTestId('consent-checkbox').check({ force: true });
    await expect(page.getByTestId('consent-checkbox')).toBeChecked();
    // In demo mode the report can also be opened directly without uploading any further photos.
    await page.goto('/#/report/demo');
    await expect(page.getByTestId('demo-banner')).toBeVisible();
    await expect(page.locator('[data-dimension-card]')).toHaveCount(8);
    await expect(page.getByRole('img', { name: '综合颜值评分 68.5 / 100' })).toBeVisible();
    await expect(page.getByRole('navigation', { name: '报告章节导航' })).toBeVisible();
    await expectNoHorizontalOverflow(page);

    await page.getByRole('button', { name: '现实定位', exact: true }).click();
    await expect(page.locator('#positioning')).toBeInViewport({ timeout: 8000 });
    await expectNoHorizontalOverflow(page);

    await page.goto('/#/report/demo/advice');
    await expect(page.getByTestId('demo-banner')).toBeVisible();
    const cards = page.locator('[data-advice-card]');
    await expect(cards).toHaveCount(7);
    await expect(page.getByTestId('advice-count')).toHaveText('显示 7 / 7 条建议');
    await expect(page.getByRole('group', { name: '按优先级筛选' })).toBeVisible();
    await expect(page.getByRole('button', { name: '打印' })).toBeVisible();
    await expectNoHorizontalOverflow(page);

    await page
      .getByRole('group', { name: '按优先级筛选' })
      .getByRole('button', { name: '高', exact: true })
      .click();
    await expect(page.getByTestId('advice-count')).toHaveText('显示 4 / 7 条建议');
    await expect(cards).toHaveCount(4);
    await cards.first().scrollIntoViewIfNeeded();
    await expect(cards.first()).toHaveAttribute('data-priority', '高');
    await expect(cards.first()).toContainText('为什么需要改善');
    await expect(cards.first()).toContainText('具体怎么做');
    await expect(cards.first()).toContainText('预期改善效果');
    await expectNoHorizontalOverflow(page);

    expect(errors).toEqual([]);
  });

  test('home sections stack without overflow on a narrow phone', async ({ page }) => {
    const errors = watchErrors(page);
    await page.setViewportSize({ width: 360, height: 780 });
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /把颜值/ })).toBeVisible();
    await expectNoHorizontalOverflow(page);
    await expect(page.getByRole('heading', { name: /八个维度/ })).toBeVisible();
    await expect(page.locator('blockquote').filter({ hasText: '审美可以很主观' })).toBeVisible();
    await expect(page.getByRole('heading', { name: /在你上传之前/ })).toBeVisible();
    await expect(page.getByRole('link', { name: /开始颜值分析/ }).first()).toBeVisible();
    await expectNoHorizontalOverflow(page);

    await page.goto('/#/methodology');
    await expect(page.getByRole('heading', { name: /我们如何/ })).toBeVisible();
    await expect(page.getByText('班草级竞争力').first()).toBeVisible();
    await expect(page.locator('table')).toBeVisible();
    await expectNoHorizontalOverflow(page);

    await page.goto('/#/privacy');
    await expect(page.getByRole('heading', { name: /照片来了/ })).toBeVisible();
    await expect(page.getByTestId('privacy-clear-data').first()).toBeVisible();
    await expectNoHorizontalOverflow(page);

    await page.goto('/#/somewhere-that-does-not-exist');
    await expect(page.getByRole('heading', { name: /没有档案/ })).toBeVisible();
    await expectNoHorizontalOverflow(page);

    expect(errors).toEqual([]);
  });
});
