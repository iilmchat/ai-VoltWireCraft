// © 2026 RuChating (iilmchat) · VoltWireCraft v0.9.1
/** UI-04/P1-06: logout очищает cloud projects/invites, сохраняет local key. */
import { expect, test } from '@playwright/test';

test('logout clears cloud data and keeps local repository', async ({ page }) => {
    await page.addInitScript(() => {
        window.localStorage.setItem('voltwirecraft.auth.demo', JSON.stringify({
            user: { id: 'u1', name: 'Owner', email: 'owner@example.com', role: 'owner' },
            projects: [{ id: 'p1', name: 'Cloud secret', role: 'owner', updatedAt: '2026-01-01T00:00:00.000Z' }],
            invites: [{ projectId: 'p1', email: 'invite@example.com', role: 'engineer' }],
        }));
        window.localStorage.setItem('voltwirecraft.projects.local.v2', '{"sentinel":true}');
    });
    await page.goto('/editor');
    await page.getByTestId('account-menu').click();
    await page.getByTestId('account-signout').click();

    const auth = await page.evaluate(() => window.localStorage.getItem('voltwirecraft.auth.demo'));
    const parsed = JSON.parse(auth ?? '{}') as { user?: unknown; projects?: unknown[]; invites?: unknown[] };
    expect(parsed.user ?? null).toBeNull();
    expect(parsed.projects ?? []).toEqual([]);
    expect(parsed.invites ?? []).toEqual([]);

    const local = await page.evaluate(() => window.localStorage.getItem('voltwirecraft.projects.local.v2'));
    expect(local).toBe('{"sentinel":true}');
});
