// © 2026 RuChating (iilmchat) · VoltWireCraft v0.9.1
import { createEmptyProjectGraph } from '@voltwirecraft/shared/graph.schema.js';
import { describe, expect, it } from 'vitest';
import type { StorageLike } from './layoutPersistence.js';
import {
    LOCAL_PROJECTS_KEY,
    createLocalRecord,
    deleteLocalProject,
    findLocalProject,
    loadLocalProjects,
    upsertLocalProject,
} from './localProjectRepository.js';

/** In-memory storage. */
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

describe('localProjectRepository (UI-05 / N-02/N-08)', () => {
    it('создаёт запись local-<...> с ownerId', () => {
        const record = createLocalRecord({
            ownerId: 'user-1',
            name: 'Дом',
            role: 'owner',
            graph: createEmptyProjectGraph('Дом'),
        });
        expect(record.localId).toMatch(/^local-/);
        expect(record.ownerId).toBe('user-1');
        expect(record.scope).toBe('user');
    });

    it('сохраняет и читает только записи владельца', () => {
        const storage = makeStorage();
        const graph = createEmptyProjectGraph('Дом');
        const first = createLocalRecord({ ownerId: 'user-1', name: 'Дом', role: 'owner', graph });
        const second = createLocalRecord({ ownerId: 'user-2', name: 'Офис', role: 'engineer', graph });
        expect(upsertLocalProject(first, storage)).toBe(true);
        expect(upsertLocalProject(second, storage)).toBe(true);

        expect(loadLocalProjects('user-1', storage).projects.map((item) => item.localId)).toEqual([first.localId]);
        expect(loadLocalProjects('user-2', storage).projects.map((item) => item.localId)).toEqual([second.localId]);
        expect(findLocalProject('user-1', second.localId, storage)).toBeNull();
    });

    it('пропускает повреждённые записи без throw', () => {
        const storage = makeStorage();
        storage.setItem(LOCAL_PROJECTS_KEY, JSON.stringify({
            schemaVersion: 2,
            projects: [
                { localId: 'local-broken', ownerId: 'user-1' },
                { localId: 'not-local', ownerId: 'user-1' },
            ],
        }));
        const result = loadLocalProjects('user-1', storage);
        expect(result.projects).toEqual([]);
        expect(result.quarantined).toBe(2);
    });

    it('удаляет запись владельца, не затрагивая чужую', () => {
        const storage = makeStorage();
        const graph = createEmptyProjectGraph('Дом');
        const mine = createLocalRecord({ ownerId: 'user-1', name: 'Мой', role: 'owner', graph });
        const other = createLocalRecord({ ownerId: 'user-2', name: 'Чужой', role: 'owner', graph });
        upsertLocalProject(mine, storage);
        upsertLocalProject(other, storage);

        expect(deleteLocalProject('user-1', mine.localId, storage)).toBe(true);
        expect(loadLocalProjects('user-1', storage).projects).toEqual([]);
        expect(loadLocalProjects('user-2', storage).projects).toHaveLength(1);
        expect(deleteLocalProject('user-1', mine.localId, storage)).toBe(false);
    });
});
