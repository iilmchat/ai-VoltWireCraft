// © 2026 RuChating (iilmchat) · VoltWireCraft v0.9.1
/**
 * Матрица возможностей UI по роли проекта (UI-03, PO 14.4 A).
 *
 * Матрица управляет только интерфейсом и локальными store-действиями.
 * Backend остаётся авторитетным источником ролей; локальная проверка —
 * defense-in-depth, а не замена серверной авторизации.
 */
import type { UserRole } from '../store/authStore.js';

/** Набор разрешений текущей роли. */
export interface Capabilities {
    /** Просмотр графа и навигация. */
    readonly canView: boolean;
    /** Изменение графа и имени проекта. */
    readonly canEditGraph: boolean;
    /** Импорт/экспорт файла проекта. */
    readonly canImport: boolean;
    /** Read-only export (PO 14.4 A). */
    readonly canExport: boolean;
    /** Добавление комментариев (PO 14.4 A). */
    readonly canAddComment: boolean;
    /** Resolve/reopen/delete комментариев. */
    readonly canResolveComment: boolean;
    /** Редактирование demo/local проекта. */
    readonly canEditProject: boolean;
    /** Серверные операции (save/load/CAD). В Wave 1 отложены. */
    readonly canUseServer: boolean;
    /** Сборка щита и применение предложений ИИ. */
    readonly canUseAiMutations: boolean;
}

/** Полный набор для owner/engineer. */
const FULL: Capabilities = {
    canView: true,
    canEditGraph: true,
    canImport: true,
    canExport: true,
    canAddComment: true,
    canResolveComment: true,
    canEditProject: true,
    canUseServer: false,
    canUseAiMutations: true,
};

/** Гость: редактирует только in-memory sandbox, сервер недоступен. */
const GUEST: Capabilities = {
    canView: true,
    canEditGraph: true,
    canImport: true,
    canExport: true,
    canAddComment: true,
    canResolveComment: true,
    canEditProject: true,
    canUseServer: false,
    canUseAiMutations: true,
};

/** Клиент: только просмотр, read-only export и добавление комментариев. */
const CLIENT: Capabilities = {
    canView: true,
    canEditGraph: false,
    canImport: false,
    canExport: true,
    canAddComment: true,
    canResolveComment: false,
    canEditProject: false,
    canUseServer: false,
    canUseAiMutations: false,
};

/**
 * Получить матрицу возможностей для роли.
 * @param role Роль текущего пользователя или `null` для гостя.
 * @returns Набор разрешений.
 */
export function capabilitiesFor(role: UserRole | null): Capabilities {
    if (role === 'client') {
        return CLIENT;
    }
    if (role === null) {
        return GUEST;
    }
    return FULL;
}

/**
 * Проверить, что роль работает в режиме только чтения.
 * @param role Роль текущего пользователя или `null`.
 * @returns true для client.
 */
export function isReadOnlyRole(role: UserRole | null): boolean {
    return role === 'client';
}
