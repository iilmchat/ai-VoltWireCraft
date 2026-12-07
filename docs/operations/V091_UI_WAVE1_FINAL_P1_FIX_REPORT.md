# VoltWireCraft v0.9.1 — UI Wave 1: Final P1 Fix Report

| Параметр | Значение |
|---|---|
| Документ | `docs/operations/V091_UI_WAVE1_FINAL_P1_FIX_REPORT.md` |
| Дата | 2026-12-07 |
| Scope | P1-01 (stale async assemble) + P1-05 (Palette/backdrop) |
| Baseline | `1b3b5eb97bf5534fe5fbe1ba32d81dbf60e09306` |
| Worktree | `C:\Users\Z1\.local\share\opencode\worktree\4bd13f\w2b-channel-safe` |
| Branch | detached `HEAD` |
| Final local HEAD | `1b3b5eb97bf5534fe5fbe1ba32d81dbf60e09306` (коммитов нет) |
| Status | **P1-01 CLOSED / P1-05 CLOSED — READY FOR AGENT 3** |

> Исправлены только два P1. Ранее закрытые P1-02/P1-03/P1-04/P1-06 повторно проверены. Commit/push/PR/merge/release/deploy не выполнялись. Backend/API/DB, server auth, Wave 2/3, UI-15, Wave 2B и PO-документы не изменялись.

---

## 1. Изменённые/созданные файлы

**Изменены:**

```
apps/web/src/components/AiAssistantDrawer.tsx
apps/web/src/components/AiAssistantDrawer.test.tsx
apps/web/src/store/editorStore.ts
apps/web/src/store/editorStore.readonly.test.ts
apps/web/src/components/Palette.tsx
apps/web/src/components/InspectorPanel.tsx
```

**Создан:**

```
apps/web/e2e/palette-overlay.spec.ts
```

Новых зависимостей, изменений package/lock/CI, backend/API/DB, Wave 2B и PO-документов нет.

---

## 2. P1-01 — stale async response после logout

### 2.1. Причина

`AiAssistantDrawer.handleAssemble` после `await apiClient.assemblePanelAsync(...)` безусловно вызывал:

```ts
useEditorStore.getState().setGraph(result.graph);
```

Если logout/смена пользователя/проекта происходили, пока promise был в полёте, continuation применял устаревший graph к уже другой сессии.

### 2.2. Исправление

1. **Epoch на старте операции.** Перед async-операцией фиксируется `getSessionEpoch()`.
2. **Проверка после каждого `await`:**
   - после `resolveProjectIdAsync` (включая создание server project);
   - после `apiClient.assemblePanelAsync`;
   - в `handleAudit` — после audit-запроса;
   - в `sendMessageAsync` — после chat/fallback.
3. **Граница применения результата** — `applyGraphForSession(graph, epoch, statusKey)` в `editorStore.ts`:
   - `ProjectGraphSchema.safeParse` до применения;
   - read-only guard;
   - `epoch === sessionEpoch` (иначе stale, false);
   - атомарный commit;
   - `bumpSessionEpoch()` после применения, чтобы более старые параллельные ответы стали stale.
4. **Инвалидация epoch**:
   - `resetSession` (logout);
   - смена `user.id`/`user.role` (auth-подписка);
   - успешная смена проекта: `openProject`/`setGraph`/`loadDemoProject`/`applyProposedGraph`/`applyGraphForSession`.
5. **Все связанные пути**:
   - `resolveProjectIdAsync(epoch)` не сохраняет `serverProjectId`, если сессия сменилась;
   - `handleAudit` не применяет findings после смены сессии;
   - `sendMessageAsync` не добавляет ответ/proposal после смены сессии;
   - `handleApplyProposal` применяет proposal только с epoch, зафиксированным при получении proposal.

### 2.3. Доказательство (тесты)

`pnpm --filter web test:ui` — **7 passed**, из них 4 stale-теста:

| Тест | Результат |
|---|---|
| Assemble → logout → resolve: graph остаётся очищенным | PASS |
| Assemble → смена пользователя → resolve: результат не применяется | PASS |
| Assemble → смена проекта → resolve: результат не применяется (`OTHER_PROJECT`) | PASS |
| Assemble в актуальной сессии → результат применяется (`ASSEMBLED`) | PASS |

`editorStore.readonly.test.ts`:
- параллельные ответы: первый `applyGraphForSession` → true, второй с той же epoch → **false**, graph остаётся `FIRST`;
- `applyGraphForSession` для client → **false**;
- owner assemble/apply не блокируется.

### 2.4. Остаточный риск

Серверный проект может быть создан до logout (orphan на backend). Отмена/удаление server-side проекта требует backend/API и в этом scope запрещены. Graph/UI-результат не применяется.

---

## 3. P1-05 — backdrop перекрывает Palette на 768/375

### 3.1. Причина

Overlay-контейнер рендерил:

```tsx
<div className="absolute inset-0 bg-black/50" onClick={close} />
<fieldset className="relative z-10 contents"><Palette /></fieldset>
```

`fieldset` с `display: contents` не создаёт box/stacking context; `Palette` `<aside>` был static flex-item, поэтому positioned backdrop (`absolute`) перекрывал его и перехватывал pointer/touch.

### 3.2. Исправление

- `Palette` `<aside>` получил `relative z-10`; теперь он positioned и painting above backdrop.
- `InspectorPanel` `<aside>` также получил `relative z-10` (симметрично для overlay).
- Backdrop сохранён: затемнение и close-on-outside-click работают.
- z-index контейнера overlay (`z-40`) и Drawer (`z-50`) не менялись; другие диалоги не затронуты.

### 3.3. Playwright evidence (`palette-overlay.spec.ts`, 6 passed)

Для 768×1024 и 375×667:
- `document.elementFromPoint()` в центре `tool-select` возвращает элемент **внутри** `#palette-panel`, а не backdrop (`insidePalette=true`, `isBackdrop=false`);
- реальный click по `tool-room` открывает `.tool-panel`;
- click вне Palette (`width-10, height-10`) закрывает `#palette-panel`;
- Palette остаётся доступной для pointer/touch.

### 3.4. Touch-target measurements

Измерено `getBoundingClientRect()` в Playwright:

| Control group | Размеры |
|---|---|
| Palette (7 controls) | **223×44** |
| Panel3D front/reset/material | **95×44**, **89×44**, **70×44** |
| SingleLine SVG/PNG/PDF | **48×44**, **50×44**, **47×44** |
| Tools (`.tool-panel button`) | **88×44** |
| SingleLine disabled export | **≥44×44** |

`ui07.spec.ts` проверяет все `[data-touch-target]` на `width/height ≥ 44` и отсутствие перекрытий; Palette — на 1920/1440/1280/1024/768/375.

---

## 4. Регрессия ранее закрытых P1

| P1 | Проверка | Результат |
|---|---|---|
| **P1-02** client AI/POST | `AiAssistantDrawer.test.tsx`: client audit/chat disabled; owner enabled | **CLOSED** |
| **P1-03** drawers | `drawers.spec.ts`: 375 overflow ≤1, Escape, open/close | **CLOSED** |
| **P1-04** theme/slate | `check-ui-theme-tokens.mjs` 12/0; light/dark e2e | **CLOSED** |
| **P1-06** logout | `logout.spec.ts`; `sessionReset.test` | **CLOSED** |

---

## 5. Команды и результаты

| Команда | Результат | Exit |
|---|---|---|
| `pnpm install --frozen-lockfile` | Lockfile up to date | **0** |
| `pnpm --filter @voltwirecraft/shared test` | 3 files / **27 passed** | **0** |
| `pnpm --filter web test` | 26 files / **140 passed** | **0** |
| `pnpm --filter web test:ui` | 2 files / **7 passed** | **0** |
| `pnpm --filter web test:e2e` | **34 passed** | **0** |
| `pnpm --filter web test:a11y` | **1 passed** | **0** |
| `pnpm --filter web typecheck` | PASS | **0** |
| `pnpm --filter web lint` | PASS | **0** |
| `pnpm --filter web build` | PASS | **0** |
| `node scripts/check-ui-theme-tokens.mjs` | 12 shell files / 0 `slate-*` | **0** |

E2E breakdown (34): 6 responsive + 3 drawers + 3 theme + 1 keyboard + 13 ui07 + 6 palette-overlay + 1 logout + 1 a11y = 34.

---

## 6. Остаточные риски

- Server-side orphan project при logout во время assemble/audit — backend cleanup вне scope.
- P2 из re-audit: resize 1440→375 (overlay panels), inline Drawer focus trap, axe serious contrast, UI-05 v1/CRUD/dirty-confirm/cast — не входили в этот P1-fix.
- CI job `ui` не запускался в GitHub Actions (push/PR/dispatch запрещены) — **NOT VERIFIED**.
- `useEditorSnapshot` deep-clone graph на изменение — цена N-07.
- Нет commit/PR; файлы untracked.

---

## 7. PO scope compliance

- Backend/API/DB, server auth, PRE-AUTH-01, server projects/sync — **не изменялись**.
- Wave 2/3, UI-15, Wave 2B — **не реализовывались**.
- PO Decision Gate/Package/Log — **не изменялись**.
- Новые зависимости, package/lock/CI — **не изменялись**.
- Commit/push/PR/merge/release/tag/deploy и GitHub/GitFlic write-actions — **не выполнялись**.
- Implementation/Production GO настоящим отчётом **не выдаются**.

---

## 8. Контроль документа

| Параметр | Значение |
|---|---|
| Размер | 9 767 B |
| Строк | 200 |
| SHA-256 | см. `V091_UI_WAVE1_FINAL_P1_FIX_REPORT.sha256` |
