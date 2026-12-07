// © 2026 RuChating (iilmchat) · VoltWireCraft v0.9.1
/** Адаптивный Drawer: inline на desktop, off-canvas overlay на узких экранах. */
import { useRef } from 'react';
import type { ReactNode } from 'react';
import { useFocusTrap } from './useFocusTrap.js';

/** Свойства Drawer. */
export interface DrawerProps {
    /** Открыт ли drawer. */
    readonly open: boolean;
    /** true — overlay/off-canvas; false — inline-панель. */
    readonly overlay: boolean;
    /** Сторона прикрепления. */
    readonly side: 'left' | 'right';
    /** Доступное имя. */
    readonly label: string;
    /** Закрытие. */
    readonly onClose: () => void;
    /** Классы inline-панели. */
    readonly inlineClassName: string;
    /** Классы overlay-панели. */
    readonly overlayClassName: string;
    /** Содержимое. */
    readonly children: ReactNode;
}

/**
 * Панель с focus trap/Escape. На узких экранах не расширяет viewport.
 * @param props Свойства.
 * @returns React-элемент или null.
 */
export function Drawer(props: DrawerProps) {
    const { open, overlay, side, label, onClose, inlineClassName, overlayClassName, children } = props;
    const ref = useRef<HTMLElement | null>(null);
    useFocusTrap(ref, open, onClose);

    if (!open) {
        return null;
    }

    const base = 'flex min-h-0 flex-col border-outline-variant bg-surface-container';
    if (!overlay) {
        return (
            <aside
                ref={ref}
                role="dialog"
                aria-modal={false}
                aria-label={label}
                className={`${base} shrink-0 ${side === 'right' ? 'border-l' : 'border-r'} ${inlineClassName}`}
            >
                {children}
            </aside>
        );
    }

    return (
        <div className="fixed inset-0 z-50 flex" role="presentation">
            <div
                className="absolute inset-0 bg-black/60"
                onClick={onClose}
                aria-hidden="true"
            />
            <aside
                ref={ref}
                role="dialog"
                aria-modal="true"
                aria-label={label}
                className={`${base} relative z-10 h-full w-full ${overlayClassName} ${
                    side === 'right' ? 'ml-auto border-l' : 'mr-auto border-r'
                }`}
            >
                {children}
            </aside>
        </div>
    );
}
