// © 2026 RuChating (iilmchat) · VoltWireCraft v0.9.1
import { createEmptyProjectGraph } from '@voltwirecraft/shared/graph.schema.js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { StorageLike } from './layoutPersistence.js';
import { createLocalRecord, upsertLocalProject } from './localProjectRepository.js';
import { openProject } from './projectSession.js';
import type { DemoProjectId } from './projectSources.js';
import { useAuthStore } from '../store/authStore.js';
import { getEditorSnapshot, setEditorReadOnly, useEditorStore } from '../store/editorStore.js';

function makeStorage(): StorageLike {
    const map = new Map<string, string>();
    return {
        getItem: (key) => map.get(key) ?? null,
        setItem: (key, value) => {
            map.set(key, value);
        },
    };
}

/** Подменить window.localStorage для openProject. */
function stubStorage(storage: StorageLike): void {
    vi.stubGlobal('window', { localStorage: storage });
}

describe('projectSession (UI-05)', () => {
    beforeEach(() => {
        setEditorReadOnly(false);
        useEditorStore.getState().resetSession();
        useAuthStore.setState({ user: null, projects: [], invites: [] });
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('server path явно отложен, без имитации успеха', () => {
        const result = openProject({ kind: 'server', serverId: '00000000-0000-4000-8000-000000000000' });
        expect(result.ok).toBe(false);
        expect(result.code).toBe('deferred-server');
    });

    it('local: not-found без записи', () => {
        stubStorage(makeStorage());
        useAuthStore.setState({ user: { id: 'user-1', name: 'U', email: 'u@e.com', role: 'owner' } });
        const result = openProject({ kind: 'local', localId: 'local-missing' });
        expect(result.ok).toBe(false);
        expect(result.code).toBe('not-found');
    });

    it('local: открывает валидную запись владельца', () => {
        const storage = makeStorage();
        stubStorage(storage);
        useAuthStore.setState({ user: { id: 'user-1', name: 'U', email: 'u@e.com', role: 'owner' } });
        const record = createLocalRecord({
            ownerId: 'user-1',
            name: 'Локальный дом',
            role: 'owner',
            graph: createEmptyProjectGraph('Локальный дом'),
        });
        upsertLocalProject(record, storage);
        const result = openProject({ kind: 'local', localId: record.localId });
        expect(result.ok).toBe(true);
        expect(result.ref?.kind).toBe('local');
        expect(getEditorSnapshot().graph.name).toBe('Локальный дом');
    });

    it('client не может открыть local и не получает owner-роль', () => {
        stubStorage(makeStorage());
        useAuthStore.setState({ user: { id: 'client-1', name: 'C', email: 'c@e.com', role: 'client' } });
        const local = openProject({ kind: 'local', localId: 'local-any' });
        expect(local.ok).toBe(false);
        expect(local.code).toBe('forbidden');
    });

    it('demo catalog открывается; legacy project-<hex> даёт needs-content', () => {
        const catalog = openProject({ kind: 'demo', demoId: 'studio-230v' as unknown as DemoProjectId });
        expect(catalog.ok).toBe(true);
        expect(catalog.code).toBe('ok');
        expect(getEditorSnapshot().graph.name).toBe('Студия 230 В');

        const legacy = openProject({ kind: 'demo', demoId: 'project-abc123' as DemoProjectId });
        expect(legacy.ok).toBe(true);
        expect(legacy.code).toBe('needs-content');
        expect(legacy.needsContent).toBe(true);
    });

    it('после logout старый owner-контекст не переиспользуется', () => {
        stubStorage(makeStorage());
        useAuthStore.setState({ user: { id: 'user-1', name: 'U', email: 'u@e.com', role: 'owner' } });
        useEditorStore.getState().resetSession();
        useAuthStore.setState({ user: null });
        const local = openProject({ kind: 'local', localId: 'local-any' });
        expect(local.ok).toBe(false);
        expect(local.code).toBe('forbidden');
        const demo = openProject({ kind: 'demo', demoId: 'studio-230v' as unknown as DemoProjectId });
        expect(demo.ok).toBe(true);
        expect(getEditorSnapshot().activeProjectRole).toBeNull();
    });
});
