// © 2026 RuChating (iilmchat) · VoltWireCraft v0.9.1
/** UI-07/P1-05: keyboard/focus/touch coverage for Panel3D/SLD/BOM/tools. */
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

/** Загрузить demo, чтобы появились панели/схема/спецификация. */
async function loadDemo(page: Page): Promise<void> {
    await page.getByTestId('demo-menu').click();
    await page.getByTestId('demo-studio-230v').click();
}

test('Panel3D region is focusable and handles keyboard orbit', async ({ page }) => {
    await page.goto('/editor');
    await loadDemo(page);
    await page.getByTestId('tab-panel3d').click();
    const region = page.locator('[data-panel3d-region]');
    await expect(region).toBeVisible();
    await expect(region).toHaveAttribute('tabindex', '0');
    await region.focus();
    await page.keyboard.press('ArrowRight');
    await expect(region).toBeFocused();
});

test('SingleLine region is focusable and handles keyboard zoom', async ({ page }) => {
    await page.goto('/editor');
    await loadDemo(page);
    await page.getByTestId('tab-singleLine').click();
    const region = page.locator('[data-sld-region]');
    await expect(region).toBeVisible();
    await expect(region).toHaveAttribute('tabindex', '0');
    await region.focus();
    await page.keyboard.press('+');
    await expect(region).toBeFocused();
});

test('BOM region is keyboard focusable', async ({ page }) => {
    await page.goto('/editor');
    await loadDemo(page);
    await page.getByTestId('tab-bom').click();
    const region = page.locator('[data-bom-region]').first();
    await expect(region).toBeVisible();
    await expect(region).toHaveAttribute('tabindex', '0');
});

test('tool controls meet 44x44 touch target', async ({ page }) => {
    await page.goto('/editor');
    await page.getByTestId('tool-room').click();
    const button = page.locator('.tool-panel button').first();
    await expect(button).toBeVisible();
    const box = await button.boundingBox();
    expect(box?.width ?? 0).toBeGreaterThanOrEqual(44);
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
});

interface TouchBox {
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
}

/** Измерить видимые touch-targets. */
async function measureTouchTargets(page: Page): Promise<TouchBox[]> {
    return page.locator('[data-touch-target]').evaluateAll((elements) =>
        elements
            .filter((element) => {
                const style = getComputedStyle(element);
                const rect = element.getBoundingClientRect();
                return style.display !== 'none' && style.visibility !== 'hidden'
                    && rect.width > 0 && rect.height > 0;
            })
            .map((element) => {
                const rect = element.getBoundingClientRect();
                return { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
            }),
    );
}

/** Проверить размеры и отсутствие перекрытий. */
function assertTouchTargets(boxes: readonly TouchBox[]): void {
    expect(boxes.length).toBeGreaterThan(0);
    for (const box of boxes) {
        expect(box.width).toBeGreaterThanOrEqual(44);
        expect(box.height).toBeGreaterThanOrEqual(44);
    }
    for (let i = 0; i < boxes.length; i += 1) {
        for (let j = i + 1; j < boxes.length; j += 1) {
            const a = boxes[i];
            const b = boxes[j];
            if (a === undefined || b === undefined) {
                continue;
            }
            const overlapX = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
            const overlapY = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
            expect(overlapX > 1 && overlapY > 1).toBe(false);
        }
    }
}

for (const [width, height] of [
    [1920, 1080], [1440, 900], [1280, 800], [1024, 768], [768, 1024], [375, 667],
] as const) {
    test(`Palette touch targets >=44x44 at ${width}`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await page.goto('/editor');
        if (!(await page.locator('#palette-panel').isVisible())) {
            await page.getByTestId('toggle-palette').click();
        }
        await expect(page.locator('#palette-panel')).toBeVisible();
        assertTouchTargets(await measureTouchTargets(page));
    });
}

test('SingleLine disabled export controls keep >=44x44', async ({ page }) => {
    await page.goto('/editor');
    await page.getByTestId('tab-singleLine').click();
    assertTouchTargets(await measureTouchTargets(page));
});

test('Panel3D touch targets >=44x44 at 375', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/editor');
    await loadDemo(page);
    await page.getByTestId('tab-panel3d').click();
    await expect(page.locator('[data-panel3d-region]')).toBeVisible();
    assertTouchTargets(await measureTouchTargets(page));
});

test('SingleLine touch targets >=44x44 at 375', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/editor');
    await loadDemo(page);
    await page.getByTestId('tab-singleLine').click();
    await expect(page.locator('[data-sld-region]')).toBeVisible();
    assertTouchTargets(await measureTouchTargets(page));
});
