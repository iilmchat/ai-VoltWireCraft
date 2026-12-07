// © 2026 RuChating (iilmchat) · VoltWireCraft v0.9.1
/** Focus trap + Escape для overlay-панелей (UI-02/UI-04). */
import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';

/** Селектор фокусируемых элементов. */
const FOCUSABLE = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
].join(',');

/**
 * Удержать фокус внутри контейнера и закрыть по Escape.
 * @param ref Контейнер overlay.
 * @param active Включён ли trap.
 * @param onClose Закрытие по Escape.
 */
export function useFocusTrap(
    ref: RefObject<HTMLElement | null>,
    active: boolean,
    onClose: () => void,
): void {
    // Стабильный callback: ререндер панели не перезапускает trap и не крадёт фокус.
    const onCloseRef = useRef(onClose);
    useEffect(() => {
        onCloseRef.current = onClose;
    }, [onClose]);

    useEffect(() => {
        if (!active) {
            return;
        }
        const container = ref.current;
        if (container === null) {
            return;
        }
        const previouslyFocused = document.activeElement instanceof HTMLElement
            ? document.activeElement
            : null;
        const focusables = (): HTMLElement[] =>
            Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE))
                .filter((element) => element.offsetParent !== null || element === document.activeElement);
        const first = focusables()[0];
        first?.focus();

        const onKeyDown = (event: KeyboardEvent): void => {
            if (event.key === 'Escape') {
                event.preventDefault();
                onCloseRef.current();
                return;
            }
            if (event.key !== 'Tab') {
                return;
            }
            const items = focusables();
            if (items.length === 0) {
                event.preventDefault();
                return;
            }
            const current = document.activeElement;
            const firstItem = items[0];
            const lastItem = items[items.length - 1];
            if (firstItem === undefined || lastItem === undefined) {
                return;
            }
            if (event.shiftKey && current === firstItem) {
                event.preventDefault();
                lastItem.focus();
            } else if (!event.shiftKey && current === lastItem) {
                event.preventDefault();
                firstItem.focus();
            }
        };
        document.addEventListener('keydown', onKeyDown, true);
        return () => {
            document.removeEventListener('keydown', onKeyDown, true);
            previouslyFocused?.focus();
        };
    }, [ref, active]);
}
