// © 2026 RuChating (iilmchat) · VoltWireCraft v0.9.1
/** P1-05: backdrop не перекрывает Palette на 768/375. */
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

async function openPalette(page: Page): Promise<void> {
    if (!(await page.locator('#palette-panel').isVisible())) {
        await page.getByTestId('toggle-palette').click();
    }
    await expect(page.locator('#palette-panel')).toBeVisible();
}

for (const [width, height] of [[768, 1024], [375, 667]] as const) {
    test(`Palette is above backdrop at ${width}`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await page.goto('/editor');
        await openPalette(page);

        const button = page.getByTestId('tool-select');
        const box = await button.boundingBox();
        expect(box).not.toBeNull();
        if (box === null) {
            return;
        }
        const hit = await page.evaluate(({ x, y }) => {
            const element = document.elementFromPoint(x, y);
            return element === null
                ? null
                : {
                    tag: element.tagName,
                    insidePalette: element.closest('#palette-panel') !== null,
                    isBackdrop: element.getAttribute('aria-hidden') === 'true',
                };
        }, { x: box.x + box.width / 2, y: box.y + box.height / 2 });
        expect(hit?.insidePalette).toBe(true);
        expect(hit?.isBackdrop).toBe(false);
    });

    test(`Palette tool click works at ${width}`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await page.goto('/editor');
        await openPalette(page);
        await page.getByTestId('tool-room').click();
        await expect(page.locator('.tool-panel')).toBeVisible();
    });

    test(`click outside Palette closes it at ${width}`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await page.goto('/editor');
        await openPalette(page);
        await page.mouse.click(width - 10, height - 10);
        await expect(page.locator('#palette-panel')).toBeHidden();
    });
}
