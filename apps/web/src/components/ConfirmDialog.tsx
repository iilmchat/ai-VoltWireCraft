// © 2026 RuChating (iilmchat) · VoltWireCraft v0.9.1
/** Подтверждение опасного действия с focus trap (UI-04). */
import { useId, useRef } from 'react';
import { useFocusTrap } from './ui/useFocusTrap.js';

/** Свойства диалога. */
export interface ConfirmDialogProps {
    /** Открыт ли диалог. */
    readonly open: boolean;
    /** Заголовок. */
    readonly title: string;
    /** Описание последствий. */
    readonly message: string;
    /** Подпись подтверждения. */
    readonly confirmLabel: string;
    /** Подпись отмены. */
    readonly cancelLabel: string;
    /** Подтвердить. */
    readonly onConfirm: () => void;
    /** Отменить/закрыть. */
    readonly onCancel: () => void;
}

/**
 * Модальное подтверждение с возвратом фокуса.
 * @param props Свойства диалога.
 * @returns React-элемент или null.
 */
export function ConfirmDialog(props: ConfirmDialogProps) {
    const { open, title, message, confirmLabel, cancelLabel, onConfirm, onCancel } = props;
    const titleId = useId();
    const messageId = useId();
    const ref = useRef<HTMLDivElement | null>(null);
    useFocusTrap(ref, open, onCancel);

    if (!open) {
        return null;
    }

    return (
        <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/80 p-4"
            onClick={onCancel}
            role="presentation"
        >
            <div
                ref={ref}
                role="alertdialog"
                aria-modal="true"
                aria-labelledby={titleId}
                aria-describedby={messageId}
                className="w-full max-w-sm rounded-lg border border-slate-600 bg-slate-900 p-5 shadow-2xl"
                onClick={(event) => event.stopPropagation()}
            >
                <h2 id={titleId} className="mb-2 text-base font-semibold text-slate-100">{title}</h2>
                <p id={messageId} className="mb-4 text-sm text-slate-400">{message}</p>
                <div className="flex justify-end gap-2">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="rounded border border-slate-600 px-3 py-1.5 text-sm text-slate-300 hover:bg-slate-800"
                    >
                        {cancelLabel}
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        className="rounded bg-rose-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-rose-500"
                    >
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}
