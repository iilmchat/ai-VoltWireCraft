# VoltWireCraft v0.9.1 — UI Wave 1: P1 Remediation Report

| Параметр | Значение |
|---|---|
| Документ | `docs/operations/V091_UI_WAVE1_P1_REMEDIATION_REPORT.md` |
| Дата | 2026-12-07 |
| Audit basis | `V091_UI_WAVE1_IMPLEMENTATION_INDEPENDENT_AUDIT.md` (FAIL / NO-GO; P0=0, P1=7) |
| Baseline | `1b3b5eb97bf5534fe5fbe1ba32d81dbf60e09306` |
| Worktree | `C:\Users\Z1\.local\share\opencode\worktree\4bd13f\w2b-channel-safe` |
| Branch | detached `HEAD` |
| Final local HEAD | `1b3b5eb97bf5534fe5fbe1ba32d81dbf60e09306` (не изменён; коммитов нет) |
| Status | **P1 REMEDIATION COMPLETE — READY FOR AGENT 3 RE-AUDIT** |
| Implementation GO | PO выдал в чате (см. §1); настоящий отчёт не выдаёт GO |

> Настоящий отчёт фиксирует исправления семи P1 и evidence для повторного независимого READ-ONLY аудита. Commit/push/PR/merge/release/deploy не выполнялись. Backend/API/DB, server auth, Wave 2/3, Wave 2B и PO-документы не изменялись.

---

## 1. Governance / Implementation GO (P1-07)

PO явно выдал в чате:

> «Implementation GO для UI Wave 1 — UI-01…UI-07 и UI-17, необходимые тесты, dev-зависимости и отдельный UI CI job».

Границы этого разрешения:

- только UI-01…UI-07 и UI-17;
- необходимые компонентные/интеграционные/регрессионные тесты;
- утверждённый тестовый стек: Vitest, jsdom, Testing Library, Playwright, axe;
- dev-зависимости и отдельный UI CI job в объёме UI-17;
- **не** backend/API/DB, server auth, PRE-AUTH-01, server projects/sync, Wave 2/3, UI-15, Wave 2B, production/staging.

Разрешение выдано **в чате**, а не отдельным изменением PO Decision Gate / Package / Log. Эти документы не изменялись. Если Agent 3 потребует формального обновления PO-документов, это будет отдельный запрос PO.

### 1.1. Dev-зависимости, добавленные по UI-17

| Пакет | Версия | Назначение |
|---|---|---|
| `@testing-library/react` | `^16.3.3` | компонентные тесты |
| `@testing-library/jest-dom` | `^8.0.0` | DOM-матчеры |
| `@testing-library/user-event` | `^14.6.14` | пользовательские события |
| `jsdom` | `^31.0.1` | DOM-окружение `test:ui` |
| `@playwright/test` | `^1.65.2` | responsive/a11y/e2e |
| `@axe-core/playwright` | `^4.14.1` | a11y-проверки |

Иных зависимостей не добавлялось. `pnpm-lock.yaml` обновлён; `pnpm install --frozen-lockfile` проходит.

### 1.2. CI-изменения (UI-17)

- job `ui`: `test:ui` (jsdom), `playwright install --with-deps chromium`, `test:e2e`, upload artifacts;
- step `UI theme token gate`: `node scripts/check-ui-theme-tokens.mjs`;
- job `ui` не запускался в GitHub Actions: push/PR/dispatch запрещены. CI evidence отсутствует до отдельного разрешённого запуска.

---

## 2. Git state и файлы

### 2.1. Git

| Проверка | Результат |
|---|---|
| HEAD | `1b3b5eb…` = baseline |
| Branch | detached `HEAD` |
| Commit/push/PR/merge/release/deploy | **не выполнялись** |
| Staged | нет |
| Backend/API/DB изменения | не обнаружены |
| Wave 2B / PO docs | не изменялись |

### 2.2. Изменённые tracked-файлы (31)

```
.github/workflows/ci.yml
apps/web/index.html
apps/web/package.json
apps/web/src/App.tsx
apps/web/src/components/AiAssistantDrawer.tsx
apps/web/src/components/AuthModal.tsx
apps/web/src/components/BillOfMaterialsTable.tsx
apps/web/src/components/CommentsDrawer.tsx
apps/web/src/components/FloorPlanEditor.tsx
apps/web/src/components/Header.tsx
apps/web/src/components/InspectorPanel.tsx
apps/web/src/components/LandingPage.tsx
apps/web/src/components/Palette.tsx
apps/web/src/components/Panel3DView.tsx
apps/web/src/components/PanelSelector.tsx
apps/web/src/components/ProjectsDashboard.tsx
apps/web/src/components/SingleLineDiagramView.tsx
apps/web/src/components/tools/CableRouteTool.tsx
apps/web/src/components/tools/DevicePlacementTool.tsx
apps/web/src/components/tools/RoomZoneTool.tsx
apps/web/src/components/tools/ScaleCalibratorTool.tsx
apps/web/src/i18n/en.json
apps/web/src/i18n/ru.json
apps/web/src/index.css
apps/web/src/lib/demoProjects.ts
apps/web/src/lib/lighting.test.ts
apps/web/src/store/authStore.ts
apps/web/src/store/commentsStore.ts
apps/web/src/store/editorStore.ts
apps/web/src/store/uiStore.ts
pnpm-lock.yaml
```

### 2.3. Новые файлы (34)

```
apps/web/e2e/a11y.spec.ts
apps/web/e2e/drawers.spec.ts
apps/web/e2e/keyboard.spec.ts
apps/web/e2e/logout.spec.ts
apps/web/e2e/responsive.spec.ts
apps/web/e2e/theme.spec.ts
apps/web/e2e/ui07.spec.ts
apps/web/playwright.config.ts
apps/web/vitest.ui.config.ts
apps/web/src/test/setup.ts
apps/web/src/components/AiAssistantDrawer.test.tsx
apps/web/src/components/ConfirmDialog.tsx
apps/web/src/components/ConfirmDialog.test.tsx
apps/web/src/components/ui/Drawer.tsx
apps/web/src/components/ui/useFocusTrap.ts
apps/web/src/hooks/useBreakpoint.ts
apps/web/src/hooks/useEditorSnapshot.ts
apps/web/src/lib/capabilities.ts
apps/web/src/lib/capabilities.test.ts
apps/web/src/lib/graphImmutability.ts
apps/web/src/lib/layoutPersistence.ts
apps/web/src/lib/layoutPersistence.test.ts
apps/web/src/lib/localProjectRepository.ts
apps/web/src/lib/localProjectRepository.test.ts
apps/web/src/lib/projectSession.ts
apps/web/src/lib/projectSession.test.ts
apps/web/src/lib/projectSources.ts
apps/web/src/lib/projectSources.test.ts
apps/web/src/lib/sessionReset.ts
apps/web/src/lib/sessionReset.test.ts
apps/web/src/lib/trustedLoadBoundary.test.ts
apps/web/src/store/editorStore.readonly.test.ts
apps/web/src/store/uiStore.panels.test.ts
scripts/check-ui-theme-tokens.mjs
```

---

## 3. P1-01…P1-07: finding → исправление → тест → результат

| P1 | Finding | Исправление | Тестовое доказательство | Результат |
|---|---|---|---|---|
| **P1-01** | UI-03/N-07: raw graph мутабелен; публичный `applyLoadedProject` обходит read-only | Граф и history глубоко заморожены; `applyLoadedProject` удалён из публичного store; trusted load `applyTrustedProject(graph, token, meta)` требует приватный токен и валидирует `ProjectGraphSchema`; публичный `setState` не заменяет `graph`; добавлены `EditorSnapshot`, `getEditorSnapshot`, `useEditorSnapshot`, `toPublicEditorState`, revision/cache; `viewport` вне revision (R8-01) | `editorStore.readonly.test.ts` (6 tests): direct mutation бросает и не меняет store; `applyLoadedProject` undefined; `setState({graph})` игнорируется; forged token → false; trusted token → true; snapshot frozen; viewport identity stable, graph identity меняется; `toPublicEditorState` без graph/history. `trustedLoadBoundary.test.ts`: только `projectSession` импортирует trusted API | **PASS (unit)** |
| **P1-02** | UI-03: client AI audit/chat инициирует `POST /projects` | `handleAudit`, `sendMessageAsync`, `resolveProjectIdAsync` проверяют `canUseAiMutations`; audit/chat/assemble disabled для client; server buttons скрыты; `setServerProjectId` guarded | `capabilities.test.ts` (client: `canUseAiMutations=false`); `AiAssistantDrawer.test.tsx` (client: audit/chat disabled; owner: audit enabled); read-only matrix | **PASS (unit/component)** |
| **P1-03** | UI-02: AI/Comments inline `w-96`/`w-80`; overflow 640/704 на 375 px | Добавлен `Drawer` primitive: inline на ≥1440, off-canvas overlay на <1440; `max-w-md`/`max-w-sm`, `w-full`, backdrop, Escape, focus trap, возврат фокуса; `aria-modal` только в overlay; focus trap стабилизирован | `drawers.spec.ts`: Comments/AI open на 375 → overflow ≤1; Escape закрывает; другой drawer открывается; `uiStore.panels.test.ts`: взаимоисключение | **PASS (e2e)** |
| **P1-04** | UI-06: light theme shell тёмный; 281 `slate-*`; нет slate-gate | 10 shell-файлов переведены на M3-токены (`bg-background`, `bg-surface-container*`, `text-on-surface*`, `border-outline*`); корневой `.app-shell` использует `bg-background`; CSS-override сломанный same-element selector удалён; добавлен `scripts/check-ui-theme-tokens.mjs` + CI step; light/dark e2e | `check-ui-theme-tokens.mjs`: 12 файлов, 0 `slate-*`, exit 0; `theme.spec.ts`: light shell luminance >0.7, dark <0.3, toggle меняет `data-theme` | **PASS (gate/e2e)** |
| **P1-05** | UI-07: Panel3D/SingleLine/BOM/tools не покрыты keyboard/focus/touch | Panel3D: focusable region, arrows orbit, `+/-` zoom, `0` reset; SingleLine: focusable scroll-region, arrows scroll/scroll, `+/-` zoom, `0` reset; BOM: focusable region + keyboard row selection (Enter/Space); tools: `min 44×44`; plan canvas сохраняет arrows/+-/0/touch/pinch | `ui07.spec.ts`: Panel3D/SLD/BOM focusable; keyboard handlers не ломают focus; tool button ≥44×44. Pinch реализован, но **не автоматизирован** (см. §9) | **PASS с оговоркой по pinch** |
| **P1-06** | UI-04/14.1 C: logout оставляет cloud projects/invites | `authStore.signOut` очищает `projects` и `invites` и persist; `resetSession` сбрасывает graph/comments/ui и `activeProjectRole`/`activeProjectSource`; local repository не затрагивается; cloud не отображается | `sessionReset.test.ts`: cloud projects/invites очищены; re-auth возвращает пустые cloud-списки; `logout.spec.ts`: localStorage после logout — `user=null`, `projects=[]`, `invites=[]`, local key сохранён | **PASS (unit/e2e)** |
| **P1-07** | Governance: в PO-документах GO NOT ISSUED / deps/CI NOT APPROVED | Настоящий отчёт фиксирует GO из чата и его границы; PO-документы не изменялись; перечислены dev-deps и CI-изменения | §1–§1.2 | **PASS (governance evidence)** |

---

## 4. Client read-only: подробное доказательство

1. **Внутренний граф недоступен для мутации через публичный API.** После каждого commit/load граф клонируется и глубоко замораживается (`freezeGraph`). `useEditorStore.getState().graph` — deep-frozen; `graph.name = …` и `graph.nodes[0].label = …` бросают TypeError, store не меняется.
2. **History тоже frozen.** `past`/`future` замораживаются в `commitGraph`/`undo`/`redo`/`resetSession`; мутация массива не проходит.
3. **Публичный trusted-load удалён.** `useEditorStore.getState().applyLoadedProject === undefined`. Единственный путь — `applyTrustedProject(graph, TRUSTED_LOAD_TOKEN, meta)` в `projectSession.ts`; без токена вызов возвращает `false`.
4. **Публичный `setState` не заменяет graph.** Попытка `useEditorStore.setState({ graph: clone })` игнорируется; store сохраняет прежний graph.
5. **Snapshot API.** `getEditorSnapshot()` возвращает deep-clone + deep-freeze `EditorSnapshot`; мутация snapshot не меняет store. Идентичность стабильна при viewport-only update; graph update создаёт новый snapshot/revision (R8-01).
6. **Public state allowlist.** `toPublicEditorState` содержит только `statusKey`, `canUndo`, `canRedo`, `serverProjectId`, `activeProjectRole`, `activeProjectSource`, selection IDs; `graph`/`past`/`future` отсутствуют.
7. **Store actions.** `addNode`, `moveNode`, `updateNode`, `updateRoom`, `updateEdge`, `deleteSelected`, `setProjectName`, `setGraph`, `undo`, `redo`, `loadDemoProject`, `applyProposedGraph`, `setBackground`, `calibrateScale`, `finishRoom`, cable mutations — no-op в read-only. `setServerProjectId` — no-op.
8. **AI/cloud.** Client не может запустить audit/chat/assemble; `resolveProjectIdAsync` отклоняет client до `apiClient.createProjectAsync`; server project creation из UI недоступно.
9. **Trusted-load boundary test.** `trustedLoadBoundary.test.ts` статически проверяет, что `applyTrustedProject`/`TRUSTED_LOAD_TOKEN` импортирует только `lib/projectSession.ts`.
10. **Owner functionality.** Существующие 128 unit-тестов и demo/e2e сценарии проходят; owner/engineer редактируют граф, undo/redo, demo-edit, импорт/экспорт.

Остаточная оговорка: `useEditorStore.getState().graph` остаётся публичным **read-only** (deep-frozen) объектом; sanctioned read path — `useEditorSnapshot`/`getEditorSnapshot`. Мутировать его нельзя, но полностью скрыть `graph` из raw store API потребовало бы более крупного рефакторинга компонентов (вне минимального P1-исправления).

---

## 5. Responsive matrix

Проверено e2e (`responsive.spec.ts`, `drawers.spec.ts`) на `/editor`:

| Viewport | Horizontal overflow (closed) | Comments open | AI open |
|---|---|---|---|
| 1920 | ≤1 px | — | — |
| 1440 | ≤1 px | — | — |
| 1280 | ≤1 px | — | — |
| 1024 | ≤1 px | — | — |
| 768 | ≤1 px | — | — |
| 375 | ≤1 px | ≤1 px | ≤1 px |

Palette/Inspector: responsive defaults на старте/persistence; resize больше не перезаписывает пользовательский выбор (F-08). Drawers: off-canvas overlay <1440, full-width `max-w-*`, без горизонтального scroll.

---

## 6. Light/dark theme

- Shell-файлы (App, Header, Palette, Inspector, AI/Comments, Panel3D, AuthModal, ProjectsDashboard, PanelSelector, index.css, theme-m3.css) — **0 вхождений `slate-*`**, gate exit 0.
- Light theme: `.app-shell` background luminance >0.7 (e2e); dark theme <0.3 (e2e).
- `theme-color`/`data-theme`/pre-paint bootstrap сохранены.
- Переключение темы e2e проходит; light/dark shell согласованы.
- **Остаточный риск:** axe всё ещё фиксирует `serious` color-contrast на части акцентных кнопок/границ (например, `bg-emerald-600`, accent borders). P1-04 (slate/light shell/gate) закрыт; полный contrast hardening — P2 F-12, вне минимального P1.

---

## 7. Keyboard/touch evidence

- **Plan canvas:** focusable `role="region"`, arrows pan, `+/-` zoom, `0` fit, Escape cancel, Delete guarded; touch one-finger pan/two-finger pinch, `touch-action:none`, `onTouchCancel`.
- **Panel3D:** focusable region; arrows orbit, `+/-` zoom, `0` reset; existing pointer orbit + on-screen front/reset/material controls; e2e keyboard.
- **SingleLine:** focusable scroll-region; arrows scroll, `+/-` zoom, `0` reset; e2e keyboard.
- **BOM:** focusable region; rows `tabIndex=0`, `role=button`, Enter/Space select; e2e focusability.
- **Tools:** primary controls ≥44×44 (CSS `.tool-panel button`).
- **Не проверено автоматически:** pinch на физических iOS/Android, ручной device checklist, CDP `Input.dispatchTouchEvent`. Pinch реализован, но **PASS по pinch не заявляется**.

---

## 8. Logout / cloud / local evidence

- `authStore.signOut`: `user=null`, `projects=[]`, `invites=[]`, persist.
- `resetSession`: editor reset, comments clear/close, ui drawer/audit reset, `activeProjectRole=null`, `activeProjectSource=null`.
- `logout.spec.ts`: seed owner + cloud project + invite + sentinel local key → logout → auth storage `user=null`, `projects=[]`, `invites=[]`; local key value unchanged.
- `sessionReset.test.ts`: cloud data cleared; local repository not touched; repeated `signInAsync` returns empty cloud lists.
- Cloud projects не отображаются в dashboard Wave 1 (только Local/Demo, Server deferred).

---

## 9. Unverified scenarios и остаточные риски

1. **Pinch** на планшете/телефоне не проверен автоматически и ручным device checklist; PASS не заявляется.
2. **axe serious contrast** (accent buttons/borders) остаётся; P2 F-12 не закрыт полностью.
3. **Visual regression/screenshots** light/dark не добавлены.
4. **UI-05 P2:** v1 migration/quarantine, local CRUD/rename/delete, dirty-confirm перед openProject (F-10/F-14) не расширялись — вне минимального P1.
5. `useEditorStore.getState().graph` остаётся публичным deep-frozen read-only; полное сокрытие raw `graph` потребовало бы более широкого рефакторинга.
6. **CI job `ui` не запускался** в GitHub Actions (push/PR запрещены); локальные эквивалентные команды зелёные, Ubuntu/Playwright artifacts не подтверждены.
7. **Нет commit/PR:** файлы untracked; для воспроизводимости повторного аудита потребуется отдельно разрешённый commit/push ветки `ui-wave1`.

---

## 10. Тестовые команды и фактические результаты

| Команда | Результат | Exit |
|---|---|---|
| `pnpm install --frozen-lockfile` | Lockfile up to date | **0** |
| `pnpm --filter @voltwirecraft/shared test` | 3 files / **27 passed** / 0 failed / 0 skipped | **0** |
| `pnpm --filter web test` | 26 files / **128 passed** / 0 failed / 0 skipped | **0** |
| `pnpm --filter web test:ui` | 2 files / **3 passed** / 0 failed | **0** |
| `pnpm --filter web test:e2e` | **19 passed** / 0 failed | **0** |
| `pnpm --filter web test:a11y` | **1 passed** (входит в e2e) | **0** |
| `pnpm --filter web typecheck` | `tsc --noEmit` без ошибок | **0** |
| `pnpm --filter web lint` | `eslint src` без ошибок | **0** |
| `pnpm --filter web build` | build успешен | **0** |
| `node scripts/check-ui-theme-tokens.mjs` | 12 shell files, 0 `slate-*` | **0** |

E2E breakdown (19): 6 responsive + 3 drawers + 3 theme + 1 keyboard plan + 4 ui07 + 1 logout + 1 a11y = 19.

---

## 11. Подтверждение PO-границ

- Backend/API/DB, server auth, PRE-AUTH-01, server projects/sync — **не изменялись**.
- Wave 2/3, UI-15, Wave 2B — **не реализовывались**.
- PO Decision Gate / Package / Log — **не изменялись**.
- Production/staging/infrastructure — **не затрагивались**.
- Новые зависимости — только утверждённый UI-17-стек.
- GitHub/GitFlic write-actions, commit, push, PR, merge, release, tag, deploy — **не выполнялись**.
- Implementation/Production GO настоящим отчётом **не выдаются**.

---

## 12. Контроль документа

| Параметр | Значение |
|---|---|
| Размер | 20 258 B |
| Строк | 274 |
| SHA-256 | см. `V091_UI_WAVE1_P1_REMEDIATION_REPORT.sha256` (самореферентный хеш не встраивается в тело) |
