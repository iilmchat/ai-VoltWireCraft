// © 2026 RuChating (iilmchat) · VoltWireCraft v0.9.1
/** P1-01: stale CAD/server load после logout не применяется. */
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createEmptyProjectGraph } from '@voltwirecraft/shared/graph.schema.js';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { I18nProvider } from '../i18n/index.js';
import { apiClient } from '../lib/apiClient.js';
import { useAuthStore } from '../store/authStore.js';
import { beginSessionGuard, getEditorSnapshot, useEditorStore } from '../store/editorStore.js';
import { Header } from './Header.js';

vi.mock('../lib/capabilities.js', () => ({
    capabilitiesFor: () => ({
        canView: true,
        canEditGraph: true,
        canImport: true,
        canExport: true,
        canAddComment: true,
        canResolveComment: true,
        canEditProject: true,
        canUseServer: true,
        canUseAiMutations: true,
    }),
    isReadOnlyRole: () => false,
}));

function deferred<T>(): { promise: Promise<T>; resolve: (value: T) => void } {
    let resolve!: (value: T) => void;
    const promise = new Promise<T>((res) => {
        resolve = res;
    });
    return { promise, resolve };
}

function renderHeader(): void {
    render(
        <I18nProvider locale="ru" setLocale={() => undefined}>
            <Header />
        </I18nProvider>,
    );
}

describe('Header stale CAD/server (P1-01)', () => {
    beforeEach(() => {
        useAuthStore.setState({
            user: { id: 'owner', name: 'Owner', email: 'owner@example.com', role: 'owner' },
            projects: [],
            invites: [],
        });
        useEditorStore.getState().resetSession();
        beginSessionGuard().applyServerProjectId('00000000-0000-4000-8000-000000000010');
        renderHeader();
    });

    it('CAD import → logout: graph/serverProjectId не меняются', async () => {
        const promise = deferred<{ graph: ReturnType<typeof createEmptyProjectGraph> }>();
        vi.spyOn(apiClient, 'importCadAsync').mockReturnValue(promise.promise as never);
        const file = new File([], 'plan.dxf', { type: 'application/dxf' });
        fireEvent.change(screen.getByTestId('header-cad-import'), {
            target: { files: [file] },
        });

        useEditorStore.getState().resetSession();
        useAuthStore.setState({ user: null });
        await act(async () => {
            promise.resolve({ graph: createEmptyProjectGraph('STALE_CAD') });
            await promise.promise;
        });

        expect(getEditorSnapshot().graph.name).not.toBe('STALE_CAD');
        expect(useEditorStore.getState().serverProjectId).toBeNull();
    });

    it('server load → logout: graph/serverProjectId не меняются', async () => {
        vi.spyOn(window, 'prompt').mockReturnValue('00000000-0000-4000-8000-000000000011');
        const promise = deferred<{ id: string; graph: ReturnType<typeof createEmptyProjectGraph> }>();
        vi.spyOn(apiClient, 'getProjectAsync').mockReturnValue(promise.promise as never);
        fireEvent.click(screen.getByTestId('header-load-server'));

        useEditorStore.getState().resetSession();
        useAuthStore.setState({ user: null });
        await act(async () => {
            promise.resolve({
                id: '00000000-0000-4000-8000-000000000011',
                graph: createEmptyProjectGraph('STALE_SERVER'),
            });
            await promise.promise;
        });

        expect(getEditorSnapshot().graph.name).not.toBe('STALE_SERVER');
        expect(useEditorStore.getState().serverProjectId).toBeNull();
    });

    it('server save → logout: serverProjectId не устанавливается', async () => {
        useEditorStore.getState().resetSession();
        const promise = deferred<{ id: string }>();
        vi.spyOn(apiClient, 'createProjectAsync').mockReturnValue(promise.promise as never);
        fireEvent.click(screen.getByTestId('header-save-server'));

        useEditorStore.getState().resetSession();
        useAuthStore.setState({ user: null });
        await act(async () => {
            promise.resolve({ id: '00000000-0000-4000-8000-000000000012' });
            await promise.promise;
        });

        expect(useEditorStore.getState().serverProjectId).toBeNull();
    });

    it('актуальный CAD import применяется', async () => {
        const promise = deferred<{ graph: ReturnType<typeof createEmptyProjectGraph> }>();
        vi.spyOn(apiClient, 'importCadAsync').mockReturnValue(promise.promise as never);
        const file = new File([], 'plan.dxf', { type: 'application/dxf' });
        fireEvent.change(screen.getByTestId('header-cad-import'), {
            target: { files: [file] },
        });
        await act(async () => {
            promise.resolve({ graph: createEmptyProjectGraph('CURRENT_CAD') });
            await promise.promise;
        });
        await waitFor(() => expect(getEditorSnapshot().graph.name).toBe('CURRENT_CAD'));
    });
});
