// © 2026 RuChating (iilmchat) · VoltWireCraft v0.9.1
import { describe, expect, it } from 'vitest';
import {
    PANEL_LAYOUT_KEY,
    breakpointFor,
    readPersistedPanelLayout,
    resolveInitialPanelLayout,
    responsiveDefaults,
    writePersistedPanelLayout,
} from './layoutPersistence.js';

/** Простое in-memory хранилище. */
function makeStorage(): { getItem: (key: string) => string | null; setItem: (key: string, value: string) => void } {
    const map = new Map<string, string>();
    return {
        getItem: (key) => map.get(key) ?? null,
        setItem: (key, value) => {
            map.set(key, value);
        },
    };
}

describe('layoutPersistence', () => {
    it('определяет breakpoint-классы', () => {
        expect(breakpointFor(1920)).toBe('desktop');
        expect(breakpointFor(1440)).toBe('desktop');
        expect(breakpointFor(1280)).toBe('laptop');
        expect(breakpointFor(1024)).toBe('laptop');
        expect(breakpointFor(768)).toBe('tablet');
        expect(breakpointFor(375)).toBe('mobile');
    });

    it('возвращает responsive defaults по AD-03', () => {
        expect(responsiveDefaults(1440)).toEqual({ paletteOpen: true, inspectorOpen: true });
        expect(responsiveDefaults(1024)).toEqual({ paletteOpen: true, inspectorOpen: false });
        expect(responsiveDefaults(768)).toEqual({ paletteOpen: false, inspectorOpen: false });
    });

    it('сохраняет и читает layout', () => {
        const storage = makeStorage();
        writePersistedPanelLayout({ paletteOpen: false, inspectorOpen: true }, storage);
        expect(readPersistedPanelLayout(storage)).toEqual({ paletteOpen: false, inspectorOpen: true });
    });

    it('игнорирует повреждённый payload и неизвестную версию', () => {
        const storage = makeStorage();
        storage.setItem(PANEL_LAYOUT_KEY, '{broken');
        expect(readPersistedPanelLayout(storage)).toBeNull();
        storage.setItem(PANEL_LAYOUT_KEY, JSON.stringify({ schemaVersion: 2, paletteOpen: true, inspectorOpen: true }));
        expect(readPersistedPanelLayout(storage)).toBeNull();
    });

    it('на mobile/tablet persisted не открывает overlay автоматически', () => {
        const persisted = { paletteOpen: true, inspectorOpen: true };
        expect(resolveInitialPanelLayout(375, persisted)).toEqual({ paletteOpen: false, inspectorOpen: false });
        expect(resolveInitialPanelLayout(768, persisted)).toEqual({ paletteOpen: false, inspectorOpen: false });
        expect(resolveInitialPanelLayout(1440, persisted)).toEqual(persisted);
    });
});
