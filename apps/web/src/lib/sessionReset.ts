// © 2026 RuChating (iilmchat) · VoltWireCraft v0.9.1
/**
 * Полный сброс сессии при выходе (UI-04, PO 14.1 C).
 *
 * Очищает auth/editor/comments/ui. Локальные demo-проекты живут в отдельном
 * репозитории `voltwirecraft.projects.local.v2` и не затрагиваются.
 */
import { useAuthStore } from '../store/authStore.js';
import { setCommentResolveLocked, useCommentsStore } from '../store/commentsStore.js';
import { setEditorReadOnly, useEditorStore } from '../store/editorStore.js';
import { useUiStore } from '../store/uiStore.js';

/**
 * Сбросить пользовательскую сессию, сохранив только разрешённые локальные demo.
 */
export function resetSession(): void {
    setEditorReadOnly(false);
    setCommentResolveLocked(false);
    useEditorStore.getState().resetSession();
    useCommentsStore.getState().resetSession();
    useUiStore.getState().resetSession();
    useAuthStore.getState().signOut();
}
