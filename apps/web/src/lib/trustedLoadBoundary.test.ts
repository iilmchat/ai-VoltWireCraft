// © 2026 RuChating (iilmchat) · VoltWireCraft v0.9.1
/** P1-01: публичная поверхность editorStore не содержит trusted API/graph. */
import { describe, expect, it } from 'vitest';
import { assertPublicSelectorPrimitive } from '../hooks/useEditorSnapshot.js';
import * as editorStore from '../store/editorStore.js';
import { useEditorStore } from '../store/editorStore.js';

describe('editorStore public surface', () => {
    it('не экспортирует trusted token/applyTrustedProject', () => {
        expect('TRUSTED_LOAD_TOKEN' in editorStore).toBe(false);
        expect('applyTrustedProject' in editorStore).toBe(false);
    });

    it('публичное состояние не содержит graph/past/future', () => {
        const state = useEditorStore.getState();
        expect('graph' in state).toBe(false);
        expect('past' in state).toBe(false);
        expect('future' in state).toBe(false);
    });

    it('публичный setState запрещён, включая replace mode', () => {
        expect(() => useEditorStore.setState({}, true)).toThrow();
    });

    it('публичный selector допускает только primitive', () => {
        expect(() => assertPublicSelectorPrimitive({ graph: {} })).toThrow();
        expect(() => assertPublicSelectorPrimitive([])).toThrow();
        expect(() => assertPublicSelectorPrimitive(() => 1)).toThrow();
        expect(() => assertPublicSelectorPrimitive('ok')).not.toThrow();
        expect(() => assertPublicSelectorPrimitive(1)).not.toThrow();
        expect(() => assertPublicSelectorPrimitive(null)).not.toThrow();
    });
});
