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

async function horizontalOverflow(page: Page): Promise<boolean> {
  return page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
}

test.describe('desktop demo flow', () => {
  test('homepage → upload → transparent demo → eight-dimension report → seven-category plan', async ({ page }) => {
    const errors = watchErrors(page);

    await page.goto('/');
    await expect(page).toHaveTitle(/月老鳌烨颜值研究所/);
    await expect(page.getByRole('heading', { name: /把颜值/ })).toBeVisible();
    await expect(page.getByText('独立审美评价体系').first()).toBeVisible();
    expect(await horizontalOverflow(page)).toBe(false);

    await page.getByRole('link', { name: /开始颜值分析/ }).first().click();
    await expect(page).toHaveURL(/#\/upload/);
    await expect(
      page.getByTestId('service-status').getByText('演示模式', { exact: true }).first(),
    ).toBeVisible({ timeout: 10_000 });
    await expect(page.getByTestId('service-status')).toContainText('服务端尚未配置 AI 密钥');

    // Without photos, validation explains what is missing rather than failing silently.
    await page.getByTestId('consent-checkbox').check({ force: true });
    await page.getByTestId('submit-analysis').click();
    await expect(page.getByTestId('form-error')).toContainText('至少 1 张照片');

    // Upload, preview, mark the angle, enlarge, delete, then add again.
    await page.getByTestId('photo-input').setInputFiles(fixture);
    await expect(page.getByTestId('photo-count')).toHaveText('已添加 1 / 4');
    await expect(page.getByRole('img', { name: /已上传的第 1 张照片/ })).toBeVisible();
    await expect(page.locator('#height')).toHaveValue('');
    await page.getByLabel('第 1 张照片的类型').selectOption('front');
    await expect(page.getByLabel('第 1 张照片的类型')).toHaveValue('front');

    await page.getByRole('button', { name: /放大预览第 1 张照片/ }).click();
    await expect(page.getByRole('dialog', { name: '照片放大预览' })).toBeVisible();
    await page.getByRole('button', { name: '关闭照片预览' }).click();
    await expect(page.getByRole('dialog', { name: '照片放大预览' })).toHaveCount(0);

    await page.getByRole('button', { name: /删除第 1 张照片/ }).click();
    await expect(page.getByTestId('photo-count')).toHaveCount(0);
    await page.getByTestId('photo-input').setInputFiles(fixture);
    await expect(page.getByTestId('photo-count')).toHaveText('已添加 1 / 4');
    await expect(page.getByTestId('consent-checkbox')).toBeChecked();
    expect(await horizontalOverflow(page)).toBe(false);

    // Optional fields were intentionally left empty; submission still works.
    await page.getByTestId('submit-analysis').click();
    await expect(page).toHaveURL(/#\/analyzing/);
    await expect(page.getByTestId('analyzing-title')).toContainText('虚构示例报告');
    await expect(page.getByText('未进行图像分析').first()).toBeVisible();
    await expect(page.getByText(/不会上传到任何模型|未连接真实 AI/).first()).toBeVisible();

    await page.waitForURL(/#\/report\/demo/, { timeout: 25_000 });
    await expect(page.getByTestId('demo-banner')).toBeVisible();
    await expect(page.getByTestId('demo-banner')).toContainText('并非对上传照片的真实分析');
    await page.locator('[data-dimension-card]').first().waitFor();
    await expect(page.locator('[data-dimension-card]')).toHaveCount(8);
    await expect(page.getByRole('img', { name: '综合颜值评分 68.5 / 100' })).toBeVisible();
    await expect(page.getByText('原生颜值评价').first()).toBeVisible();
    await expect(page.getByText('当前照片呈现效果').first()).toBeVisible();
    await expect(page.getByText('外貌提升潜力').first()).toBeVisible();
    await expect(page.getByText('评分可信度').first()).toBeVisible();

    // Every required report block exists in the DOM (A–J).
    for (const heading of [
      '八项评分',
      '外貌优势',
      '外貌短板',
      '现实颜值段位',
      '同龄人排名估计',
      '班草级竞争力',
      '校草级竞争力',
      '发型建议',
      '穿搭建议',
      '颜值提升',
      '总结性评价',
    ]) {
      await expect(page.getByRole('heading', { name: new RegExp(heading) }).first()).toBeAttached();
    }
    for (const phrase of [
      '29–43',
      '12–17',
      '不是真实统计排名',
      '不代表任何正式评价',
      '不限定性别',
      'AI 主观审美估计',
      '不写入数据库',
    ]) {
      await expect(page.locator('main')).toContainText(phrase);
    }
    expect(await horizontalOverflow(page)).toBe(false);

    // Full guidance page.
    await page.getByRole('link', { name: /查看完整行动方案/ }).first().click();
    await expect(page).toHaveURL(/#\/report\/demo\/advice/);
    await expect(page.getByTestId('demo-banner')).toBeVisible();
    const cards = page.locator('[data-advice-card]');
    await expect(cards).toHaveCount(7);
    await expect(page.getByText('为什么需要改善', { exact: true })).toHaveCount(7);
    await expect(page.getByText('具体怎么做', { exact: true })).toHaveCount(7);
    await expect(page.getByText('预期改善效果', { exact: true })).toHaveCount(7);
    const allAdviceText = (await cards.allInnerTexts()).join('\n');
    for (const category of ['发型', '眉毛', '皮肤', '穿搭', '体态', '拍照', '其他']) {
      expect(allAdviceText).toContain(category);
    }

    // Priority + cost filters and their counts.
    await page
      .getByRole('group', { name: '按优先级筛选' })
      .getByRole('button', { name: '高', exact: true })
      .click();
    await expect(page.getByTestId('advice-count')).toHaveText('显示 4 / 7 条建议');
    await expect(cards).toHaveCount(4);
    await expect(cards.first()).toHaveAttribute('data-priority', '高');

    await page
      .getByRole('group', { name: '按费用筛选' })
      .getByRole('button', { name: '低', exact: true })
      .click();
    await expect(page.getByTestId('advice-count')).toHaveText('显示 3 / 7 条建议');
    for (const card of await cards.all()) {
      await expect(card).toHaveAttribute('data-cost', '低');
      await expect(card).toHaveAttribute('data-priority', '高');
    }

    await page.getByRole('button', { name: '清除筛选' }).click();
    await expect(cards).toHaveCount(7);
    await expect(page.getByTestId('advice-count')).toHaveText('显示 7 / 7 条建议');
    expect(await horizontalOverflow(page)).toBe(false);

    // Two-step clear removes the session report and returns home.
    await page.getByTestId('advice-clear-data').click();
    await expect(page.getByTestId('advice-clear-data')).toHaveText('再次点击确认清除');
    await page.getByTestId('advice-clear-data').click();
    await expect(page).toHaveURL(/#\/$/);
    const stored = await page.evaluate(() => window.sessionStorage.getItem('yuelao-eye.report.v1'));
    expect(stored).toBeNull();

    expect(errors).toEqual([]);
  });

  test('a real-mode provider failure is shown as an error and never silently becomes demo data', async ({ page }) => {
    const errors = watchErrors(page);

    await page.route('**/api/health', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true, mode: 'ai', model: 'test-vision-model' }),
      }),
    );
    await page.route('**/api/analyze', (route) =>
      route.fulfill({
        status: 502,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: false,
          error: {
            code: 'AI_UPSTREAM_ERROR',
            message: 'AI 服务暂时不可用，请稍后再试。',
            retryable: true,
          },
        }),
      }),
    );

    await page.goto('/#/upload');
    await expect(page.getByTestId('service-status')).toContainText('真实 AI 分析已连接');
    await expect(page.getByTestId('service-status')).toContainText('test-vision-model');

    await page.getByTestId('photo-input').setInputFiles(fixture);
    await expect(page.getByTestId('photo-count')).toHaveText('已添加 1 / 4');
    await page.getByTestId('consent-checkbox').check({ force: true });
    await page.getByTestId('submit-analysis').click();

    await expect(page).toHaveURL(/#\/analyzing/);
    const errorPanel = page.getByTestId('analysis-error');
    await expect(errorPanel).toBeVisible({ timeout: 20_000 });
    await expect(errorPanel).toContainText('这次分析');
    await expect(errorPanel).toContainText('AI 服务暂时不可用，请稍后再试。');
    await expect(errorPanel).toContainText('AI_UPSTREAM_ERROR');
    await expect(page.getByTestId('retry-analysis')).toBeVisible();
    await expect(page.getByTestId('demo-banner')).toHaveCount(0);
    await page.waitForTimeout(400);
    await expect(page).toHaveURL(/#\/analyzing/);

    // Returning to edit restores the in-memory photos and does not send another AI request.
    await page.getByRole('button', { name: /返回修改照片/ }).click();
    await expect(page).toHaveURL(/#\/upload/);
    await expect(page.getByTestId('photo-count')).toHaveText('已添加 1 / 4');
    await expect(page.getByRole('img', { name: /已上传的第 1 张照片/ })).toBeVisible();
    await expect(page.getByTestId('service-status')).toContainText('真实 AI 分析已连接');

    // The deliberately mocked 502 makes Chromium log one expected resource-load error.
    expect(
      errors.filter(
        (message) => !message.includes('status of 502') && !message.includes('502 (Bad Gateway)'),
      ),
    ).toEqual([]);
  });

  test('missing real reports explain session-only storage and can open the demo report', async ({ page }) => {
    const errors = watchErrors(page);

    await page.goto('/#/report/does-not-exist');
    await expect(page.getByRole('heading', { name: /已经不在本机了/ })).toBeVisible();
    await expect(page.getByText(/真实报告只保留在当前标签页的会话存储里/)).toBeVisible();
    await page.getByRole('link', { name: '查看示例报告' }).click();
    await expect(page).toHaveURL(/#\/report\/demo/);
    await expect(page.locator('[data-dimension-card]')).toHaveCount(8);

    // FAQ accordion on the home page opens and contains the privacy explanation.
    await page.goto('/');
    const faq = page.locator('.faq-item').filter({ hasText: '照片会被保存或用于训练吗？' });
    await expect(faq).not.toHaveAttribute('open', '');
    await faq.locator('summary').click();
    await expect(faq).toHaveAttribute('open', '');
    await expect(faq).toContainText('sessionStorage');

    expect(errors).toEqual([]);
  });
});
