// © 2026 RuChating (iilmchat) · VoltWireCraft v0.9.1
/** UI-02/P1-03: drawers не расширяют viewport на 375 px. */
import { expect, test } from '@playwright/test';

test('comments drawer does not overflow at 375px', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/editor');
    await page.getByTestId('drawer-comments').click();
    await expect(page.getByRole('dialog')).toBeVisible();
    const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
});

test('AI drawer does not overflow at 375px', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/editor');
    await page.getByTestId('drawer-ai').click();
    await expect(page.getByRole('dialog')).toBeVisible();
    const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
});

test('drawer opens, Escape closes, other drawer opens', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/editor');
    await page.getByTestId('drawer-ai').click();
    await expect(page.getByRole('dialog')).toHaveCount(1);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await page.getByTestId('drawer-comments').click();
    await expect(page.getByRole('dialog')).toHaveCount(1);
});
