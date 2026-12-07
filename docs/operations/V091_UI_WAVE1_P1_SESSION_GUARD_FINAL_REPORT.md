# VoltWireCraft v0.9.1 — UI Wave 1: P1 Session Guard Final Report

| Параметр | Значение |
|---|---|
| Документ | `docs/operations/V091_UI_WAVE1_P1_SESSION_GUARD_FINAL_REPORT.md` |
| Дата | 2026-12-07 |
| Scope | P1-01: единый epoch-guard для всех async-путей, меняющих graph/background/serverProjectId/session state |
| Baseline | `1b3b5eb97bf5534fe5fbe1ba32d81dbf60e09306` |
| Worktree | `C:\Users\Z1\.local\share\opencode\worktree\4bd13f\w2b-channel-safe` |
| Branch | detached `HEAD` |
| Final local HEAD | `1b3b5eb97bf5534fe5fbe1ba32d81dbf60e09306` (коммитов нет) |
| Status | **P1-01 CLOSED — READY FOR AGENT 3** |

> Исправлен только P1-01. P1-02…P1-06 повторно проверены на регрессию. Backend/API/DB, server auth, Wave 2/3, UI-15, Wave 2B, PO-документы, package/lock/CI не изменялись. Commit/push/PR/merge/release/deploy не выполнялись.

---

## 1. Изменённые/созданные файлы

**Изменены:**

```
apps/web/src/store/editorStore.ts
apps/web/src/store/editorStore.test.ts
apps/web/src/store/editorStore.readonly.test.ts
apps/web/src/components/Header.tsx
apps/web/src/components/AiAssistantDrawer.tsx
apps/web/src/components/AiAssistantDrawer.test.tsx
apps/web/src/components/Palette.tsx
apps/web/src/components/FloorPlanEditor.tsx
apps/web/src/components/InspectorPanel.tsx
apps/web/src/components/GroundingCalculatorPanel.tsx
apps/web/src/lib/lighting.test.ts
apps/web/src/lib/sessionReset.test.ts
apps/web/src/lib/v02Logic.test.ts
```

**Созданы:**

```
apps/web/src/components/Header.test.tsx
apps/web/src/components/Header.server.test.tsx
apps/web/src/components/Palette.test.tsx
```

Новых зависимостей, package/lock/CI, backend/API/DB, Wave 2B и PO-документов нет.

---

## 2. Архитектура единой границы

### 2.1. Проблема

`setGraph`, `setBackground`, `setServerProjectId`, `setBackgroundImage` были публичными и не знали, в какой сессии началась async-операция. После logout/смены пользователя/проекта continuation мог применить старый результат.

### 2.2. SessionGuard

В `editorStore.ts` добавлен единый механизм:

```ts
const guard = beginSessionGuard(); // до первого await
await ...;                        // file.text / api / native open / image / chat
if (!guard.isCurrent()) return;   // после await
guard.applyGraph(graph, status?); // атомарная guarded-запись
```

`SessionGuard`:

- фиксирует `sessionEpoch` в момент создания;
- одноразовый (`consumed`), повторное применение невозможно;
- `isCurrent()` — false после logout/смены user/смены проекта/consume;
- `applyGraph` / `applyProject` — schema validation + read-only + epoch + atomic commit; bump epoch после;
- `applyBackground` — schema validation + read-only + epoch + atomic commit; bump epoch после;
- `applyServerProjectId` / `applyBackgroundImage` — read-only + epoch; без bump (не меняют project identity).

### 2.3. Инвалидация epoch

`sessionEpoch` инкрементируется:

- `resetSession()` (logout);
- auth-подписка при смене `user.id`/`user.role`;
- успешная смена проекта: `openProject`/`applyLoadedGraph`, `applyGraph`/`applyProject`/`applyBackground`, `loadDemoProject`, `applyProposedGraph`.

### 2.4. Удалённые публичные setters

Из `EditorState`/`ACTION_KEYS` удалены:

- `setGraph`;
- `setBackground`;
- `setServerProjectId`;
- `setBackgroundImage`.

Единственный путь применения graph/background/id/image — `SessionGuard`. Прямой вызов публичного setter-а невозможен (undefined). `beginSessionGuard` создаёт guard до await; guard, созданный в старой сессии, после смены epoch возвращает false.

---

## 3. Полный перечень async-путей

### 3.1. Защищены SessionGuard

| Путь | Async | Mutation | Guard |
|---|---|---|---|
| `Header.handleImport` | `file.text()` | graph | `applyGraph` |
| `Header.handleNativeOpen` | `openProjectAsync()` | graph | `applyGraph` |
| `Header.handleCadImport` | `apiClient.importCadAsync` | graph | `applyGraph` |
| `Header.handleSaveServer` | `createProjectAsync` | serverProjectId | `idGuard.applyServerProjectId` |
| `Header.handleLoadServer` | `getProjectAsync` | graph + serverProjectId | `applyProject` |
| `Palette.load` | `loadBackgroundAsync` | background | `applyBackground` |
| `FloorPlanEditor` restore | `restoreBackgroundImageAsync` | backgroundImage | `applyBackgroundImage` |
| `AiAssistantDrawer.resolveProjectIdAsync` | `createProjectAsync` | serverProjectId | `idGuard.applyServerProjectId` |
| `AiAssistantDrawer.handleAssemble` | `assemblePanelAsync` | graph | `applyGraph` |
| `AiAssistantDrawer.handleAudit` | `auditPueAsync` | audit findings | `isCurrent` перед apply |
| `AiAssistantDrawer.sendMessageAsync` | `chatAsync`/local | messages/proposal | `isCurrent` + proposal guard |
| `AiAssistantDrawer.handleApplyProposal` | — | graph | proposal `applyGraph` |
| `InspectorPanel` 3-phase SC | `calculateThreePhaseScAsync` | local result | `isCurrent` перед `setSc3Result` |
| `InspectorPanel` lighting | `calculateLightingAsync` | local result | `isCurrent` перед `setLightingResult` |
| `GroundingCalculatorPanel` | `calculateGroundingAsync` | local result | `isCurrent` перед `setResult` |

### 3.2. Не меняют editor graph/session state

| Путь | Причина |
|---|---|
| `AuthModal.signIn/signUp` | auth flow; logout очищает auth; не graph |
| `Header.handleExport` / `handleNativeSave` | file write + status; graph не меняется |
| `Header.handleCalculate` | calculationStore; P3 residual |
| `ErpExportModal` | external ERP/Bitrix/MoySklad; local UI state |
| `GostDocsPanel` | PDF export; read-only |
| `UpdateBanner` | app update |
| `uiStore.loadCatalogAsync` | catalog cache, не project state |
| `calculationStore.loadShortCircuitAsync` | calculation store; P3 residual |
| `ProjectsDashboard` open/create | `openProject` sync/trusted; local repository |

---

## 4. Исправления по обработчикам

### 4.1. Header

- `handleImport`: guard до `file.text()`, `isCurrent` перед parse/apply; error status только если current.
- `handleNativeOpen`: guard до `openProjectAsync()`, `isCurrent` перед apply.
- `handleCadImport`: guard до `importCadAsync`; stale → без graph/status/error.
- `handleSaveServer`: `guard` для status и отдельный `idGuard` для `serverProjectId`; оба до await.
- `handleLoadServer`: guard до `getProjectAsync`; `applyProject(graph, id)` атомарно.

### 4.2. Palette

- `Palette.load`: guard до `loadBackgroundAsync`; `applyBackground` после; stale → background не меняется, error не показывается.

### 4.3. AI

- `resolveProjectIdAsync(guard)`: `idGuard` до `createProjectAsync`; не сохраняет id при stale.
- `handleAssemble`: `guard` до resolve; checks после каждого await; `applyGraph`.
- `handleAudit`: checks после await; findings не применяются при stale.
- `sendMessageAsync`: checks после chat/fallback; proposal получает `proposalGuardRef`.
- `handleApplyProposal`: применяет proposal только через его guard; stale proposal очищается.
- reject после logout: catch проверяет `guard.isCurrent()`; status не меняется.

### 4.4. Inspector/Grounding

- Локальные расчётные результаты применяются только если `guard.isCurrent()`; stale result не показывается после logout/смены проекта.

---

## 5. Негативные сценарии и результаты

| # | Сценарий | Тест | Результат |
|---|---|---|---|
| 1 | Import → logout → resolve | `Header.test.tsx` | **PASS** |
| 2 | Import → смена пользователя → resolve | `Header.test.tsx` | **PASS** |
| 3 | Import → смена проекта → resolve | `Header.test.tsx` | **PASS** |
| 4 | Native open → logout → resolve | `Header.test.tsx` | **PASS** |
| 5 | CAD import → logout → graph/id | `Header.server.test.tsx` | **PASS** |
| 6 | Server load → logout → graph/id | `Header.server.test.tsx` | **PASS** |
| 6a | Server save → logout → serverProjectId | `Header.server.test.tsx` | **PASS** |
| 7 | Palette load → logout/смена проекта | `Palette.test.tsx` | **PASS** |
| 8 | Assemble → logout → resolve | `AiAssistantDrawer.test.tsx` | **PASS** |
| 9 | Audit → logout → findings | `AiAssistantDrawer.test.tsx` | **PASS** |
| 10 | Chat → logout → reply | `AiAssistantDrawer.test.tsx` | **PASS** |
| 11 | Proposal → смена проекта → apply | `AiAssistantDrawer.test.tsx` | **PASS** |
| 12 | Reject после logout | `AiAssistantDrawer.test.tsx` | **PASS** |
| 13 | Параллельные ответы | `editorStore.readonly.test.ts` | **PASS** (first true, second false) |
| 14 | Актуальные import/native/CAD/owner/background | Header/Palette/AI tests | **PASS** |
| 15 | Прямые публичные setters | `editorStore.readonly.test.ts` | **PASS** (setters undefined; stale guard false) |

---

## 6. Доказательство невозможности обхода

1. `useEditorStore.getState().setGraph` / `setBackground` / `setServerProjectId` / `setBackgroundImage` — **undefined**.
2. `beginSessionGuard()` фиксирует epoch; после `resetSession`/auth change/project switch `isCurrent()` = false, `apply*` = false.
3. Guard одноразовый: повторное применение (parallel/stale) = false.
4. `applyProject` проверяет `ProjectGraphSchema`, read-only и epoch до atomic commit.
5. `applyBackground` проверяет schema/read-only/epoch.
6. `applyServerProjectId`/`applyBackgroundImage` проверяют read-only/epoch.
7. Handler, начавшийся до logout, не может «объявить» новую epoch: он держит старый guard; создать новый guard после await — это новая операция, а не применение старого результата.
8. Epoch инкрементируется на logout, смену user и смену проекта; все незавершённые guards становятся stale.

---

## 7. Регрессия P1-02…P1-06

| P1 | Проверка | Результат |
|---|---|---|
| **P1-02** client AI | `AiAssistantDrawer.test` client audit/chat disabled; owner enabled | **CLOSED** |
| **P1-03** drawers | `drawers.spec.ts`: 375 overflow ≤1, Escape, open/close | **CLOSED** |
| **P1-04** theme/slate | theme gate 12/0; light/dark e2e | **CLOSED** |
| **P1-05** Palette/touch | `palette-overlay.spec.ts` 6 passed; `ui07.spec.ts` 13 passed | **CLOSED** |
| **P1-06** logout | `logout.spec.ts`; `sessionReset.test` | **CLOSED** |

---

## 8. Команды и результаты

| Команда | Результат | Exit |
|---|---|---|
| `pnpm install --frozen-lockfile` | Lockfile up to date | **0** |
| `pnpm --filter @voltwirecraft/shared test` | 3 files / **27 passed** | **0** |
| `pnpm --filter web test` | 26 files / **144 passed** | **0** |
| `pnpm --filter web test:ui` | 5 files / **24 passed** | **0** |
| `pnpm --filter web test:e2e` | **34 passed** | **0** |
| `pnpm --filter web test:a11y` | **1 passed** | **0** |
| `pnpm --filter web typecheck` | PASS | **0** |
| `pnpm --filter web lint` | PASS | **0** |
| `pnpm --filter web build` | PASS | **0** |
| `node scripts/check-ui-theme-tokens.mjs` | 12 shell files / 0 `slate-*` | **0** |

UI 24: Header 6 + Header.server 4 + Palette 3 + AiAssistantDrawer 10 + ConfirmDialog 1.

---

## 9. Остаточные риски

- `calculationStore.shortCircuit` не сбрасывается при logout (P3, вне P1-01).
- Auth flow `AuthModal` async: logout во время sign-in может завершить вход; auth — отдельный flow, не editor graph.
- Server-side orphan project при logout во время CAD/server/assemble (backend cleanup вне scope).
- P2 из предыдущего аудита: resize overlay, inline focus trap, serious axe contrast, UI-05 residual.
- CI job `ui` не запускался в GitHub Actions — **NOT VERIFIED**.
- `useEditorSnapshot` deep-clone graph — цена N-07.
- Commit/PR отсутствуют; файлы untracked.

---

## 10. PO scope compliance

- Backend/API/DB, server auth, PRE-AUTH-01, server projects/sync — **не изменялись**.
- Wave 2/3, UI-15, Wave 2B — **не реализовывались**.
- PO Decision Gate/Package/Log — **не изменялись**.
- Новые зависимости, package/lock/CI — **не изменялись**.
- Commit/push/PR/merge/release/tag/deploy и GitHub/GitFlic write-actions — **не выполнялись**.
- Implementation/Production GO настоящим отчётом **не выдаются**.

---

## 11. Контроль документа

| Параметр | Значение |
|---|---|
| Размер | 13 834 B |
| Строк | 260 |
| SHA-256 | см. `V091_UI_WAVE1_P1_SESSION_GUARD_FINAL_REPORT.sha256` |
