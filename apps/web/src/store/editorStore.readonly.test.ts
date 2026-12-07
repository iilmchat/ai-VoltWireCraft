// © 2026 RuChating (iilmchat) · VoltWireCraft v0.9.1
import { createEmptyProjectGraph } from '@voltwirecraft/shared/graph.schema.js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { StorageLike } from '../lib/layoutPersistence.js';
import { LOCAL_PROJECTS_KEY, createLocalRecord, upsertLocalProject } from '../lib/localProjectRepository.js';
import { openProject } from '../lib/projectSession.js';
import type { DemoProjectId } from '../lib/projectSources.js';
import { useAuthStore } from './authStore.js';
import * as editorStore from './editorStore.js';
import {
    beginSessionGuard,
    getEditorSnapshot,
    getEditorSnapshotRevision,
    isEditorReadOnly,
    setEditorReadOnly,
    useEditorStore,
} from './editorStore.js';

function makeStorage(): StorageLike & { map: Map<string, string> } {
    const map = new Map<string, string>();
    return {
        map,
        getItem: (key) => map.get(key) ?? null,
        setItem: (key, value) => {
            map.set(key, value);
        },
    };
}

function stubStorage(storage: StorageLike): void {
    vi.stubGlobal('window', { localStorage: storage });
}

function asOwner(): void {
    useAuthStore.setState({ user: { id: 'owner-1', name: 'O', email: 'o@e.com', role: 'owner' } });
}

function asClient(): void {
    useAuthStore.setState({ user: { id: 'client-1', name: 'C', email: 'c@e.com', role: 'client' } });
}

describe('editorStore public API / read-only (P1-01)', () => {
    beforeEach(() => {
        useAuthStore.setState({ user: null, projects: [], invites: [] });
        setEditorReadOnly(false);
        useEditorStore.getState().resetSession();
        beginSessionGuard().applyGraph(createEmptyProjectGraph('RO'));
        useEditorStore.getState().addNode('socket', { x: 10, y: 10 });
        asClient();
        setEditorReadOnly(true);
    });

    afterEach(() => {
        setEditorReadOnly(false);
        vi.unstubAllGlobals();
    });

    it('публичное состояние не содержит graph/history и заморожено', () => {
        const state = useEditorStore.getState();
        expect('graph' in state).toBe(false);
        expect('past' in state).toBe(false);
        expect('future' in state).toBe(false);
        expect(Object.isFrozen(state)).toBe(true);
        const clone = createEmptyProjectGraph('STATE_OBJECT_REPLACED');
        expect(() => {
            (state as unknown as { graph: unknown }).graph = clone;
        }).toThrow();
        expect(getEditorSnapshot().graph.name).toBe('RO');
    });

    it('graph и history защищены от прямой мутации', () => {
        const snapshot = getEditorSnapshot();
        expect(Object.isFrozen(snapshot)).toBe(true);
        expect(Object.isFrozen(snapshot.graph)).toBe(true);
        expect(Object.isFrozen(snapshot.graph.nodes)).toBe(true);
        expect(() => {
            (snapshot.graph.nodes[0] as unknown as { label: string }).label = 'DIRECT';
        }).toThrow();
        expect(() => {
            (snapshot.graph as unknown as { name: string }).name = 'DIRECT';
        }).toThrow();
        expect(getEditorSnapshot().graph.name).toBe('RO');
        expect(useEditorStore.getState().canUndo).toBe(true);
        expect(useEditorStore.getState().canRedo).toBe(false);
    });

    it('публичный setState запрещён и не разрушает store', () => {
        expect(() => useEditorStore.setState({ statusKey: 'status.ready' })).toThrow();
        expect(() => useEditorStore.setState({ statusKey: 'status.ready' }, true)).toThrow();
        const state = useEditorStore.getState();
        expect(state.tool).toBe('select');
        expect(getEditorSnapshot().graph.nodes).toHaveLength(1);
        expect(typeof state.addNode).toBe('function');
    });

    it('trusted token/applyLoadedProject не экспортируются публично', () => {
        expect('TRUSTED_LOAD_TOKEN' in editorStore).toBe(false);
        expect('applyTrustedProject' in editorStore).toBe(false);
        expect((useEditorStore.getState() as unknown as Record<string, unknown>)['applyLoadedProject']).toBeUndefined();
    });

    it('блокирует пользовательские мутации в read-only', () => {
        const nodeId = getEditorSnapshot().graph.nodes[0]?.id;
        const store = useEditorStore.getState();
        store.addNode('panel', { x: 20, y: 20 });
        store.setProjectName('Изменено');
        beginSessionGuard().applyGraph(createEmptyProjectGraph('Другой'));
        store.applyProposedGraph(createEmptyProjectGraph('AI'));
        store.calibrateScale(100, 1000);
        if (nodeId !== undefined) {
            store.moveNode(nodeId, { x: 50, y: 50 });
            store.updateNode(nodeId, { label: 'X' });
            store.selectNode(nodeId);
            store.deleteSelected();
        }
        store.undo();
        store.redo();
        expect(getEditorSnapshot().graph.nodes).toHaveLength(1);
        expect(getEditorSnapshot().graph.name).toBe('RO');
        expect(isEditorReadOnly()).toBe(true);
    });

    it('client не может повысить роль/source через openProject', () => {
        asClient();
        const demo = openProject({ kind: 'demo', demoId: 'studio-230v' as unknown as DemoProjectId });
        expect(demo.ok).toBe(true);
        expect(getEditorSnapshot().activeProjectRole).toBe('client');
        expect(getEditorSnapshot().activeProjectSource).toBe('demo');

        const local = openProject({ kind: 'local', localId: 'local-any' });
        expect(local.ok).toBe(false);
        expect(local.code).toBe('forbidden');

        // Лишние аргументы не позволяют навязать owner/server.
        const forged = (openProject as unknown as (
            selection: unknown,
            extra: unknown,
        ) => { ok: boolean })(
            { kind: 'demo', demoId: 'studio-230v' },
            { role: 'owner', source: 'server' },
        );
        expect(forged.ok).toBe(true);
        expect(getEditorSnapshot().activeProjectRole).toBe('client');
        expect(getEditorSnapshot().activeProjectSource).toBe('demo');
    });

    it('после logout старый контекст не применяется повторно', () => {
        const storage = makeStorage();
        stubStorage(storage);
        asOwner();
        const record = createLocalRecord({
            ownerId: 'owner-1',
            name: 'Локальный',
            role: 'owner',
            graph: createEmptyProjectGraph('Локальный'),
        });
        upsertLocalProject(record, storage);
        expect(openProject({ kind: 'local', localId: record.localId }).ok).toBe(true);
        expect(getEditorSnapshot().activeProjectRole).toBe('owner');

        useEditorStore.getState().resetSession();
        useAuthStore.setState({ user: null });
        const afterLogout = openProject({ kind: 'local', localId: record.localId });
        expect(afterLogout.ok).toBe(false);
        expect(afterLogout.code).toBe('forbidden');
        const demo = openProject({ kind: 'demo', demoId: 'studio-230v' as unknown as DemoProjectId });
        expect(demo.ok).toBe(true);
        expect(getEditorSnapshot().activeProjectRole).toBeNull();
        expect(getEditorSnapshot().activeProjectSource).toBe('demo');
    });

    it('недействительный local graph не применяется', () => {
        const storage = makeStorage();
        stubStorage(storage);
        asOwner();
        storage.setItem(LOCAL_PROJECTS_KEY, JSON.stringify({
            schemaVersion: 2,
            projects: [{
                localId: 'local-corrupt',
                ownerId: 'owner-1',
                createdBy: 'owner-1',
                scope: 'user',
                name: 'Corrupt',
                role: 'owner',
                graph: { schemaVersion: 2, id: 'bad' },
                createdAt: '2026-01-01T00:00:00.000Z',
                updatedAt: '2026-01-01T00:00:00.000Z',
            }],
        }));
        const result = openProject({ kind: 'local', localId: 'local-corrupt' });
        expect(result.ok).toBe(false);
        expect(result.code).toBe('not-found');
    });

    it('смена пользователя не открывает чужие local записи', () => {
        const storage = makeStorage();
        stubStorage(storage);
        asOwner();
        const record = createLocalRecord({
            ownerId: 'owner-1',
            name: 'Чужая запись',
            role: 'owner',
            graph: createEmptyProjectGraph('Чужая запись'),
        });
        upsertLocalProject(record, storage);
        expect(openProject({ kind: 'local', localId: record.localId }).ok).toBe(true);

        useAuthStore.setState({
            user: { id: 'owner-2', name: 'O2', email: 'o2@e.com', role: 'owner' },
        });
        const result = openProject({ kind: 'local', localId: record.localId });
        expect(result.ok).toBe(false);
        expect(result.code).toBe('not-found');
    });

    it('параллельные async-ответы: устаревший не перезаписывает актуальный', () => {
        asOwner();
        setEditorReadOnly(false);
        useEditorStore.getState().resetSession();
        const firstGuard = beginSessionGuard();
        const secondGuard = beginSessionGuard();
        expect(firstGuard.applyGraph(createEmptyProjectGraph('FIRST'), 'status.projectLoaded')).toBe(true);
        expect(secondGuard.applyGraph(createEmptyProjectGraph('SECOND'), 'status.projectLoaded')).toBe(false);
        expect(getEditorSnapshot().graph.name).toBe('FIRST');
    });

    it('guarded apply блокирован для client', () => {
        asClient();
        expect(beginSessionGuard().applyGraph(createEmptyProjectGraph('CLIENT'), 'status.projectLoaded')).toBe(false);
        expect(getEditorSnapshot().graph.name).toBe('RO');
    });

    it('guard инвалидируется logout для graph/background/id/image', () => {
        asOwner();
        setEditorReadOnly(false);
        useEditorStore.getState().resetSession();
        const graphGuard = beginSessionGuard();
        const projectGuard = beginSessionGuard();
        const backgroundGuard = beginSessionGuard();
        const idGuard = beginSessionGuard();
        const imageGuard = beginSessionGuard();
        const background = {
            kind: 'png' as const,
            name: 'bg.png',
            pageNumber: null,
            widthPx: 100,
            heightPx: 100,
            dataUrl: 'data:image/png;base64,AAAA',
        };
        const image = {} as HTMLImageElement;

        useEditorStore.getState().resetSession();

        expect(graphGuard.applyGraph(createEmptyProjectGraph('STALE_GRAPH'))).toBe(false);
        expect(projectGuard.applyProject(createEmptyProjectGraph('STALE_PROJECT'), '00000000-0000-4000-8000-000000000001')).toBe(false);
        expect(backgroundGuard.applyBackground(background, image)).toBe(false);
        expect(idGuard.applyServerProjectId('00000000-0000-4000-8000-000000000002')).toBe(false);
        expect(imageGuard.applyBackgroundImage(image)).toBe(false);
        expect(getEditorSnapshot().graph.name).not.toBe('STALE_GRAPH');
        expect(getEditorSnapshot().graph.name).not.toBe('STALE_PROJECT');
        expect(useEditorStore.getState().serverProjectId).toBeNull();
        expect(getEditorSnapshot().graph.floorPlan.background).toBeNull();
    });

    it('guard инвалидируется сменой пользователя и сменой проекта', () => {
        asOwner();
        setEditorReadOnly(false);
        useEditorStore.getState().resetSession();
        const userGuard = beginSessionGuard();
        useAuthStore.setState({
            user: { id: 'owner-2', name: 'O2', email: 'o2@e.com', role: 'owner' },
        });
        expect(userGuard.applyGraph(createEmptyProjectGraph('STALE_USER'))).toBe(false);

        const projectGuard = beginSessionGuard();
        beginSessionGuard().applyGraph(createEmptyProjectGraph('NEW_PROJECT'));
        expect(projectGuard.applyGraph(createEmptyProjectGraph('STALE_PROJECT'))).toBe(false);
        expect(getEditorSnapshot().graph.name).toBe('NEW_PROJECT');
    });

    it('guard одноразовый и не даёт повторно применить результат', () => {
        asOwner();
        setEditorReadOnly(false);
        useEditorStore.getState().resetSession();
        const guard = beginSessionGuard();
        expect(guard.applyGraph(createEmptyProjectGraph('ONCE'))).toBe(true);
        expect(guard.applyGraph(createEmptyProjectGraph('TWICE'))).toBe(false);
        expect(getEditorSnapshot().graph.name).toBe('ONCE');
    });

    it('публичные setGraph/setBackground/setServerProjectId/setBackgroundImage отсутствуют', () => {
        const state = useEditorStore.getState() as unknown as Record<string, unknown>;
        expect(state['setGraph']).toBeUndefined();
        expect(state['setBackground']).toBeUndefined();
        expect(state['setServerProjectId']).toBeUndefined();
        expect(state['setBackgroundImage']).toBeUndefined();
    });

    it('owner-функциональность сохранена', () => {
        asOwner();
        setEditorReadOnly(false);
        beginSessionGuard().applyGraph(createEmptyProjectGraph('Owner'));
        useEditorStore.getState().addNode('socket', { x: 5, y: 5 });
        expect(getEditorSnapshot().graph.nodes).toHaveLength(1);
        useEditorStore.getState().undo();
        expect(getEditorSnapshot().graph.nodes).toHaveLength(0);
        useEditorStore.getState().redo();
        expect(getEditorSnapshot().graph.nodes).toHaveLength(1);
    });

    it('viewport не меняет snapshot identity, graph меняет', () => {
        const first = getEditorSnapshot();
        const revision = getEditorSnapshotRevision();
        useEditorStore.getState().setViewport({ x: 10, y: 10, scale: 1 });
        expect(getEditorSnapshot()).toBe(first);
        expect(getEditorSnapshotRevision()).toBe(revision);
        asOwner();
        setEditorReadOnly(false);
        useEditorStore.getState().addNode('panel', { x: 30, y: 30 });
        expect(getEditorSnapshot()).not.toBe(first);
        expect(getEditorSnapshotRevision()).toBeGreaterThan(revision);
    });
});
