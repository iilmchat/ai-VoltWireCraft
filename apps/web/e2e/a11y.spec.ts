// © 2026 RuChating (iilmchat) · VoltWireCraft v0.9.1
/** UI-17: axe-проверка редактора (критичные нарушения). */
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('editor shell has no critical axe violations', async ({ page }) => {
    await page.goto('/editor');
    await page.waitForLoadState('networkidle');
    const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa'])
        .analyze();
    const critical = results.violations.filter(
        (violation) => violation.impact === 'critical',
    );
    expect(critical).toEqual([]);
});
