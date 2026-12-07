// © 2026 RuChating (iilmchat) · VoltWireCraft v0.9.1
/** UI-01/UI-17: responsive matrix — отсутствие горизонтального переполнения. */
import { expect, test } from '@playwright/test';

const VIEWPORTS = [
    { width: 1920, height: 1080 },
    { width: 1440, height: 900 },
    { width: 1280, height: 800 },
    { width: 1024, height: 768 },
    { width: 768, height: 1024 },
    { width: 375, height: 667 },
] as const;

for (const viewport of VIEWPORTS) {
    test(`no horizontal overflow at ${viewport.width}px`, async ({ page }) => {
        await page.setViewportSize(viewport);
        await page.goto('/editor');
        await page.waitForLoadState('networkidle');
        const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow).toBeLessThanOrEqual(1);
    });
}
