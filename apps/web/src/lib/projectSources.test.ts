// © 2026 RuChating (iilmchat) · VoltWireCraft v0.9.1
import { describe, expect, it } from 'vitest';
import { isDemoProjectId, isLocalProjectId, isServerProjectId, parseProjectSelection } from './projectSources.js';

describe('projectSources (UI-05 / R-03/M-02)', () => {
    it('demo — project-<hex>, local — local-<...>, server — UUID', () => {
        expect(isDemoProjectId('project-a1b2c3')).toBe(true);
        expect(isDemoProjectId('local-a1b2c3')).toBe(false);
        expect(isLocalProjectId('local-a1b2c3')).toBe(true);
        expect(isLocalProjectId('project-a1b2c3')).toBe(false);
        expect(isServerProjectId('00000000-0000-4000-8000-000000000000')).toBe(true);
        expect(isServerProjectId('project-a1b2c3')).toBe(false);
    });

    it('parseProjectSelection нормализует и отклоняет неверные значения', () => {
        expect(parseProjectSelection({ kind: 'local', localId: 'local-x' })).toEqual({ kind: 'local', localId: 'local-x' });
        expect(parseProjectSelection({ kind: 'demo', demoId: 'project-abc' })?.kind).toBe('demo');
        expect(parseProjectSelection({ kind: 'server', serverId: 'bad' })).toBeNull();
        expect(parseProjectSelection({ kind: 'other' })).toBeNull();
        expect(parseProjectSelection(null)).toBeNull();
    });
});
