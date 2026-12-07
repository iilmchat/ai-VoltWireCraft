// © 2026 RuChating (iilmchat) · VoltWireCraft v0.9.1
/** P1-01: stale import после logout не применяется. */
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createEmptyProjectGraph } from '@voltwirecraft/shared/graph.schema.js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { I18nProvider } from '../i18n/index.js';
import { openProjectAsync, serializeProject } from '../lib/persistence.js';
import { useAuthStore } from '../store/authStore.js';
import { beginSessionGuard, getEditorSnapshot, useEditorStore } from '../store/editorStore.js';
import { Header } from './Header.js';

vi.mock('../lib/tauriAdapter.js', () => ({ isDesktop: () => true }));
vi.mock('../lib/persistence.js', async (importOriginal) => {
    const actual = await importOriginal<Record<string, unknown>>();
    return { ...actual, openProjectAsync: vi.fn() };
});

const mockedOpen = vi.mocked(openProjectAsync);

function deferred<T>(): { promise: Promise<T>; resolve: (value: T) => void } {
    let resolve!: (value: T) => void;
    const promise = new Promise<T>((res) => {
        resolve = res;
    });
    return { promise, resolve };
}

/** Файл с управляемым text(). */
function deferredFile(name: string): {
    file: File;
    promise: ReturnType<typeof deferred<string>>;
} {
    const promise = deferred<string>();
    const file = new File([], name, { type: 'application/json' });
    Object.defineProperty(file, 'text', { value: () => promise.promise });
    return { file, promise };
}

describe('Header stale import (P1-01)', () => {
    beforeEach(() => {
        mockedOpen.mockReset();
        useAuthStore.setState({
            user: { id: 'owner', name: 'Owner', email: 'owner@example.com', role: 'owner' },
            projects: [],
            invites: [],
        });
        useEditorStore.getState().resetSession();
        render(
            <I18nProvider locale="ru" setLocale={() => undefined}>
                <Header />
            </I18nProvider>,
        );
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('logout до завершения file.text(): graph не применяется', async () => {
        const { file, promise } = deferredFile('stale.vwc');
        fireEvent.change(screen.getByTestId('header-file-import'), {
            target: { files: [file] },
        });

        useEditorStore.getState().resetSession();
        useAuthStore.setState({ user: null });
        await act(async () => {
            promise.resolve(serializeProject(createEmptyProjectGraph('STALE_IMPORT')));
            await promise.promise;
        });

        expect(getEditorSnapshot().graph.name).not.toBe('STALE_IMPORT');
        expect(getEditorSnapshot().graph.nodes).toHaveLength(0);
    });

    it('смена пользователя до завершения file.text(): graph не применяется', async () => {
        const { file, promise } = deferredFile('stale-user.vwc');
        fireEvent.change(screen.getByTestId('header-file-import'), {
            target: { files: [file] },
        });

        useAuthStore.setState({
            user: { id: 'other', name: 'Other', email: 'other@example.com', role: 'owner' },
        });
        await act(async () => {
            promise.resolve(serializeProject(createEmptyProjectGraph('STALE_IMPORT_USER')));
            await promise.promise;
        });

        expect(getEditorSnapshot().graph.name).not.toBe('STALE_IMPORT_USER');
    });

    it('смена проекта до завершения file.text(): graph не применяется', async () => {
        const { file, promise } = deferredFile('stale-project.vwc');
        fireEvent.change(screen.getByTestId('header-file-import'), {
            target: { files: [file] },
        });

        beginSessionGuard().applyGraph(createEmptyProjectGraph('OTHER_PROJECT'));
        await act(async () => {
            promise.resolve(serializeProject(createEmptyProjectGraph('STALE_IMPORT_PROJECT')));
            await promise.promise;
        });

        expect(getEditorSnapshot().graph.name).toBe('OTHER_PROJECT');
    });

    it('актуальный импорт применяется', async () => {
        const { file, promise } = deferredFile('current.vwc');
        fireEvent.change(screen.getByTestId('header-file-import'), {
            target: { files: [file] },
        });
        await act(async () => {
            promise.resolve(serializeProject(createEmptyProjectGraph('CURRENT_IMPORT')));
            await promise.promise;
        });
        await waitFor(() => expect(getEditorSnapshot().graph.name).toBe('CURRENT_IMPORT'));
    });

    it('native open → logout: graph не применяется', async () => {
        const promise = deferred<string | null>();
        mockedOpen.mockReturnValue(promise.promise);
        fireEvent.click(screen.getByTestId('header-native-open'));

        useEditorStore.getState().resetSession();
        useAuthStore.setState({ user: null });
        await act(async () => {
            promise.resolve(serializeProject(createEmptyProjectGraph('STALE_NATIVE')));
            await promise.promise;
        });

        expect(getEditorSnapshot().graph.name).not.toBe('STALE_NATIVE');
    });

    it('актуальный native open применяется', async () => {
        const promise = deferred<string | null>();
        mockedOpen.mockReturnValue(promise.promise);
        fireEvent.click(screen.getByTestId('header-native-open'));
        await act(async () => {
            promise.resolve(serializeProject(createEmptyProjectGraph('CURRENT_NATIVE')));
            await promise.promise;
        });
        await waitFor(() => expect(getEditorSnapshot().graph.name).toBe('CURRENT_NATIVE'));
    });
});
