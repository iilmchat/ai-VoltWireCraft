// © 2026 RuChating (iilmchat) · VoltWireCraft v0.9.1
/**
 * Единственная точка открытия проекта (UI-05).
 *
 * `openProject` живёт в editorStore рядом с приватным runtime: UI передаёт
 * только `ProjectSelection` (kind + id), а роль/источник выводятся из
 * auth/local repository. Публичного trusted token/apply-функции нет.
 */
export { openProject } from '../store/editorStore.js';
export type { OpenProjectCode, OpenProjectResult } from '../store/editorStore.js';
