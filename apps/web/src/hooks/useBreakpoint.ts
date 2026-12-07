// © 2026 RuChating (iilmchat) · VoltWireCraft v0.9.1
/** Хук текущего breakpoint для адаптивной оболочки (UI-01/AD-03). */
import { useEffect, useState } from 'react';
import type { BreakpointClass } from '../lib/layoutPersistence.js';
import { breakpointFor } from '../lib/layoutPersistence.js';

/** Текущее состояние viewport. */
export interface BreakpointState {
    /** Ширина viewport в CSS-пикселях. */
    readonly width: number;
    /** Класс breakpoint. */
    readonly breakpoint: BreakpointClass;
    /** true для <1024: панели работают как overlay/off-canvas. */
    readonly isCompact: boolean;
}

/** Ширина по умолчанию вне браузера (desktop, без overlay). */
const DEFAULT_WIDTH = 1440;

/**
 * Прочитать ширину окна безопасно для SSR/тестов.
 * @returns Ширина в px.
 */
function readWidth(): number {
    if (typeof window === 'undefined') {
        return DEFAULT_WIDTH;
    }
    return window.innerWidth;
}

/**
 * Подписаться на изменение ширины viewport.
 * @returns Текущий breakpoint.
 */
export function useBreakpoint(): BreakpointState {
    const [width, setWidth] = useState<number>(readWidth);

    useEffect(() => {
        if (typeof window === 'undefined') {
            return;
        }
        const onResize = (): void => {
            setWidth((previous) => {
                const next = window.innerWidth;
                return Math.abs(next - previous) >= 1 ? next : previous;
            });
        };
        onResize();
        window.addEventListener('resize', onResize);
        return () => window.removeEventListener('resize', onResize);
    }, []);

    const breakpoint = breakpointFor(width);
    return {
        width,
        breakpoint,
        isCompact: breakpoint === 'tablet' || breakpoint === 'mobile',
    };
}
