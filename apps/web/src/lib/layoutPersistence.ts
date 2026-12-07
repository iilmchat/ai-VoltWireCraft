// © 2026 RuChating (iilmchat) · VoltWireCraft v0.9.1
/**
 * Минимальная persistence видимости панелей Wave 1 (UI-01).
 *
 * Ключ `voltwirecraft.layout.panels.v1` хранит только `paletteOpen` и
 * `inspectorOpen`. UI-09 (Wave 2) расширит ключ до `layout.v2` с
 * `activeView`/`drawer`/`viewport`; этот модуль намеренно не читает v2.
 */

/** Класс ширины viewport. */
export type BreakpointClass = 'desktop' | 'laptop' | 'tablet' | 'mobile';

/** Видимость боковых панелей. */
export interface PanelLayout {
    /** Левая палитра инструментов. */
    readonly paletteOpen: boolean;
    /** Правая панель свойств. */
    readonly inspectorOpen: boolean;
}

/** Полный ключ localStorage для панелей Wave 1. */
export const PANEL_LAYOUT_KEY = 'voltwirecraft.layout.panels.v1';

/** Версия схемы payload. */
export const PANEL_LAYOUT_SCHEMA_VERSION = 1 as const;

/** Формат сохранённого payload. */
export interface PersistedPanelLayout extends PanelLayout {
    /** Версия схемы. */
    readonly schemaVersion: typeof PANEL_LAYOUT_SCHEMA_VERSION;
}

/** Минимальный контракт хранилища (удобно подменять в тестах). */
export interface StorageLike {
    readonly getItem: (key: string) => string | null;
    readonly setItem: (key: string, value: string) => void;
}

/**
 * Определить класс ширины по CSS-пикселям.
 * @param width Ширина viewport в px.
 * @returns Класс breakpoint.
 */
export function breakpointFor(width: number): BreakpointClass {
    if (width >= 1440) {
        return 'desktop';
    }
    if (width >= 1024) {
        return 'laptop';
    }
    if (width >= 768) {
        return 'tablet';
    }
    return 'mobile';
}

/**
 * Responsive-значения панелей по умолчанию (AD-03).
 * @param width Ширина viewport в px.
 * @returns Значения по умолчанию для текущего класса.
 */
export function responsiveDefaults(width: number): PanelLayout {
    const breakpoint = breakpointFor(width);
    if (breakpoint === 'desktop') {
        return { paletteOpen: true, inspectorOpen: true };
    }
    if (breakpoint === 'laptop') {
        return { paletteOpen: true, inspectorOpen: false };
    }
    return { paletteOpen: false, inspectorOpen: false };
}

/** Проверить, что значение — объект. */
function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
}

/**
 * Прочитать сохранённую видимость панелей.
 * Отсутствие/повреждение/неизвестная версия → `null` (вызывающий берёт defaults).
 * @param storage Хранилище; по умолчанию `window.localStorage`, если доступно.
 * @returns Валидный layout или `null`.
 */
export function readPersistedPanelLayout(storage?: StorageLike | null): PanelLayout | null {
    const target = storage === undefined
        ? (typeof window === 'undefined' ? null : window.localStorage)
        : storage;
    if (target === null) {
        return null;
    }
    try {
        const raw = target.getItem(PANEL_LAYOUT_KEY);
        if (raw === null) {
            return null;
        }
        const parsed: unknown = JSON.parse(raw);
        if (!isRecord(parsed) || parsed['schemaVersion'] !== PANEL_LAYOUT_SCHEMA_VERSION) {
            return null;
        }
        const paletteOpen = parsed['paletteOpen'];
        const inspectorOpen = parsed['inspectorOpen'];
        if (typeof paletteOpen !== 'boolean' || typeof inspectorOpen !== 'boolean') {
            return null;
        }
        return { paletteOpen, inspectorOpen };
    } catch {
        return null;
    }
}

/**
 * Сохранить видимость панелей. Ошибки квоты/приватного режима не пробрасываются.
 * @param layout Текущая видимость.
 * @param storage Хранилище; по умолчанию `window.localStorage`.
 */
export function writePersistedPanelLayout(layout: PanelLayout, storage?: StorageLike | null): void {
    const target = storage === undefined
        ? (typeof window === 'undefined' ? null : window.localStorage)
        : storage;
    if (target === null) {
        return;
    }
    try {
        const payload: PersistedPanelLayout = {
            schemaVersion: PANEL_LAYOUT_SCHEMA_VERSION,
            paletteOpen: layout.paletteOpen,
            inspectorOpen: layout.inspectorOpen,
        };
        target.setItem(PANEL_LAYOUT_KEY, JSON.stringify(payload));
    } catch {
        // Приватный режим / квота: состояние остаётся в памяти.
    }
}

/**
 * Вычислить стартовую видимость панелей.
 *
 * Persisted-значения применяются только на desktop/laptop (≥1024):
 * на tablet/mobile responsive defaults побеждают, чтобы overlay не
 * открывался автоматически.
 *
 * @param width Ширина viewport.
 * @param persisted Сохранённый layout или `null`.
 * @returns Итоговая видимость.
 */
export function resolveInitialPanelLayout(width: number, persisted: PanelLayout | null): PanelLayout {
    const defaults = responsiveDefaults(width);
    if (persisted === null) {
        return defaults;
    }
    const breakpoint = breakpointFor(width);
    if (breakpoint === 'tablet' || breakpoint === 'mobile') {
        return defaults;
    }
    return persisted;
}
