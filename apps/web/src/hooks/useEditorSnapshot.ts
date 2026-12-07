// © 2026 RuChating (iilmchat) · VoltWireCraft v0.9.1
/** Публичные хуки снимка/allowlist состояния редактора (N-07). */
import { useSyncExternalStore } from 'react';
import type { EditorSnapshot, PublicEditorState } from '../store/editorStore.js';
import {
    getEditorSnapshot,
    subscribeEditorStore,
    useEditorStore,
} from '../store/editorStore.js';

/**
 * Подписаться на deep-frozen snapshot с контролируемой идентичностью.
 * @returns Замороженный snapshot.
 */
export function useEditorSnapshot(): EditorSnapshot {
    return useSyncExternalStore(
        subscribeEditorStore,
        getEditorSnapshot,
        getEditorSnapshot,
    );
}

/**
 * Проверить, что публичный selector вернул primitive.
 * @param value Результат selector.
 */
export function assertPublicSelectorPrimitive(value: unknown): void {
    const type = typeof value;
    const primitive = value === null
        || type === 'string' || type === 'number' || type === 'boolean' || type === 'undefined';
    if (!primitive) {
        throw new Error('usePublicEditorStore selector must return a primitive');
    }
}

/**
 * Selector только по PublicEditorState (без graph/history).
 * Результат обязан быть primitive — object/array/function отклоняются.
 * @param selector Функция выбора.
 * @returns Результат селектора.
 */
export function usePublicEditorStore<T>(selector: (state: PublicEditorState) => T): T {
    return useEditorStore((state) => {
        const result = selector(state);
        assertPublicSelectorPrimitive(result);
        return result;
    });
}
