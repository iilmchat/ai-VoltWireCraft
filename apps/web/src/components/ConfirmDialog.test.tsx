// © 2026 RuChating (iilmchat) · VoltWireCraft v0.9.1
/** UI-17: компонентный smoke-тест ConfirmDialog (jsdom). */
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ConfirmDialog } from './ConfirmDialog.js';

describe('ConfirmDialog', () => {
    it('показывает заголовок и подтверждает действие', async () => {
        const onConfirm = vi.fn();
        const onCancel = vi.fn();
        render(
            <ConfirmDialog
                open
                title="Выйти?"
                message="Данные будут потеряны"
                confirmLabel="Выйти"
                cancelLabel="Отмена"
                onConfirm={onConfirm}
                onCancel={onCancel}
            />,
        );
        expect(screen.getByRole('alertdialog', { name: 'Выйти?' })).toBeInTheDocument();
        await userEvent.click(screen.getByRole('button', { name: 'Выйти' }));
        expect(onConfirm).toHaveBeenCalledOnce();
    });
});
