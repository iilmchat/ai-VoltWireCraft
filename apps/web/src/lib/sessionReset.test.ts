// © 2026 RuChating (iilmchat) · VoltWireCraft v0.9.1
import { createEmptyProjectGraph } from '@voltwirecraft/shared/graph.schema.js';
import { beforeEach, describe, expect, it } from 'vitest';
import { useAuthStore } from '../store/authStore.js';
import { useCommentsStore } from '../store/commentsStore.js';
import { isEditorReadOnly, setEditorReadOnly, beginSessionGuard, getEditorSnapshot, useEditorStore } from '../store/editorStore.js';
import { useUiStore } from '../store/uiStore.js';
import { resetSession } from './sessionReset.js';

describe('resetSession (UI-04 / PO 14.1 C)', () => {
    beforeEach(() => {
        setEditorReadOnly(false);
        useEditorStore.getState().resetSession();
        useCommentsStore.getState().resetSession();
        useUiStore.getState().resetSession();
        useAuthStore.setState({ user: null, projects: [], invites: [] });
    });

    it('очищает auth/editor/comments/ui, не трогая local repository', async () => {
        useAuthStore.setState({
            user: { id: 'user-1', name: 'Иван', email: 'ivan@example.com', role: 'owner' },
            projects: [{ id: 'p1', name: 'Cloud secret', role: 'owner', updatedAt: '2026-01-01T00:00:00.000Z' }],
            invites: [{ projectId: 'p1', email: 'x@example.com', role: 'engineer' }],
        });
        beginSessionGuard().applyGraph(createEmptyProjectGraph('Проект'));
        useEditorStore.getState().addNode('socket', { x: 10, y: 10 });
        useCommentsStore.getState().addComment('Проверить', 'plan', null, 'Иван');
        useUiStore.getState().setDrawer('ai');
        setEditorReadOnly(true);

        resetSession();

        expect(useAuthStore.getState().user).toBeNull();
        expect(useAuthStore.getState().projects).toEqual([]);
        expect(useAuthStore.getState().invites).toEqual([]);
        expect(getEditorSnapshot().graph.nodes).toHaveLength(0);
        expect(useEditorStore.getState().activeProjectRole).toBeNull();
        expect(useEditorStore.getState().activeProjectSource).toBeNull();
        expect(useEditorStore.getState().canUndo).toBe(false);
        expect(useCommentsStore.getState().comments).toHaveLength(0);
        expect(useUiStore.getState().drawer).toBe('none');
        expect(isEditorReadOnly()).toBe(false);

        // Повторная аутентификация не возвращает cloud-данные прошлой сессии.
        await useAuthStore.getState().signInAsync('new@example.com', 'password');
        expect(useAuthStore.getState().user?.email).toBe('new@example.com');
        expect(useAuthStore.getState().projects).toEqual([]);
        expect(useAuthStore.getState().invites).toEqual([]);
    });
});
