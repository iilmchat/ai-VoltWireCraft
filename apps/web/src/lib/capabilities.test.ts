// © 2026 RuChating (iilmchat) · VoltWireCraft v0.9.1
import { describe, expect, it } from 'vitest';
import { capabilitiesFor, isReadOnlyRole } from './capabilities.js';

describe('capabilities (UI-03 / PO 14.4 A)', () => {
    it('client: просмотр, export и add comment; без edit/resolve', () => {
        const caps = capabilitiesFor('client');
        expect(caps.canView).toBe(true);
        expect(caps.canEditGraph).toBe(false);
        expect(caps.canExport).toBe(true);
        expect(caps.canAddComment).toBe(true);
        expect(caps.canResolveComment).toBe(false);
        expect(caps.canUseAiMutations).toBe(false);
        expect(isReadOnlyRole('client')).toBe(true);
    });

    it('owner/engineer: полный набор, сервер отложен', () => {
        for (const role of ['owner', 'engineer'] as const) {
            const caps = capabilitiesFor(role);
            expect(caps.canEditGraph).toBe(true);
            expect(caps.canResolveComment).toBe(true);
            expect(caps.canUseServer).toBe(false);
            expect(isReadOnlyRole(role)).toBe(false);
        }
    });

    it('guest: редактирует sandbox, сервер недоступен', () => {
        const caps = capabilitiesFor(null);
        expect(caps.canEditGraph).toBe(true);
        expect(caps.canUseServer).toBe(false);
    });
});
