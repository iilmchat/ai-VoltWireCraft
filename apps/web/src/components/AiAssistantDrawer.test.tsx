// © 2026 RuChating (iilmchat) · VoltWireCraft v0.9.1
/** UI-03/P1-02 guard + P1-01 stale async assemble. */
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createEmptyProjectGraph } from '@voltwirecraft/shared/graph.schema.js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { I18nProvider } from '../i18n/index.js';
import { apiClient } from '../lib/apiClient.js';
import { useAuthStore } from '../store/authStore.js';
import { beginSessionGuard, getEditorSnapshot, useEditorStore } from '../store/editorStore.js';
import { useUiStore } from '../store/uiStore.js';
import { AiAssistantDrawer } from './AiAssistantDrawer.js';

/** Отрисовать AI drawer для роли. */
function renderForRole(role: 'owner' | 'client' | null): void {
    useAuthStore.setState({
        user: role === null ? null : { id: 'u1', name: 'U', email: 'u@example.com', role },
    });
    useUiStore.setState({ drawer: 'ai' });
    render(
        <I18nProvider locale="ru" setLocale={() => undefined}>
            <AiAssistantDrawer />
        </I18nProvider>,
    );
}

/** Promise с внешним resolve/reject. */
function deferred<T>(): {
    promise: Promise<T>;
    resolve: (value: T) => void;
    reject: (reason: unknown) => void;
} {
    let resolve!: (value: T) => void;
    let reject!: (reason: unknown) => void;
    const promise = new Promise<T>((res, rej) => {
        resolve = res;
        reject = rej;
    });
    return { promise, resolve, reject };
}

describe('AiAssistantDrawer: client guard (P1-02)', () => {
    beforeEach(() => {
        useUiStore.setState({ drawer: 'none', busyAction: null, auditIssues: [] });
    });

    it('client: audit и chat недоступны', () => {
        renderForRole('client');
        expect(screen.getByTestId('ai-audit')).toBeDisabled();
        expect(screen.getByTestId('ai-chat-input')).toBeDisabled();
    });

    it('owner: audit доступен', () => {
        renderForRole('owner');
        expect(screen.getByTestId('ai-audit')).not.toBeDisabled();
    });
});

describe('AiAssistantDrawer: stale async assemble (P1-01)', () => {
    beforeEach(() => {
        useUiStore.setState({ drawer: 'none', busyAction: null, auditIssues: [] });
        useAuthStore.setState({ user: null, projects: [], invites: [] });
        useEditorStore.getState().resetSession();
        useAuthStore.setState({
            user: { id: 'owner', name: 'Owner', email: 'owner@example.com', role: 'owner' },
        });
        beginSessionGuard().applyServerProjectId('00000000-0000-4000-8000-000000000000');
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    /** Запустить assemble, вернуть deferred result. */
    async function startAssemble() {
        const result = deferred<{ graph: ReturnType<typeof createEmptyProjectGraph> }>();
        const spy = vi.spyOn(apiClient, 'assemblePanelAsync').mockReturnValue(result.promise as never);
        renderForRole('owner');
        await userEvent.click(screen.getByTestId('ai-assemble'));
        await waitFor(() => expect(spy).toHaveBeenCalled());
        return { promise: result, spy };
    }

    it('logout → resolve: graph остаётся очищенным', async () => {
        const { promise } = await startAssemble();
        useEditorStore.getState().resetSession();
        useAuthStore.setState({ user: null });

        await act(async () => {
            promise.resolve({ graph: createEmptyProjectGraph('STALE_LOGOUT') });
            await promise.promise;
        });

        expect(getEditorSnapshot().graph.name).not.toBe('STALE_LOGOUT');
        expect(getEditorSnapshot().graph.nodes).toHaveLength(0);
    });

    it('смена пользователя → resolve: результат не применяется', async () => {
        const { promise } = await startAssemble();
        useAuthStore.setState({
            user: { id: 'other', name: 'Other', email: 'other@example.com', role: 'owner' },
        });

        await act(async () => {
            promise.resolve({ graph: createEmptyProjectGraph('STALE_USER') });
            await promise.promise;
        });

        expect(getEditorSnapshot().graph.name).not.toBe('STALE_USER');
    });

    it('смена проекта → resolve: результат не применяется', async () => {
        const { promise } = await startAssemble();
        beginSessionGuard().applyGraph(createEmptyProjectGraph('OTHER_PROJECT'));

        await act(async () => {
            promise.resolve({ graph: createEmptyProjectGraph('STALE_PROJECT') });
            await promise.promise;
        });

        expect(getEditorSnapshot().graph.name).toBe('OTHER_PROJECT');
    });

    it('актуальная сессия → результат применяется', async () => {
        const { promise } = await startAssemble();

        await act(async () => {
            promise.resolve({ graph: createEmptyProjectGraph('ASSEMBLED') });
            await promise.promise;
        });

        await waitFor(() => expect(getEditorSnapshot().graph.name).toBe('ASSEMBLED'));
    });

    it('audit → logout: findings не применяются', async () => {
        const promise = deferred<{ findings: unknown[] }>();
        const spy = vi.spyOn(apiClient, 'auditPueAsync').mockReturnValue(promise.promise as never);
        renderForRole('owner');
        await userEvent.click(screen.getByTestId('ai-audit'));
        await waitFor(() => expect(spy).toHaveBeenCalled());

        useEditorStore.getState().resetSession();
        useAuthStore.setState({ user: null });
        await act(async () => {
            promise.resolve({ findings: [{ id: 'STALE_FINDING' }] });
            await promise.promise;
        });

        expect(useUiStore.getState().auditIssues).toEqual([]);
    });

    it('chat → logout: ответ не применяется', async () => {
        const promise = deferred<{ reply: string; diffSummary: string[] }>();
        const spy = vi.spyOn(apiClient, 'chatAsync').mockReturnValue(promise.promise as never);
        renderForRole('owner');
        await userEvent.type(screen.getByTestId('ai-chat-input'), 'hello');
        await userEvent.click(screen.getByTestId('ai-chat-send'));
        await waitFor(() => expect(spy).toHaveBeenCalled());

        useEditorStore.getState().resetSession();
        useAuthStore.setState({ user: null });
        await act(async () => {
            promise.resolve({ reply: 'STALE_REPLY', diffSummary: [] });
            await promise.promise;
        });

        expect(screen.queryByText('STALE_REPLY')).toBeNull();
    });

    it('reject после logout не меняет status', async () => {
        const result = deferred<{ graph: ReturnType<typeof createEmptyProjectGraph> }>();
        const spy = vi.spyOn(apiClient, 'assemblePanelAsync').mockReturnValue(result.promise as never);
        renderForRole('owner');
        await userEvent.click(screen.getByTestId('ai-assemble'));
        await waitFor(() => expect(spy).toHaveBeenCalled());

        useEditorStore.getState().resetSession();
        useAuthStore.setState({ user: null });
        await act(async () => {
            result.reject(new Error('stale'));
            try {
                await result.promise;
            } catch {
                // expected stale rejection
            }
        });

        expect(useEditorStore.getState().statusKey).toBe('status.ready');
    });

    it('proposal → смена проекта: старый proposal не применяется', async () => {
        const proposed = createEmptyProjectGraph('PROPOSAL');
        const promise = deferred<{ reply: string; diffSummary: string[]; proposedGraph: typeof proposed }>();
        vi.spyOn(apiClient, 'chatAsync').mockReturnValue(promise.promise as never);
        renderForRole('owner');
        await userEvent.type(screen.getByTestId('ai-chat-input'), 'propose');
        await userEvent.click(screen.getByTestId('ai-chat-send'));
        await act(async () => {
            promise.resolve({ reply: 'ok', diffSummary: [], proposedGraph: proposed });
            await promise.promise;
        });
        await waitFor(() => expect(screen.getByTestId('ai-apply-proposal')).toBeInTheDocument());

        beginSessionGuard().applyGraph(createEmptyProjectGraph('NEW_PROJECT'));
        await userEvent.click(screen.getByTestId('ai-apply-proposal'));

        expect(getEditorSnapshot().graph.name).toBe('NEW_PROJECT');
    });
});
