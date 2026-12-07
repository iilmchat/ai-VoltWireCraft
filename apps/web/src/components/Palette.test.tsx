// © 2026 RuChating (iilmchat) · VoltWireCraft v0.9.1
/** P1-01: stale background load после logout не применяется. */
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createEmptyProjectGraph } from '@voltwirecraft/shared/graph.schema.js';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { I18nProvider } from '../i18n/index.js';
import { loadBackgroundAsync } from '../lib/background.js';
import type { LoadedBackground } from '../lib/background.js';
import { useAuthStore } from '../store/authStore.js';
import { beginSessionGuard, getEditorSnapshot, useEditorStore } from '../store/editorStore.js';
import { Palette } from './Palette.js';

vi.mock('../lib/background.js', () => ({ loadBackgroundAsync: vi.fn() }));

const mockedLoad = vi.mocked(loadBackgroundAsync);

const BACKGROUND = {
    kind: 'png' as const,
    name: 'bg.png',
    pageNumber: null,
    widthPx: 100,
    heightPx: 100,
    dataUrl: 'data:image/png;base64,AAAA',
};

const IMAGE = {} as HTMLImageElement;

function deferred<T>(): { promise: Promise<T>; resolve: (value: T) => void } {
    let resolve!: (value: T) => void;
    const promise = new Promise<T>((res) => {
        resolve = res;
    });
    return { promise, resolve };
}

function renderPalette(): void {
    render(
        <I18nProvider locale="ru" setLocale={() => undefined}>
            <Palette />
        </I18nProvider>,
    );
}

function startLoad(): { promise: ReturnType<typeof deferred<LoadedBackground>>; file: File } {
    const promise = deferred<LoadedBackground>();
    mockedLoad.mockReturnValue(promise.promise);
    const file = new File([], 'bg.png', { type: 'image/png' });
    fireEvent.change(screen.getByTestId('palette-background-file'), {
        target: { files: [file] },
    });
    fireEvent.click(screen.getByTestId('palette-load'));
    return { promise, file };
}

describe('Palette stale background (P1-01)', () => {
    beforeEach(() => {
        mockedLoad.mockReset();
        useAuthStore.setState({
            user: { id: 'owner', name: 'Owner', email: 'owner@example.com', role: 'owner' },
            projects: [],
            invites: [],
        });
        useEditorStore.getState().resetSession();
        renderPalette();
    });

    it('logout до завершения loadBackgroundAsync: background не меняется', async () => {
        const { promise } = startLoad();
        useEditorStore.getState().resetSession();
        useAuthStore.setState({ user: null });

        await act(async () => {
            promise.resolve({ background: BACKGROUND, image: IMAGE });
            await promise.promise;
        });

        expect(getEditorSnapshot().graph.floorPlan.background).toBeNull();
    });

    it('смена проекта до завершения loadBackgroundAsync: background не меняется', async () => {
        const { promise } = startLoad();
        beginSessionGuard().applyGraph(createEmptyProjectGraph('OTHER_PROJECT'));

        await act(async () => {
            promise.resolve({ background: BACKGROUND, image: IMAGE });
            await promise.promise;
        });

        expect(getEditorSnapshot().graph.floorPlan.background).toBeNull();
    });

    it('актуальная загрузка background применяется', async () => {
        const { promise } = startLoad();
        await act(async () => {
            promise.resolve({ background: BACKGROUND, image: IMAGE });
            await promise.promise;
        });
        await waitFor(() => expect(getEditorSnapshot().graph.floorPlan.background).toEqual(BACKGROUND));
    });
});
