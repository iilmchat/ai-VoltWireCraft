# VoltWireCraft v0.9.1 — UI Wave 1: Final P1-01 / P1-05 Remediation Report

| Параметр | Значение |
|---|---|
| Документ | `docs/operations/V091_UI_WAVE1_FINAL_P1_REMEDIATION_REPORT.md` |
| Дата | 2026-12-07 |
| Re-audit basis | `V091_UI_WAVE1_P1_REAUDIT.md` (FAIL; P1-01 OPEN, P1-05 PARTIAL) |
| Baseline | `1b3b5eb97bf5534fe5fbe1ba32d81dbf60e09306` |
| Worktree | `C:\Users\Z1\.local\share\opencode\worktree\4bd13f\w2b-channel-safe` |
| Branch | detached `HEAD` |
| Final local HEAD | `1b3b5eb97bf5534fe5fbe1ba32d81dbf60e09306` (коммитов нет) |
| Status | **P1-01 CLOSED / P1-05 CLOSED — READY FOR AGENT 3 RE-AUDIT** |
| Implementation GO | PO выдал в чате; отчёт GO не выдаёт |

> Настоящий отчёт фиксирует только исправления P1-01 и P1-05 в рамках ранее выданного PO Implementation GO. P1-02, P1-03, P1-04, P1-06, P1-07 не переписывались и повторно проверены на регрессию. Commit/push/PR/merge/release/deploy не выполнялись.

---

## 1. Изменённые файлы (delta P1-01/P1-05)

```
apps/web/src/store/editorStore.ts
apps/web/src/store/editorStore.test.ts
apps/web/src/store/editorStore.readonly.test.ts
apps/web/src/lib/projectSession.ts
apps/web/src/lib/projectSession.test.ts
apps/web/src/lib/lighting.test.ts
apps/web/src/lib/sessionReset.test.ts
apps/web/src/lib/trustedLoadBoundary.test.ts
apps/web/src/hooks/useEditorSnapshot.ts
apps/web/src/App.tsx
apps/web/src/components/Header.tsx
apps/web/src/components/FloorPlanEditor.tsx
apps/web/src/components/InspectorPanel.tsx
apps/web/src/components/Palette.tsx
apps/web/src/components/AiAssistantDrawer.tsx
apps/web/src/components/CommentsDrawer.tsx
apps/web/src/components/BillOfMaterialsTable.tsx
apps/web/src/components/Panel3DView.tsx
apps/web/src/components/PanelLayoutEditor.tsx
apps/web/src/components/PanelSelector.tsx
apps/web/src/components/SingleLineDiagramView.tsx
apps/web/src/components/TccCurveChart.tsx
apps/web/src/components/GostDocsPanel.tsx
apps/web/src/components/ProjectsDashboard.tsx
apps/web/src/components/tools/CableRouteTool.tsx
apps/web/src/components/tools/ScaleCalibratorTool.tsx
apps/web/e2e/ui07.spec.ts
apps/web/src/index.css
```

Новых source-файлов и новых зависимостей нет. `package.json`, `pnpm-lock.yaml`, CI, backend/API/DB, Wave 2B и PO-документы в этом delta не изменялись.

---

## 2. P1-01: архитектура до/после

### 2.1. До

- `useEditorStore` был обычным zustand-store; `getState()` возвращал **незамороженный** state-объект с `graph`.
- `graph` был deep-frozen, но можно было заменить саму ссылку: `getState().graph = clone`.
- `TRUSTED_LOAD_TOKEN` был `export const`; `applyTrustedProject(graph, token, meta)` принимал `role/source` от вызывающего.
- Публичный `setState(..., true)` вырезал `graph` и заменял весь state (55→1 ключ).
- 15+ компонентов читали `useEditorStore((s) => s.graph)`.
- `useEditorSnapshot`/`usePublicEditorStore` существовали, но не использовались.

### 2.2. После

- Внутренний store — `createStore` (`zustand/vanilla`) в module-private `runtime`; raw store **не экспортируется**.
- Публичный `useEditorStore` — фасад:
  - `getState()` возвращает **замороженное** публичное состояние без `graph`/`past`/`future`;
  - `subscribe()` отдаёт только публичное состояние;
  - `setState()` **бросает исключение** (включая replace mode);
  - actions остаются доступны, но graph-mutators guarded.
- `getEditorSnapshot()` — deep-clone + deep-freeze; `useEditorSnapshot()` — `useSyncExternalStore`; `usePublicEditorStore()` — allowlist + primitive-only.
- `openProject(selection)` — единственный trusted entry; `applyTrustedProject`/`TRUSTED_LOAD_TOKEN` **удалены**.
- Роль/источник выводятся внутри `openProject` из auth/local repository; UI не передаёт `role/source`.
- `sessionEpoch` инвалидируется на logout/смену пользователя; `applyLoadedGraph` проверяет epoch.
- Read-only усилен: `setEditorReadOnly(false)` не может снять read-only для client; auth-подписка выставляет режим автоматически.
- 17 editorStore-потребителей `graph` переведены на `useEditorSnapshot()`/`getEditorSnapshot()`.

---

## 3. P1-01: закрытые обходы и negative tests

| # | Обход | Закрытие | Negative test | Результат |
|---|---|---|---|---|
| 1 | `getState().graph = clone` | публичное состояние не содержит `graph` и `Object.freeze` | `editorStore.readonly.test`: assignment throws, snapshot graph не изменён | **PASS** |
| 2 | мутация вложенного graph (`node.label`, `graph.name`, `nodes.push`) | graph deep-frozen, snapshot deep-frozen | `editorStore.readonly.test`: mutation throws, store неизменён | **PASS** |
| 3 | мутация history | `past`/`future` не входят в публичное состояние; `canUndo`/`canRedo` primitives | `editorStore.readonly.test`: `'past' in state === false`, `'future' === false` | **PASS** |
| 4 | `setState(next, true)` разрушает store | публичный `setState` всегда throws; raw setter недоступен | `editorStore.readonly.test` + `trustedLoadBoundary.test`: throws, store intact | **PASS** |
| 5 | импорт trusted token | `TRUSTED_LOAD_TOKEN`/`applyTrustedProject` не экспортируются | `trustedLoadBoundary.test`: `in editorStore === false` | **PASS** |
| 6 | прямой trusted load из UI/client | API удалён; только `openProject(selection)` | `trustedLoadBoundary.test` + `editorStore.readonly.test` | **PASS** |
| 7 | client ставит `role: owner`/`source: server` | `openProject` не принимает role/source; demo → auth role, local → record role; client local forbidden | `editorStore.readonly.test`: demo role `client`; local `forbidden`; extra args ignored | **PASS** |
| 8 | повторное применение после logout | `resetSession` инкрементирует `sessionEpoch`; auth-подписка инвалидирует | `editorStore.readonly.test`: local `forbidden`, demo role `null` | **PASS** |
| 9 | старый async callback после logout | trusted load синхронный и перечитывает текущую сессию; epoch-guard для будущих async путей | `editorStore.readonly.test` после logout | **PASS** |
| 10 | смена проекта/пользователя | `openProject` читает текущего user/record; epoch на смену user | `editorStore.readonly.test`: owner-2 не открывает запись owner-1 (`not-found`) | **PASS** |
| 11 | недействительный graph | `ProjectGraphSchema` до apply; local repo quarantines corrupt | `editorStore.readonly.test`: corrupt local → `not-found`, store не изменён | **PASS** |
| 12 | owner-функциональность | guards не блокируют owner/engineer | `editorStore.test` (9 tests) + `editorStore.readonly.test` owner test | **PASS** |

### 3.1. Trusted loading / session invalidation

- `openProject(selection)`:
  - runtime-валидация `ProjectSelection` (`parseProjectSelection`; catalog demo обрабатывается отдельно);
  - server → `deferred-server`;
  - demo → `role = current auth role` (client остаётся client), `source = demo`;
  - local → текущий user обязателен, `client` forbidden, `role = record.role`, `source = local`;
  - graph → `ProjectGraphSchema.safeParse` до изменения state;
  - epoch check перед apply.
- `sessionEpoch` инкрементируется:
  - в `resetSession()` (logout);
  - в auth-подписке при смене `user.id`/`user.role`.
- `TRUSTED_LOAD_TOKEN`/`applyTrustedProject` отсутствуют; строк/singleton, которые можно передать, нет.
- После logout локальный ключ `voltwirecraft.projects.local.v2` не удаляется (P1-06), но старый owner-контекст не применяется.

---

## 4. Судьба raw graph consumers

Переведены на `useEditorSnapshot()`/`getEditorSnapshot()`:

`App.tsx`, `Header.tsx`, `FloorPlanEditor.tsx`, `InspectorPanel.tsx`, `Palette.tsx`, `AiAssistantDrawer.tsx`, `CommentsDrawer.tsx`, `BillOfMaterialsTable.tsx`, `Panel3DView.tsx`, `PanelLayoutEditor.tsx`, `PanelSelector.tsx`, `SingleLineDiagramView.tsx`, `TccCurveChart.tsx`, `GostDocsPanel.tsx`, `ProjectsDashboard.tsx`, `tools/CableRouteTool.tsx`, `tools/ScaleCalibratorTool.tsx`.

- `useEditorSnapshot` используется в 16 файлах; `usePublicEditorStore` — в `Header.tsx` для `canUndo`/`canRedo`.
- `usePublicEditorStore` отклоняет object/array/function результат (`assertPublicSelectorPrimitive`).
- В компонентах не осталось `useEditorStore((s) => s.graph)`/`getState().graph`.
- Оставшиеся `state.graph` относятся к отдельному legacy `useGraphStore`/`graph-store.ts`, не к editorStore.
- Snapshot graph — deep-frozen clone; в props/callbacks не передаётся внутренняя ссылка.

---

## 5. P1-05: touch-target 44×44 (фактические размеры)

CSS: `.tool-panel button, [data-touch-target] { min-height: 44px; min-width: 44px; }`.
Маркированы `[data-touch-target]`: Palette (tool/reset/load), Panel3D (front/reset/material), SingleLine (SVG/PNG/PDF). Tools уже `.tool-panel button`.

Фактические bounding boxes (Playwright, 1440×900):

| Control group | Размеры |
|---|---|
| Palette (7 controls) | **223×44** каждый |
| Panel3D front/reset/material | **95×44**, **89×44**, **70×44** |
| SingleLine SVG/PNG/PDF | **48×44**, **50×44**, **47×44** |
| Tools (`.tool-panel button`) | **88×44** |
| SingleLine disabled export (empty graph) | **≥44×44** (e2e) |

E2E `ui07.spec.ts`:
- измеряет реальные `getBoundingClientRect()` для `[data-touch-target]`;
- проверяет `width ≥ 44` и `height ≥ 44`;
- проверяет отсутствие попарных перекрытий (>1 px);
- проверяет Palette на 1920/1440/1280/1024/768/375;
- проверяет Panel3D/SingleLine на 375;
- проверяет disabled export controls.

---

## 6. Responsive evidence

`responsive.spec.ts` (6 viewports, `/editor`): горизонтальный overflow ≤1 px на 1920/1440/1280/1024/768/375.
`drawers.spec.ts`: Comments/AI на 375 — overflow ≤1 px.
`ui07.spec.ts`: Palette touch targets на всех 6 ширинах; Panel3D/SingleLine на 375.
`theme.spec.ts`: light shell luminance >0.7, dark <0.3.
`a11y.spec.ts`: axe critical = 0.

---

## 7. Регрессия ранее закрытых P1

| P1 | Регрессия | Результат |
|---|---|---|
| **P1-02** client AI/POST | `AiAssistantDrawer.test.tsx` (client disabled, owner enabled); guards не менялись | **CLOSED** |
| **P1-03** drawers | 3 e2e: 375 overflow ≤1, Escape, open/close | **CLOSED** |
| **P1-04** theme/slate | gate 12 files / 0 `slate-*`; light/dark e2e | **CLOSED** |
| **P1-06** logout | `logout.spec.ts`; `sessionReset.test` | **CLOSED** |
| **P1-07** governance | отчёт фиксирует GO/границы; PO docs не менялись | **CLOSED** |

---

## 8. Тестовые команды и фактические результаты

| Команда | Результат | Exit |
|---|---|---|
| `pnpm install --frozen-lockfile` | Lockfile up to date | **0** |
| `pnpm --filter @voltwirecraft/shared test` | 3 files / **27 passed** | **0** |
| `pnpm --filter web test` | 26 files / **138 passed** / 0 failed / 0 skipped | **0** |
| `pnpm --filter web test:ui` | 2 files / **3 passed** | **0** |
| `pnpm --filter web test:e2e` | **28 passed** / 0 failed | **0** |
| `pnpm --filter web test:a11y` | **1 passed** | **0** |
| `pnpm --filter web typecheck` | PASS | **0** |
| `pnpm --filter web lint` | PASS | **0** |
| `pnpm --filter web build` | PASS | **0** |
| `node scripts/check-ui-theme-tokens.mjs` | 12 shell files / 0 `slate-*` | **0** |

E2E breakdown (28): 6 responsive + 3 drawers + 3 theme + 1 keyboard + 13 ui07 + 1 logout + 1 a11y = 28.

`ui07` (13): Panel3D region, SingleLine region, BOM region, tool 44×44, Palette @1920/1440/1280/1024/768/375, SingleLine disabled, Panel3D @375, SingleLine @375.

---

## 9. Остаточные риски (P2/P3, вне P1-01/P1-05)

- **P2 F-04:** resize 1440→375 может оставить обе панели открытыми (overlay); breakpoint-effect не добавлялся в этом scope.
- **P2 F-05:** inline Drawer использует focus trap (Tab циклится); overlay работает корректно.
- **P2 F-06:** axe serious `color-contrast` на части акцентных кнопок/границ; P1-04 (slate/light) закрыт.
- **P2 F-07:** UI-05 residual — v1 migration/quarantine, local CRUD, dirty-confirm openProject, cast catalog ID.
- **P2 F-08:** e2e coverage расширен touch-target/Palette matrix, но visual regression и часть Panel3D/SLD сценариев не покрыты.
- **P3:** CI job `ui` не запускался (push/PR/dispatch запрещены) — **NOT VERIFIED**; независимого PO-артефакта GO нет (GO в чате).
- `useEditorSnapshot` deep-clone graph на каждое изменение — цена N-07; приемлемо для текущего масштаба.
- Public state содержит `backgroundImage` (DOM handle) и frozen clones non-graph полей; graph/history недоступны.

---

## 10. PO scope compliance

- Backend/API/DB, server auth, PRE-AUTH-01, server projects/sync — **не изменялись**.
- Wave 2/3, UI-15, Wave 2B — **не реализовывались**.
- PO Decision Gate/Package/Log — **не изменялись**.
- Production/staging/infrastructure — **не затрагивались**.
- Новые зависимости — **не добавлялись**; package/lock/CI в этом delta не менялись.
- Commit, push, PR, merge, release, tag, deploy, GitHub/GitFlic write-actions — **не выполнялись**.
- Implementation/Production GO настоящим отчётом **не выдаются**.

---

## 11. Контроль документа

| Параметр | Значение |
|---|---|
| Размер | 15 298 B |
| Строк | 231 |
| SHA-256 | см. `V091_UI_WAVE1_FINAL_P1_REMEDIATION_REPORT.sha256` |
