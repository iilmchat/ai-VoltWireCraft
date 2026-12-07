// © 2026 RuChating (iilmchat) · VoltWireCraft v0.9.1
/**
 * Идентичность проекта и источники Wave 1 (UI-05, AD-05).
 *
 * Wave 1 работает только с demo/local. Серверные проекты и серверная
 * авторизация отложены (PO 14.2 C / 14.3 C / 14.3.1 B).
 */
import { UuidSchema } from '@voltwirecraft/shared/graph.schema.js';

/** Идентификатор dashboard-demo: `project-<hex>`. */
export type DemoProjectId = `project-${string}`;

/** Идентификатор локального проекта: `local-<...>`. */
export type LocalProjectId = `local-${string}`;

/** Серверный UUID (строка). */
export type ServerProjectId = string;

/** Выбор проекта без graph/role — UI не передаёт доверенные данные. */
export type ProjectSelection =
    | { readonly kind: 'demo'; readonly demoId: DemoProjectId }
    | { readonly kind: 'local'; readonly localId: LocalProjectId }
    | { readonly kind: 'server'; readonly serverId: ServerProjectId };

/** Описание проекта для dashboard (источник + отображаемое имя). */
export type ProjectRef =
    | { readonly kind: 'demo'; readonly demoId: DemoProjectId; readonly name: string; readonly source: 'demo' }
    | { readonly kind: 'local'; readonly localId: LocalProjectId; readonly name: string; readonly source: 'local' }
    | {
        readonly kind: 'server';
        readonly serverId: ServerProjectId;
        readonly name: string;
        readonly role: string;
        readonly source: 'server';
    };

/** Регулярное выражение dashboard-demo. */
export const DEMO_PROJECT_ID_PATTERN = /^project-[a-f0-9]+$/;

/** Регулярное выражение локального проекта. */
export const LOCAL_PROJECT_ID_PATTERN = /^local-[A-Za-z0-9_-]+$/;

/**
 * Проверить dashboard-demo идентификатор.
 * @param value Значение.
 * @returns true для `project-<hex>`.
 */
export function isDemoProjectId(value: string): value is DemoProjectId {
    return DEMO_PROJECT_ID_PATTERN.test(value);
}

/**
 * Проверить локальный идентификатор.
 * @param value Значение.
 * @returns true для `local-<...>`.
 */
export function isLocalProjectId(value: string): value is LocalProjectId {
    return LOCAL_PROJECT_ID_PATTERN.test(value);
}

/**
 * Проверить серверный UUID.
 * @param value Значение.
 * @returns true для валидного UUID.
 */
export function isServerProjectId(value: string): boolean {
    return UuidSchema.safeParse(value).success;
}

/**
 * Разобрать непроверенный выбор проекта.
 * @param value Значение из UI/URL.
 * @returns Нормализованный выбор или `null`.
 */
export function parseProjectSelection(value: unknown): ProjectSelection | null {
    if (typeof value !== 'object' || value === null) {
        return null;
    }
    const record = value as Record<string, unknown>;
    const kind = record['kind'];
    if (kind === 'demo') {
        const demoId = record['demoId'];
        return typeof demoId === 'string' && isDemoProjectId(demoId) ? { kind, demoId } : null;
    }
    if (kind === 'local') {
        const localId = record['localId'];
        return typeof localId === 'string' && isLocalProjectId(localId) ? { kind, localId } : null;
    }
    if (kind === 'server') {
        const serverId = record['serverId'];
        return typeof serverId === 'string' && isServerProjectId(serverId) ? { kind, serverId } : null;
    }
    return null;
}
