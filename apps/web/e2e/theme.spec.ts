// © 2026 RuChating (iilmchat) · VoltWireCraft v0.9.1
/** UI-06: переключение темы и отсутствие тёмного shell в light theme. */
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

/** Средняя яркость rgb-строки (0..1). */
async function shellLuminance(page: Page): Promise<number> {
    return page.evaluate(() => {
        const shell = document.querySelector('.app-shell');
        if (shell === null) {
            return -1;
        }
        const value = getComputedStyle(shell).backgroundColor;
        const parts = value.match(/\d+(?:\.\d+)?/g)?.map(Number) ?? [];
        const [r = 0, g = 0, b = 0] = parts;
        return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    });
}

test('theme toggle updates data-theme', async ({ page }) => {
    await page.goto('/editor');
    const before = await page.locator('html').getAttribute('data-theme');
    await page.getByTestId('theme-toggle').click();
    await expect.poll(async () => page.locator('html').getAttribute('data-theme')).not.toBe(before);
});

test('light theme shell is light (not dark slate)', async ({ page }) => {
    await page.addInitScript(() => window.localStorage.setItem('voltwirecraft.theme', 'light'));
    await page.goto('/editor');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    expect(await shellLuminance(page)).toBeGreaterThan(0.7);
});

test('dark theme shell is dark', async ({ page }) => {
    await page.addInitScript(() => window.localStorage.setItem('voltwirecraft.theme', 'dark'));
    await page.goto('/editor');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    expect(await shellLuminance(page)).toBeLessThan(0.3);
});
