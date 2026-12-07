// © 2026 RuChating (iilmchat) · VoltWireCraft v0.9.1
/** UI-07: клавиатурная панорама/масштаб холста. */
import { expect, test } from '@playwright/test';

test('keyboard arrows pan the plan canvas', async ({ page }) => {
    await page.goto('/editor');
    const canvas = page.locator('[data-editor-container]');
    const before = Number(await canvas.getAttribute('data-viewport-x'));
    await canvas.focus();
    await page.keyboard.press('ArrowRight');
    await expect.poll(async () => Number(await canvas.getAttribute('data-viewport-x'))).not.toBe(before);
});
