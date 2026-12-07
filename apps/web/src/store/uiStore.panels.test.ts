// © 2026 RuChating (iilmchat) · VoltWireCraft v0.9.1
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PANEL_LAYOUT_KEY } from '../lib/layoutPersistence.js';
import { useUiStore } from './uiStore.js';

/** In-memory localStorage stub. */
function stubWindow(): Map<string, string> {
    const storage = new Map<string, string>();
    vi.stubGlobal('window', {
        innerWidth: 1440,
        localStorage: {
            getItem: (key: string) => storage.get(key) ?? null,
            setItem: (key: string, value: string) => {
                storage.set(key, value);
            },
        },
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
    });
    return storage;
}

describe('uiStore: panels и drawer (UI-01/UI-02)', () => {
    beforeEach(() => {
        useUiStore.setState({ paletteOpen: true, inspectorOpen: true, drawer: 'none' });
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('setPaletteOpen/setInspectorOpen сохраняют layout', () => {
        const storage = stubWindow();
        useUiStore.getState().setPaletteOpen(false);
        expect(useUiStore.getState().paletteOpen).toBe(false);
        expect(JSON.parse(storage.get(PANEL_LAYOUT_KEY) ?? '{}')).toMatchObject({
            schemaVersion: 1,
            paletteOpen: false,
            inspectorOpen: true,
        });
        useUiStore.getState().setInspectorOpen(false);
        expect(useUiStore.getState().inspectorOpen).toBe(false);
    });

    it('drawer взаимоисключающий: ai/comments/none', () => {
        useUiStore.getState().setDrawer('ai');
        expect(useUiStore.getState().drawer).toBe('ai');
        useUiStore.getState().setDrawer('comments');
        expect(useUiStore.getState().drawer).toBe('comments');
        useUiStore.getState().setDrawer('none');
        expect(useUiStore.getState().drawer).toBe('none');
    });

    it('resetSession закрывает drawer и сбрасывает сессионные поля', () => {
        useUiStore.getState().setDrawer('ai');
        useUiStore.setState({ activePanelId: 'panel-1', auditIssues: [] });
        useUiStore.getState().resetSession();
        expect(useUiStore.getState().drawer).toBe('none');
        expect(useUiStore.getState().activePanelId).toBeNull();
    });
});
