// © 2026 RuChating (iilmchat) · VoltWireCraft v0.9.1
/**
 * Локальный репозиторий проектов v2 (UI-05, N-02/N-08).
 *
 * Хранение — `localStorage`, ключ `voltwirecraft.projects.local.v2`.
 * Владение (`ownerId`) — логическая UI-изоляция, НЕ граница безопасности:
 * localStorage и authStore.user.id изменяемы через devtools (AD-05.1).
 */
import { ProjectGraphSchema } from '@voltwirecraft/shared/graph.schema.js';
import type { ProjectGraph } from '@voltwirecraft/shared/graph.schema.js';
import type { StorageLike } from './layoutPersistence.js';
import type { LocalProjectId } from './projectSources.js';

/** Ключ v2. */
export const LOCAL_PROJECTS_KEY = 'voltwirecraft.projects.local.v2';

/** Ключ v1 (только чтение для миграции/карантина). */
export const LOCAL_PROJECTS_V1_KEY = 'voltwirecraft.projects.local.v1';

/** Роль владельца локальной записи. */
export type LocalProjectRole = 'owner' | 'engineer';

/** Локальная запись проекта. */
export interface LocalProjectRecord {
    /** Идентификатор `local-<...>`. */
    readonly localId: LocalProjectId;
    /** Владелец записи (`authStore.user.id`). */
    readonly ownerId: string;
    /** Кто создал запись. */
    readonly createdBy: string;
    /** Область видимости. */
    readonly scope: 'user';
    /** Название проекта. */
    readonly name: string;
    /** Роль владельца. */
    readonly role: LocalProjectRole;
    /** Валидированный граф. */
    readonly graph: ProjectGraph;
    /** ISO-дата создания. */
    readonly createdAt: string;
    /** ISO-дата обновления. */
    readonly updatedAt: string;
}

/** Формат хранилища v2. */
export interface LocalProjectStore {
    /** Версия схемы. */
    readonly schemaVersion: 2;
    /** Все записи (разных пользователей). */
    readonly projects: readonly LocalProjectRecord[];
}

/** Результат загрузки. */
export interface LocalRepositoryLoad {
    /** Записи текущего пользователя. */
    readonly projects: readonly LocalProjectRecord[];
    /** Сколько записей пропущено как повреждённые/чужие/без ownerId. */
    readonly quarantined: number;
}

/** Регулярное выражение локального идентификатора. */
export const LOCAL_PROJECT_ID_PATTERN = /^local-[A-Za-z0-9_-]+$/;

/**
 * Проверить локальный идентификатор.
 * @param value Проверяемое значение.
 * @returns true для `local-<...>`.
 */
export function isLocalProjectId(value: string): boolean {
    return LOCAL_PROJECT_ID_PATTERN.test(value);
}

/** Проверить, что значение — объект. */
function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
}

/**
 * Разрешить целевое хранилище.
 * @param storage Явное хранилище или `undefined`.
 * @returns Хранилище или `null` вне браузера.
 */
function resolveStorage(storage?: StorageLike | null): StorageLike | null {
    if (storage !== undefined) {
        return storage;
    }
    return typeof window === 'undefined' ? null : window.localStorage;
}

/**
 * Разобрать одну запись v2.
 * @param value Непроверенное значение.
 * @param ownerId Ожидаемый владелец.
 * @returns Валидная запись или `null`.
 */
function parseRecord(value: unknown, ownerId: string): LocalProjectRecord | null {
    if (!isRecord(value)) {
        return null;
    }
    const localId = value['localId'];
    const recordOwner = value['ownerId'];
    const createdBy = value['createdBy'];
    const scope = value['scope'];
    const name = value['name'];
    const role = value['role'];
    const createdAt = value['createdAt'];
    const updatedAt = value['updatedAt'];
    if (
        typeof localId !== 'string' || !isLocalProjectId(localId)
        || typeof recordOwner !== 'string' || recordOwner !== ownerId
        || typeof createdBy !== 'string'
        || scope !== 'user'
        || typeof name !== 'string'
        || (role !== 'owner' && role !== 'engineer')
        || typeof createdAt !== 'string'
        || typeof updatedAt !== 'string'
    ) {
        return null;
    }
    const parsedGraph = ProjectGraphSchema.safeParse(value['graph']);
    if (!parsedGraph.success) {
        return null;
    }
    return {
        localId: localId as LocalProjectId,
        ownerId: recordOwner,
        createdBy,
        scope: 'user',
        name,
        role,
        graph: parsedGraph.data,
        createdAt,
        updatedAt,
    };
}

/**
 * Прочитать все записи из localStorage (без фильтра владельца).
 * @param storage Хранилище.
 * @returns Массив записей или пустой массив.
 */
function readStore(storage: StorageLike | null): { records: unknown[]; parsed: boolean } {
    if (storage === null) {
        return { records: [], parsed: false };
    }
    try {
        const raw = storage.getItem(LOCAL_PROJECTS_KEY);
        if (raw === null) {
            return { records: [], parsed: false };
        }
        const value: unknown = JSON.parse(raw);
        if (!isRecord(value) || value['schemaVersion'] !== 2 || !Array.isArray(value['projects'])) {
            return { records: [], parsed: false };
        }
        return { records: value['projects'], parsed: true };
    } catch {
        return { records: [], parsed: false };
    }
}

/**
 * Загрузить локальные проекты текущего пользователя.
 * Повреждённые/чужие/без ownerId записи пропускаются (quarantine).
 * @param ownerId Идентификатор текущего пользователя.
 * @param storage Хранилище; по умолчанию `window.localStorage`.
 * @returns Валидные записи владельца и число пропущенных.
 */
export function loadLocalProjects(ownerId: string, storage?: StorageLike | null): LocalRepositoryLoad {
    if (ownerId.length === 0) {
        return { projects: [], quarantined: 0 };
    }
    const { records } = readStore(resolveStorage(storage));
    let quarantined = 0;
    const projects: LocalProjectRecord[] = [];
    for (const record of records) {
        const parsed = parseRecord(record, ownerId);
        if (parsed === null) {
            quarantined += 1;
            continue;
        }
        projects.push(parsed);
    }
    return { projects, quarantined };
}

/**
 * Записать полный список записей (внутренняя операция).
 * Сохраняет чужие/повреждённые записи байт-в-байт, чтобы не терять данные.
 * @param records Сырые записи.
 * @param storage Хранилище.
 * @returns true при успешной записи.
 */
function writeStore(records: readonly unknown[], storage: StorageLike | null): boolean {
    if (storage === null) {
        return false;
    }
    try {
        const payload: LocalProjectStore = {
            schemaVersion: 2,
            projects: records as readonly LocalProjectRecord[],
        };
        storage.setItem(LOCAL_PROJECTS_KEY, JSON.stringify(payload));
        return true;
    } catch {
        return false;
    }
}

/**
 * Создать локальную запись после валидации графа.
 * @param input Параметры записи.
 * @returns Новая запись (не сохраняется автоматически).
 */
export function createLocalRecord(input: {
    ownerId: string;
    name: string;
    role: LocalProjectRole;
    graph: ProjectGraph;
}): LocalProjectRecord {
    const parsedGraph = ProjectGraphSchema.parse(input.graph);
    const now = new Date().toISOString();
    return {
        localId: `local-${crypto.randomUUID()}`,
        ownerId: input.ownerId,
        createdBy: input.ownerId,
        scope: 'user',
        name: input.name.length > 0 ? input.name : parsedGraph.name,
        role: input.role,
        graph: parsedGraph,
        createdAt: now,
        updatedAt: now,
    };
}

/**
 * Добавить/обновить локальный проект владельца.
 * @param record Запись (ownerId должен совпадать).
 * @param storage Хранилище.
 * @returns true при успешной записи.
 */
export function upsertLocalProject(record: LocalProjectRecord, storage?: StorageLike | null): boolean {
    const target = resolveStorage(storage);
    const { records } = readStore(target);
    const next: unknown[] = [];
    let replaced = false;
    for (const raw of records) {
        const parsed = parseRecord(raw, record.ownerId);
        if (parsed !== null && parsed.localId === record.localId) {
            next.push(record);
            replaced = true;
        } else {
            // Чужие/повреждённые записи сохраняются без изменений.
            next.push(raw);
        }
    }
    if (!replaced) {
        next.push(record);
    }
    return writeStore(next, target);
}

/**
 * Удалить локальный проект владельца.
 * @param ownerId Владелец.
 * @param localId Идентификатор записи.
 * @param storage Хранилище.
 * @returns true, если запись была найдена и хранилище обновлено.
 */
export function deleteLocalProject(
    ownerId: string,
    localId: string,
    storage?: StorageLike | null,
): boolean {
    const target = resolveStorage(storage);
    const { records } = readStore(target);
    let removed = false;
    const next = records.filter((raw) => {
        const parsed = parseRecord(raw, ownerId);
        if (parsed !== null && parsed.localId === localId) {
            removed = true;
            return false;
        }
        return true;
    });
    if (!removed) {
        return false;
    }
    return writeStore(next, target);
}

/**
 * Найти локальный проект владельца.
 * @param ownerId Владелец.
 * @param localId Идентификатор.
 * @param storage Хранилище.
 * @returns Запись или `null`.
 */
export function findLocalProject(
    ownerId: string,
    localId: string,
    storage?: StorageLike | null,
): LocalProjectRecord | null {
    const { projects } = loadLocalProjects(ownerId, storage);
    return projects.find((project) => project.localId === localId) ?? null;
}
