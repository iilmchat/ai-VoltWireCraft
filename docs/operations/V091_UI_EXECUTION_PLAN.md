# VoltWireCraft v0.9.1 — UI Execution Plan

| Параметр | Значение |
|---|---|
| Revision | **8** (устранение R7-01…R7-03 аудита Revision 7) |
| R8-01 | **APPLIED IN PLAN (planning level)**: `viewport` удалён из `snapshotRevision`; добавлены viewport-only identity и graph-content invalidation tests; tests 30/31 — future checks, not implemented |
| Статус | **DRAFT REVISION 8 / R8-01 APPLIED / NOT APPROVED / NO CODE CHANGES** |
| Репозиторий | `iilmchat/ai-VoltWireCraft` |
| Baseline | **`1b3b5eb97bf5534fe5fbe1ba32d81dbf60e09306`** |
| Дата | 2026-12-04 |
| Исходный UI-аудит | `V091_UI_INDEPENDENT_AUDIT.md`; 34 331 B / 463 / `2967CCCBDBB6CD4A64900813669776BBE95887745D7F201710691E850401BF72` |
| Аудит Revision 1 | `V091_UI_EXECUTION_PLAN_INDEPENDENT_AUDIT.md`; 57 899 B / 670 / `12328A2BF7517BCB4FA2CCC231B4EB2B70A88ECD300BC0304195F9364479040A` |
| Аудит Revision 2 | `V091_UI_EXECUTION_PLAN_REV2_INDEPENDENT_AUDIT.md`; 41 418 B / 495 / `BE428FCED8492514C9C0A2FFE03C7251B0A0D6C6D7ED6FAC2E804AB52BD9C413` |
| Аудит Revision 3 | `V091_UI_EXECUTION_PLAN_REV3_INDEPENDENT_AUDIT.md`; 33 282 B / 458 / `708C3A84A84BEFF63FF183D9C44E46331C1F57F02BB5103DC302C86E35ECE354` |
| Аудит Revision 4 | `V091_UI_EXECUTION_PLAN_REV4_INDEPENDENT_AUDIT.md`; 21 185 B / 313 / `F95788944D3ACF117FD623C9F6381A41E8406E147E9B05C33DF746B0FF8BABAA` |
| Аудит Revision 5 | `V091_UI_EXECUTION_PLAN_REV5_INDEPENDENT_AUDIT.md`; 27 726 B / 448 / `DC6807F34F941D0951AC229BE55C7CC3ECE1E0197A2D4D41F29B219734D048F3` |
| Аудит Revision 6 | `V091_UI_EXECUTION_PLAN_REV6_INDEPENDENT_AUDIT.md`; 22 414 B / 456 / `59F277240E9844AE6B7643D8A37A823D9829DC2EC35F7B51E772266F75947FB2` |
| Аудит Revision 7 | `V091_UI_EXECUTION_PLAN_REV7_INDEPENDENT_AUDIT.md`; 20 515 B / 399 / `E85B714962018981CEF7B7169CB7F87846EF9E1A2E76EA6626CC5B552BF04FE3` |
| Вердикт аудита Revision 7 | **PASS WITH FINDINGS (условный)**; R7-01…R7-03 обязательны |
| Production GO | **НЕ ВЫДАН**; план не является GO/NO-GO |

> Настоящая Revision 8 исправляет R7-01…R7-03, сохраняет все 21 задачу UI-01…UI-21, приоритеты, связь с исходным UI-аудитом и шесть PO-вопросов. Документ не изменяет код, CSS, i18n, тесты, `package.json`, lock-файлы, API/backend или инфраструктуру. Зависимости не устанавливались. UI Wave 1 не утверждена к реализации.

---

## 1. Baseline, источники и контрольные суммы

### 1.1. Проверка baseline

| Проверка | Факт |
|---|---|
| Repository HEAD | `1b3b5eb97bf5534fe5fbe1ba32d81dbf60e09306` |
| Baseline | Совпадает с HEAD |
| `git diff 1b3b5eb..HEAD -- apps/web/src` | Пусто; UI-исходники baseline-идентичны |
| План Revision 3 | 85 577 B / 1 118 / `E5BDC36A08AE6580A091B8B9C86413F1A2C2FF5120B31CBAB826C8CE24CDC501` |
| План Revision 4 | 98 244 B / 1 230 / `811FC42645648B3F80B2BCF33163147152E9123FF34C822791590EF86CE22324` |
| План Revision 5 | 108 137 B / 1 314 / `A5D530332FF21C6749B30BAC670AD6CC40EB01DCD7ABEE88AA01F6701253EE7B` |
| План Revision 6 | 117 692 B / 1 369 / `896AE0A50F3DDC7B094F9425AB43A23A663F6E291DC899D39D8DF132289E1757` |
| План Revision 7 | 124 144 B / 1 418 / `1E264AF91464D43AD20AE5B369CCAB8D4DD0106BA81565EB80A245B0300AF5F3` |
| Аудит Revision 1 | 57 899 B / 670 / `12328A2BF7517BCB4FA2CCC231B4EB2B70A88ECD300BC0304195F9364479040A` |
| Аудит Revision 2 | 41 418 B / 495 / `BE428FCED8492514C9C0A2FFE03C7251B0A0D6C6D7ED6FAC2E804AB52BD9C413` |
| Аудит Revision 3 | 33 282 B / 458 / `708C3A84A84BEFF63FF183D9C44E46331C1F57F02BB5103DC302C86E35ECE354` |
| Аудит Revision 4 | 21 185 B / 313 / `F95788944D3ACF117FD623C9F6381A41E8406E147E9B05C33DF746B0FF8BABAA` |
| Аудит Revision 5 | 27 726 B / 448 / `DC6807F34F941D0951AC229BE55C7CC3ECE1E0197A2D4D41F29B219734D048F3` |
| Аудит Revision 6 | 22 414 B / 456 / `59F277240E9844AE6B7643D8A37A823D9829DC2EC35F7B51E772266F75947FB2` |
| Аудит Revision 7 | 20 515 B / 399 / `E85B714962018981CEF7B7169CB7F87846EF9E1A2E76EA6626CC5B552BF04FE3` |

### 1.2. Изученные источники

- `apps/web/src/App.tsx`
- `apps/web/src/components/Header.tsx`
- `apps/web/src/components/Palette.tsx`
- `apps/web/src/components/InspectorPanel.tsx`
- `apps/web/src/components/FloorPlanEditor.tsx`
- `apps/web/src/components/PanelLayoutEditor.tsx`
- `apps/web/src/components/Panel3DView.tsx`
- `apps/web/src/components/AiAssistantDrawer.tsx`
- `apps/web/src/components/CommentsDrawer.tsx`
- `apps/web/src/components/AuthModal.tsx`
- `apps/web/src/components/ProjectsDashboard.tsx`
- `apps/web/src/components/PanelSelector.tsx`
- `apps/web/src/components/SingleLineDiagramView.tsx`
- `apps/web/src/components/BillOfMaterialsTable.tsx`
- `apps/web/src/components/DeviceNode.tsx`
- `apps/web/src/components/tools/*`
- `apps/web/src/store/uiStore.ts`
- `apps/web/src/store/authStore.ts`
- `apps/web/src/store/editorStore.ts`
- `apps/web/src/store/commentsStore.ts`
- `apps/web/src/lib/theme.ts`
- `apps/web/src/lib/apiClient.ts`
- `apps/web/src/lib/persistence.ts`
- `apps/web/src/styles/theme-m3.css`
- `apps/web/src/index.css`
- `apps/web/src/i18n/index.ts`, `ru.json`, `en.json`
- `apps/web/index.html`
- `apps/web/vite.config.ts`
- `apps/web/package.json`
- backend evidence: `project-access.guard.ts`, `project-policy.service.ts`, `projects.controller.ts` (роли уже проверяются backend; см. §11)

### 1.3. Ограничения

- Аудит плана статический; runtime-поведение, реальные браузеры и устройства не проверялись.
- Auth transport в web-клиенте фактически отсутствует; это не «реализовано», а отдельная предпосылка.
- Backend уже проверяет роли; проблема не в отсутствии backend-политики, а в отсутствии web-auth интеграции.
- Точные визуальные/touch результаты требуют execution-аудита после реализации.

### 1.4. R8-01 — ограничение доказательности

R8-01 проверен **по содержанию и SHA текущей версии плана**. Исторический diff относительно предыдущей версии независимо **не подтверждён**: предыдущая версия отсутствовала в проверяемом worktree, все три документа (план, Package, Log) — **untracked**, `git diff --stat` пуст.

- R8-01 **закрыт на уровне планирования**: `viewport` исключён из `snapshotRevision`/public `EditorSnapshot`; viewport-only identity и graph-content invalidation tests сформулированы.
- Тесты **30/31 описаны как будущие проверки**; они **не реализованы и не пройдены**.
- R8-01 **нельзя** представлять как реализованное или протестированное изменение исходного кода.
- Отсутствующая предыдущая версия плана не реконструировалась; проверенного diff нет.

---

## 2. Резюме аудита и цели Revision 8

### 2.1. Исходный UI-аудит

**0 P0 / 7 P1 / 10 P2 / 4 P3.** UI не готова к приёмке UI Wave 1. Все 7 P1 сохраняются в Wave 1.

### 2.2. Аудит Revision 7

**PASS WITH FINDINGS (условный).** R6-01 raw-state/closure исправлен; открыты R7-01…R7-03:

- **R7-01 (P1):** `PublicEditorState` содержит `activeView`/`themeMode`/`activePanelId`, которые живут в `uiStore`; `toPublicEditorState(raw)` не может их получить, импорт `uiStore` создаёт цикл.
- **R7-02 (P2):** `snapshotRevision`/cache не покрывают uiStore-поля; смешение двух stores.
- **R7-03 (P3):** нет per-field source/absence теста PublicEditorState.

### 2.3. Что меняет Revision 8

- **R7-01:** `activeView`/`themeMode`/`activePanelId` удалены из `PublicEditorState`; читаются через `useUiStore`; `editorRuntime`/`editorStore` не импортируют `uiStore`; allowlist только editorStore.
- **R7-02:** editorStore owns `editorSnapshotRevision`/cache; uiStore has own selectors/subscriptions; no shared revision/cache.
- **R7-03:** для каждого PublicEditorState поля указан источник; добавлены source/absence/import-cycle tests; ui fields/readOnly/forbidden absent.

### 2.4. Перепроверка F-01–F-20 / M-01–M-06 / R-01–R-09 / N-01–N-09

- **F-01–F-20:** 19 fully resolved; F-04 residual закрывается R7-01/R7-03.
- **M-01–M-06:** 5 resolved; M-04 residual закрывается R7-01.
- **R-01–R-09:** R-01 residual закрывается R7-01/R7-03; остальные closed.
- **N-01–N-09:** сохранены; N-07/N-08 усилены R6/R7.

---

## 3. Объём, допущения и non-goals

### 3.1. Входит

- Все 7 P1: UI-01…UI-07.
- Все 10 P2: UI-08…UI-17.
- Все 4 P3: UI-18…UI-21.
- Тестовая стратегия, критерии, зависимости, риски, порядок.
- Сохранение бренда и M3-токенов.

### 3.2. Не входит

- Изменение API/backend/БД/расчётного ядра/инфраструктуры Wave 2B.
- Backend session/CORS/CSRF/auth-endpoints изменения — отдельный PO scope (PRE-AUTH-01), не текущий UI scope.
- Новая брендовая концепция.
- Production/staging, release/deploy, C0, Issues/PR, секреты.
- Установка зависимостей и изменение конфигурации в рамках подготовки плана.

### 3.3. Ключевые допущения

- Backend уже проверяет роли через `ProjectPolicyService`/`ProjectAccessGuard`; web-клиент не передаёт auth.
- `apiClient` не добавляет `Authorization`; `setAuthTransport` в web-коде не вызывается.
- Dashboard **demo** projects have `project-<hex>` IDs; **local** projects have `local-<uuid>` IDs; server projects have UUIDs. Static catalog `DEMO_PROJECTS` uses `DemoCatalogId`.
- `ProjectDto` не содержит роль; server-role берётся из `authStore.projects` (или будущего session API), не из UI.
- Серверные проекты создаются через `apiClient.createProjectAsync`, но не синхронизируются в `authStore.projects`.
- `editorStore.setGraph` вызывает `commitGraph`; trusted load не должен быть публичным store-action и не должен блокироваться read-only guard.
- `App.tsx` оборачивает Palette/Inspector в `fieldset disabled`; close/toggle должны быть вне disabled-области.
- `loadDemoProject` в baseline вызывает `commitGraph`; для demo-open нужен отдельный trusted read-only path.
- Local repository — отдельное хранилище `voltwirecraft.projects.local.v2` (v1 — migration input); не путать с `authStore.projects` (demo/server).

---

## 4. Реестр задач

| ID | Приоритет | Волна | Задача | Зависимости / порядок |
|---|---|---|---|---|
| UI-01 | P1 | Wave 1 | Адаптивность Palette/Inspector, скрытие/восстановление панелей | W1-01; без UI-09 |
| UI-02 | P1 | Wave 1 | AI/Comments: предотвращение сжатия Canvas | UI-01; W1-02 |
| UI-03 | P1 | Wave 1 | Роль `client`: read-only, comments, trusted load | UI-05; W1-04; PO comments/export |
| UI-04 | P1 | Wave 1 | Кнопка выхода + полный session reset | UI-01/02; W1-05; PO decision |
| UI-05 | P1 | Wave 1 | Открытие demo/local/server проекта | UI-01; W1-03; PRE-AUTH для server |
| UI-06 | P1 | Wave 1 | Светлая/тёмная тема shell + slate-gate | UI-01…UI-05; W1-06 |
| UI-07 | P1 | Wave 1 | Touch/pinch и keyboard Canvas | UI-03/UI-06; W1-07 |
| UI-17 | P2 | Wave 1 (test enabler) | Компонентные, browser и accessibility тесты | W1-00 / сквозная |
| UI-08 | P2 | Wave 2 | Mobile Header/nav | UI-01, UI-06 |
| UI-09 | P2 | Wave 2 | Полная persistence layout v1→v2 | UI-01; расширяет Wave 1 key |
| UI-10 | P2 | Wave 2 | Dialog primitive: focus trap/Escape/restore | UI-02/UI-13 |
| UI-11 | P2 | Wave 2 | ProjectsDashboard labels/error/loading | UI-10 |
| UI-12 | P2 | Wave 2 | AI/Comments ARIA/focus/aria-live | UI-02/UI-10 |
| UI-13 | P2 | Wave 2 | System-wide focus/contrast hardening | UI-06; не prerequisite для UI-06 |
| UI-14 | P2 | Wave 2 | Responsive tool overlays | UI-01 |
| UI-16 | P2 | Wave 2 | BOM keyboard selection | UI-13 |
| UI-15 | P2 | Wave 3 (conditional) | i18n hardcoded RU / `lang=ru` | UI-06; PO approval |
| UI-18 | P3 | Wave 3 | SingleLineDiagram theme | UI-06 |
| UI-19 | P3 | Wave 3 | DeviceNode labels/colors | UI-06/UI-15 |
| UI-20 | P3 | Wave 3 | Nav/demo ARIA | UI-10 |
| UI-21 | P3 | Wave 3 | AuthModal semantics | UI-10 |

**Итого:** 21 задача; 7 P1 + 10 P2 + 4 P3. UI-17 — P2 test enabler в Wave 1. UI-15 — P2, размещён в Wave 3 **условно**, с обязательным PO approval и fallback в Wave 2.

---

## 5. UI Wave 1

### 5.1. Границы и безопасный порядок

**Входит:** UI-01…UI-07 + UI-17.
**Не входит:** UI-08…UI-16, UI-18…UI-21.
**Правило:** никакая Wave 1-задача не зависит от Wave 2. UI-06 не параллелится с задачами, меняющими те же shell-файлы.

| Порядок | Задача | Зависит от | Параллельно |
|---|---|---|---|
| W1-00 | UI-17 harness skeleton | — | UI-01 |
| W1-01 | UI-01 layout + minimal panel persistence | W1-00 | — |
| W1-02 | UI-02 Drawer coordination | UI-01 | — |
| W1-03 | UI-05 project source/open | UI-01; PRE-AUTH для server | — |
| W1-04 | UI-03 read-only + trusted load | UI-05 | — |
| W1-05 | UI-04 logout/confirm | UI-01/02; PO decision | — |
| W1-06 | UI-06 theme shell | UI-01…UI-05 | — |
| W1-07 | UI-07 touch/keyboard | UI-03/UI-06 | — |
| W1-08 | Full regression/a11y/e2e | W1-01…W1-07 | — |

**Единственная безопасная параллель:** UI-17 skeleton и UI-01 на старте. UI-06 — отдельный последовательный PR после UI-01…UI-05. UI-07 — после UI-06.

### 5.2. UI-01 — адаптивность Palette/Inspector

| Поле | Значение |
|---|---|
| ID аудита | `UI-01` |
| Приоритет | **P1** |
| Волна | UI Wave 1 |
| Файлы/компоненты | `App.tsx`, `Header.tsx`, `Palette.tsx`, `InspectorPanel.tsx`, `uiStore.ts`, новый `lib/layoutPersistence.ts` (минимальный), `hooks/useBreakpoint.ts`, `index.css` |
| Техническое решение | Добавить `paletteOpen`/`inspectorOpen`; toggle-кнопки в Header (`aria-pressed`, `aria-controls`); breakpoints; overlay/off-canvas; `main` `min-w-[320px]`; close/backdrop/toggle **вне** `fieldset disabled`; `ResizeObserver` guard <1 px; **минимальная persistence панелей в Wave 1**: `voltwirecraft.layout.panels.v1` только для `paletteOpen`/`inspectorOpen`; UI-09 позже расширяет key до activeView/drawer/viewport |
| Wave 1 persistence schema | Full key `voltwirecraft.layout.panels.v1`; payload `{ schemaVersion: 1, paletteOpen: boolean, inspectorOpen: boolean }`; читать только этот key; отсутствие/повреждение → responsive defaults; неизвестный `schemaVersion` → defaults без throw; запись после изменения toggle |
| Responsive defaults | ≥1440: palette=true, inspector=true; 1024–1439: palette=true, inspector=false; 768–1023: palette=false, inspector=false; <768: palette=false, inspector=false. Persisted state применяется только в том же breakpoint-классе; на <1024 persisted `true` не открывает overlay автоматически — mobile default wins |
| Зависимости | UI-17 для тестов; **не зависит от UI-09**; UI-08 позже владеет mobile Header/menu |
| Риск регрессии | Konva size/координаты, fieldset, persisted overlay на mobile, конфликт с UI-08 |
| Критерий приёмки | На 1024/768/375 нет horizontal body/main scroll; canvas ≥320 px при закрытых overlay; overlay только user-invoked, dismissible, закрытие восстанавливает canvas; панели скрываются/восстанавливаются; состояние панелей сохраняется после reload; client может закрыть панель |
| Тесты | Component: defaults/precedence/persist/fieldset close; Playwright: 6 viewports, body/main overflow, canvas rect, overlay open/close, reload; Header ownership smoke |
| Порядок | W1-01 |

### 5.3. UI-02 — AI/Comments не сжимают Canvas

| Поле | Значение |
|---|---|
| ID аудита | `UI-02` |
| Приоритет | **P1** |
| Волна | UI Wave 1 |
| Файлы/компоненты | `App.tsx`, `AiAssistantDrawer.tsx`, `CommentsDrawer.tsx`, `uiStore.ts`, `commentsStore.ts`, новый `components/ui/Drawer.tsx`, `components/ui/useFocusTrap.ts` |
| Техническое решение | Единый `drawer: 'none' | 'ai' | 'comments'`; открытие второй закрывает/перекрывает первую; ≥1440 одна inline-панель; <1440 overlay; <768 bottom sheet; `Drawer` — **единственный owner** overlay/focus/Escape/backdrop; UI-10 позже расширяет тот же primitive (Dialog использует `useFocusTrap`), не переписывая Drawer; миграция `commentsStore.drawerOpen` в shell-layout с совместимым селектором на один релиз |
| Зависимости | UI-01; UI-10 использует тот же primitive, но не блокирует UI-02 |
| Риск регрессии | Потеря контекста, z-index, focus, двойной owner Drawer |
| Критерий приёмки | При 1280/1024/768 вторая панель закрывает/перекрывает первую; main сохраняет min-width; обе inline одновременно невозможны; focus возвращается; commentsStore миграция протестирована |
| Тесты | Component: mutual exclusion/close/focus; Playwright: AI+Comments sequence/Escape/backdrop; migration test `commentsStore.drawerOpen`; visual snapshots |
| Порядок | W1-02 |

### 5.4. UI-03 — роль `client`: read-only + trusted load

| Поле | Значение |
|---|---|
| ID аудита | `UI-03` |
| Приоритет | **P1** |
| Волна | UI Wave 1 |
| Файлы/компоненты | `App.tsx`, `Header.tsx`, `Palette.tsx`, `InspectorPanel.tsx`, `FloorPlanEditor.tsx`, `PanelLayoutEditor.tsx`, `AiAssistantDrawer.tsx`, `CommentsDrawer.tsx`, `ProjectsDashboard.tsx`, `editorStore.ts`, `editorRuntime.ts`, `hooks/useEditorSnapshot.ts`, `commentsStore.ts`, `authStore.ts`, `lib/capabilities.ts` |
| Техническое решение | Capability matrix; `activeProjectRole`/`effectiveRole`; `readOnly` в UI; **trusted load только через module-private `projectSession.openProject(selection)`**; `ProjectSelection` не содержит graph/role; `applyLoadedProject` не экспортируется; `commitGraph`/user-mutators guarded; **demo-open** (`ProjectRef.kind='demo'`, read-only, разрешён client) отделён от **demo-edit** (`openDemoCatalog`/Header menu, только owner/engineer); **R6-01/N-07:** `useEditorStore` selector получает только `toPublicEditorState(raw)` (allowlisted primitives), raw state никогда; public `EditorSnapshot` deep-cloned+deep-frozen, commands не возвращают graph refs; client может открыть/просмотреть проект, pan/zoom/select; не может менять граф/имя/save/import/demo-edit/CAD/AI assemble; comments — PO decision; export — PO decision; close/toggle вне `fieldset disabled`; backend уже проверяет роли, UI не заменяет auth |
| Comments policy | Client может **просматривать** comments; добавление/редактирование/разрешение — по PO-варианту 14.4. UI-03 обязан скрыть/disable add/resolve согласно выбору; `CommentsDrawer`/`commentsStore` входят в acceptance. Resolve/reopen для client запрещены во всех вариантах |
| Зависимости | UI-05 (доверенный `openProject`); UI-01/02 (overlay close); PO decisions по export/comments |
| Риск регрессии | Блокировка owner/engineer; client не может открыть demo; direct trusted-load bypass; comments policy; fieldset close |
| Критерий приёмки | Client открывает разрешённый demo/local/server проект и видит граф; не может мутировать/загрузить произвольный graph; **snapshot/selector/openProject result deep-frozen, mutation не меняет store/history**; no `PUT`; owner/engineer не заблокированы; demo-edit недоступен client; comments/export соответствуют PO; client закрывает панели |
| Тесты | Store: **negative direct load** (client не может вызвать private loader/передать произвольный graph); **N-07 snapshot/selector mutation matrix** (nodes/rooms/edges/name/nested/array/selector/getEditorSnapshot/openProject/command returns); trusted load vs guarded edit; demo-open vs demo-edit для client/owner/engineer; comments variant; export variant; Playwright client open/edit attempts/no PUT; fieldset close |
| Порядок | W1-04 |

#### 5.4.1. Graph mutation guard (N-03)

Guard применяется к **каждому** пути изменения graph:

| Путь | Guard | Client test |
|---|---|---|
| `setGraph` | guarded user command; trusted load not public | no-op, graph unchanged |
| `commitGraph` | central guard (defense-in-depth) | no-op |
| `undo` | explicit guard; no history change | no-op |
| `redo` | explicit guard; no history change | no-op |
| `loadDemoProject` (demo-edit) | explicit guard; demo-open uses trusted load, not this | denied |
| `applyProposedGraph` (AI apply) | explicit guard | denied |
| `setBackground` | explicit guard | denied |
| `setProjectName` | explicit guard | denied |
| `addRoomVertex`/`updateNode`/`deleteNode`/device/cable/room mutators | commit path guard | denied |
| `openProject` | trusted load; **not** a user mutation; validates schema/role | allowed read-only |

**Tests:** client denied on every row; owner/engineer allowed on every row; store graph/history unchanged for denied; no `PUT`; direct `editorCommands` call cannot bypass. `undo`/`redo` global keyboard handler must call guarded command, not raw store.

### 5.5. UI-04 — выход из аккаунта

| Поле | Значение |
|---|---|
| ID аудита | `UI-04` |
| Приоритет | **P1** |
| Волна | UI Wave 1 |
| Файлы/компоненты | `Header.tsx`, `ProjectsDashboard.tsx`, `authStore.ts`, `editorStore.ts`, `uiStore.ts`, `commentsStore.ts`, `App.tsx`, `components/ui/ConfirmDialog.tsx` (на базе `useFocusTrap` из UI-02) |
| Техническое решение | Account menu: Dashboard / Sign out; dirty-confirm; `signOut()` + **полный session reset**: `user`, `projects`/`invites` (PO variant), `activeProjectRole=null`, `serverProjectId=null`, current graph → empty/guest, active project/source → none, selection/undo/redo/background → reset, `commentsStore` clear/close, `uiStore.activePanelId/auditIssues/drawer/gostPanelOpen` reset; layout visibility может сохраняться, но не данные; web → `/`, desktop → explicit guest editor; focus return; отдельный PR, без UI-10 |
| Зависимости | UI-01/02 (focus trap); **не зависит от UI-05**; PO decision по projects/invites/local demo |
| Риск регрессии | Потеря локальных данных; stale graph/role/serverProjectId; comments leakage; неверный route |
| Критерий приёмки | Logout доступен мышью/клавиатурой; confirm при dirty; **нет stale graph/role/serverProjectId/comments**; projects/invites/local demo — согласно PO-варианту §14.1; landing/guest; desktop behavior specified |
| Тесты | Component: menu/confirm/signOut variants; store reset assertions для всех перечисленных полей; Playwright login→logout→landing/guest; localStorage; comments cleared; no previous graph |
| Порядок | W1-05 |

### 5.6. UI-05 — открытие выбранного проекта

| Поле | Значение |
|---|---|
| ID аудита | `UI-05` |
| Приоритет | **P1** |
| Волна | UI Wave 1 |
| Файлы/компоненты | `App.tsx`, `Header.tsx`, `LandingPage.tsx`, `ProjectsDashboard.tsx`, `authStore.ts`, `editorStore.ts`, `editorRuntime.ts`, `lib/demoProjects.ts`, `lib/projectSession.ts`, `apiClient.ts`, типы `ProjectSelection`/`ProjectRef`, tests `demoProjects.test.ts` |
| Типы | Existing `DemoProjectId` в `demoProjects.ts` переименовать/алиасить в `DemoCatalogId` (studio-230v…); **новый** `DemoProjectId = \`project-${string}\`` — **только dashboard demo**; `LocalProjectId = \`local-${string}\`` — **только local**; `ServerProjectId = Uuid` — только server; `ProjectSelection = demo/local/server` **без graph/role**; `ProjectRef = {kind:'demo';demoId;name;source:'demo'} \| {kind:'local';localId;name;source:'local'} \| {kind:'server';serverId;name;role;source:'server'}`. Server role — только из `authStore.projects`/session, не из UI. Runtime validators: demo regex `^project-[a-f0-9]+$`, local regex `^local-[A-Za-z0-9_-]+$`, server `UuidSchema`. |
| Техническое решение | `projectSession.openProject(selection)` — единственный публичный вход; он разрешает данные из trusted sources: demo/local repository, server API при PRE-AUTH; private `applyLoadedProject` не экспортируется; UI не передаёт graph/role. Dashboard badges `Demo/Local/Server`; server-проекты, созданные Header, синхронизируются в `authStore.projects`; server-open допускается только при наличии записи с role; при отсутствии auth/role — explicit error, **не имитировать успех**; 401/403/404/500 видны; title → graph name canonical; dirty-confirm |
| Источник роли | `authStore.projects[].role` (ответ auth transport) — единственный источник UI-role для server; `ProjectDto` роли не содержит. Нет записи/роли → fail-closed, server-open отклонён; stale/contradictory role → 403/refresh, не default edit; backend остаётся авторитетным |
| Validation | **`ProjectGraphSchema.parse` обязателен для demo/local/server до `applyLoadedProject`**; проверить `name/title`, ID, role/serverId; invalid/partial/corrupt graph → error, store не меняется; local record — schema+ownership; server DTO — schema; no raw graph from UI |
| Зависимости | UI-01; PRE-AUTH-01 для real server; UI-03 использует `openProject`; PO decisions §14.2/§14.3 |
| Риск регрессии | Неверный проект; 401/403; demo/local/server confusion; unknown role; title mismatch; потеря несохранённого графа |
| Критерий приёмки | Demo/local открываются без UUID; server открывается **только при PRE-AUTH и известной роли**; иначе explicit deferred/error, no fake success; ID/название/граф соответствуют; title/graph name согласованы; 401/403/404/500 видны; server-проект появляется в dashboard после sync; role unknown → no edit/open error |
| Тесты | Matrix: demo/local/server/missing/404/500/401/403; regex/UUID validators; **project-`<hex>` → demo**; local-`<uuid>` → local; title mismatch; unknown/stale role; dirty confirm; mock API contract; Playwright mocked auth |
| Порядок | W1-03 |

#### 5.6.1. Local project repository (N-02/N-08)

| Поле | Значение |
|---|---|
| Storage | `localStorage` key **`voltwirecraft.projects.local.v2`** (minimal; size guard). v1 key `voltwirecraft.projects.local.v1` is read-only migration input. Если graph превышает safe quota — explicit error, no partial write. |
| Schema | `{ schemaVersion: 2, projects: LocalProjectRecord[] }`; `LocalProjectRecord = { localId: LocalProjectId; ownerId: string; createdBy: string; scope: 'user'; name: string; role: 'owner' \| 'engineer'; graph: ProjectGraph; createdAt: string; updatedAt: string }`. |
| Ownership | `ownerId` = `authStore.user.id` на момент создания; `createdBy` = тот же id/аудит; Read/Update/Delete разрешены только если `ownerId === currentUser.id`. Другой пользователь не видит/не открывает чужие local records **через UI**. Это **логическая UI-изоляция, не security boundary**: `localStorage`/`ownerId`/`authStore.user.id` изменяемы через devtools; см. AD-05.1. `client` не получает edit/own local проекта. |
| Guest sandbox | Guest sandbox — **отдельное in-memory состояние**, **не** `LocalProjectRecord`, не пишется в local repository, не получает роль owner/engineer и не видит user local records. При logout/смене пользователя sandbox очищается; server role не переносится в local/guest. Если PO позже разрешит guest persistence — отдельный key/namespace, не смешивать с user local. |
| Create | Только аутентифицированный owner/engineer; `ownerId`/`createdBy` обязательны; source graph — current validated graph или empty; `ProjectGraphSchema.parse` до write; add to dashboard Local list только для owner. Guest создаёт только sandbox, не LocalProjectRecord. |
| Read | Parse v2 schema; validate each record with `ProjectGraphSchema`; invalid/corrupt/missing owner/duplicate conflict → quarantine/skip with explicit status, no throw; ownership check before return. |
| Trust | Local repository trusted only after schema + ownership validation; `openProject({kind:'local',localId})` reads it; UI never passes graph. |
| Dashboard | Merge `authStore.projects` (demo/server) + **current user's** local records; badges `Demo/Local/Server`; guest sandbox отдельно; no ID mixing. |
| Legacy/migration | v1 records without `ownerId` → **quarantine/hidden**, no auto-assignment to current user. v1 `project-<hex>` are **demo**, not local: open via demo repository/empty graph with `needsContent`; do not convert to `local-...` and do not claim content. `DemoCatalogId` (studio-230v…) — static catalog, not `ProjectRef`. |
| Tests | owner/guest/other user matrix; create/read/update/delete; ownerId mismatch; missing owner; corrupt; duplicate/conflict; quota; logout/change user; guest sandbox isolation; v1→v2 migration/quarantine; demo/local separation; legacy `project-<hex>` → demo; local regex; no cast. |

#### 5.6.2. Rename `DemoProjectId` → `DemoCatalogId` (N-05/N-09)

| Поле | Значение |
|---|---|
| Files | `apps/web/src/lib/demoProjects.ts`, `apps/web/src/components/LandingPage.tsx`, `apps/web/src/components/Header.tsx`, `apps/web/src/App.tsx`, `apps/web/src/store/editorStore.ts`, `apps/web/src/lib/demoProjects.test.ts` (и любые call sites) |
| Change | Existing static catalog union `DemoProjectId` (studio-230v…) → `DemoCatalogId`; `DEMO_PROJECTS`/`getDemoByGraphId`/`openDemoCatalog` use `DemoCatalogId`. New `DemoProjectId = \`project-${string}\`` is only dashboard demo. |
| Call sites | `Header` demo menu, `LandingPage` onLoadDemo, `App.openDemo`, `editorStore.loadDemoProject` (edit), tests; typecheck all. |
| Tests | `demoProjects.test.ts` catalog IDs; Landing demo open; Header demo menu; no old catalog `DemoProjectId`; typecheck green. |

### 5.7. UI-06 — светлая/тёмная тема shell

| Поле | Значение |
|---|---|
| ID аудита | `UI-06` |
| Приоритет | **P1** |
| Волна | UI Wave 1 |
| Файлы/компоненты | `App.tsx`, `Header.tsx`, `Palette.tsx`, `InspectorPanel.tsx`, `AiAssistantDrawer.tsx`, `CommentsDrawer.tsx`, `Panel3DView.tsx`, `AuthModal.tsx`, `ProjectsDashboard.tsx`, `PanelSelector.tsx`, `index.css`, `theme-m3.css`, `index.html`, `lib/theme.ts`; proposed `scripts/check-ui-theme-tokens.mjs` (не добавляется сейчас) |
| Границы | **Только shell и shared primitives.** `SingleLineDiagramView`, `DeviceNode`, `BillOfMaterialsTable`, `tools/*` — UI-18/UI-19/UI-16/UI-14; UI-06 задаёт токены, но не переписывает их специфику |
| Техническое решение | Заменить hardcoded `slate-*` в shell на M3-роли; сохранить seed primary/tertiary и логотип; `data-theme`/`color-scheme`/`theme-color`; pre-paint bootstrap в `index.html`; **UI-06 сам владеет contrast/focus baseline для мигрируемых shell-компонентов**: normal text ≥4.5:1, visible `focus-visible`, disabled/error/selected; UI-13 Wave 2 — system-wide hardening остальных компонентов, **не prerequisite для UI-06**; **slate-gate**: proposed Node script сканирует только shell-файлы, запрещает `slate-*` вне allowlist, печатает file:line и exit 1 |
| Slate-gate scope | Сканировать: `App.tsx`, `Header.tsx`, `Palette.tsx`, `InspectorPanel.tsx`, `AiAssistantDrawer.tsx`, `CommentsDrawer.tsx`, `Panel3DView.tsx`, `AuthModal.tsx`, `ProjectsDashboard.tsx`, `PanelSelector.tsx`, `index.css`, `theme-m3.css`; **allowlist**: `lib/theme.ts`, `DeviceNode.tsx`, `SingleLineDiagramView.tsx`, `BillOfMaterialsTable.tsx`, `tools/*`, brand assets; `theme-m3.css` hex не считать `slate-*`; не сканировать i18n/docs/tests; CI: `node scripts/check-ui-theme-tokens.mjs` → 0 matches; fixture с `bg-slate-900` должен падать, allowlisted file — проходить |
| Зависимости | UI-01…UI-05; UI-13 не блокирует UI-06; slate-gate script требует PO approval на tooling, но может быть описан без установки пакетов |
| Риск регрессии | Контраст, визуальные regressions, конфликт с shell-задачами, ложные срабатывания gate |
| Критерий приёмки | Shell/панели/модалки/Panel3D согласованно меняют light/dark; normal text ≥4.5:1; focus visible на migrated controls; тема сохраняется; **slate-gate PASS на shell; 0 `slate-*` вне allowlist**; SingleLine/DeviceNode/BOM/tools не входят в этот PR |
| Тесты | Component theme/state; Playwright screenshots light/dark/system; axe на shell/modals; visual diff; gate fixture (positive/negative/allowlist) |
| Порядок | W1-06 |

### 5.8. UI-07 — touch/pinch и keyboard Canvas

| Поле | Значение |
|---|---|
| ID аудита | `UI-07` |
| Приоритет | **P1** |
| Волна | UI Wave 1 |
| Файлы/компоненты | `FloorPlanEditor.tsx`, `Panel3DView.tsx`, `SingleLineDiagramView.tsx` (только keyboard/focus wrapper), `Palette.tsx`, `InspectorPanel.tsx`, `tools/*`, новый `lib/canvasGestures.ts`, `index.css` |
| Техническое решение | Pointer/touch: один палец pan, два пальца pinch, `touch-action:none`, `pointercancel`; wheel zoom; focusable canvas (`tabIndex=0`, `role="region"`, `aria-label`, instructions); keyboard arrows pan, `+/-` zoom, `0` fit, `Escape` cancel, `Delete` delete with undo; drawing/add via accessible forms/buttons; Panel3D keyboard orbit/zoom + on-screen controls; SingleLine focus/scroll/zoom; client read-only pan/zoom only |
| Зависимости | UI-03 read-only; UI-06 (files overlap; UI-07 after UI-06) |
| Риск регрессии | Konva gesture conflicts, accidental edits, browser differences |
| Критерий приёмки | Pan/zoom/core actions доступны touch и keyboard; keyboard-only выполняет core actions; no accidental mutations; primary controls ≥44×44; read-only works |
| Тесты | **Pinch:** Chromium-only CDP `Input.dispatchTouchEvent` (mark Chromium-only) + component pointer events with two pointerIds + manual device checklist (iOS Safari/Android Chrome). **Не использовать** `page.touchscreen` для pinch. Keyboard Playwright; visual |
| Порядок | W1-07 |

### 5.9. UI-17 — тестовая инфраструктура

| Поле | Значение |
|---|---|
| ID аудита | `UI-17` |
| Приоритет | **P2** (Wave 1 test enabler) |
| Волна | UI Wave 1 |
| Файлы/компоненты | `apps/web/vite.config.ts`, новый `apps/web/vitest.ui.config.ts`, `apps/web/src/test/setup.ts`, `apps/web/playwright.config.ts`, `apps/web/e2e/*`, `apps/web/package.json`, `.github/workflows/ci.yml` |
| Техническое решение | Node-тесты остаются `test`; UI-компонентные — отдельный `test:ui` (`jsdom`, `*.test.tsx`); Playwright `test:e2e`; axe `test:a11y`; `playwright install --with-deps` в Linux CI; artifacts; API mock contract; `test:ui` **не заменяет** `test` |
| Зависимости | PO approval на dev dependencies/CI |
| Риск регрессии | CI time/flakiness, lockfile, snapshots |
| Критерий приёмки | `test`, `test:ui`, `test:e2e`, `test:a11y` разделены и зелёные; CI на Ubuntu устанавливает browsers; artifacts доступны |
| Тесты | Harness self-smoke; один component/e2e/a11y тест |
| Порядок | W1-00 |

### 5.10. Безопасная последовательность Wave 1

1. W1-00 UI-17 skeleton.
2. W1-01 UI-01 layout + minimal panel persistence.
3. W1-02 UI-02 Drawer.
4. W1-03 UI-05 project source/open (server path blocked until PRE-AUTH).
5. W1-04 UI-03 read-only + trusted load.
6. W1-05 UI-04 logout/confirm.
7. W1-06 UI-06 theme shell.
8. W1-07 UI-07 touch/keyboard.
9. W1-08 full regression/a11y/e2e.

**Параллельно:** только UI-17 skeleton с UI-01. UI-06 и UI-07 — последовательно. Это устраняет M-05/F-05.

---

## 6. UI Wave 2

### 6.1. Границы и порядок

**Входит:** UI-08, UI-09, UI-10, UI-11, UI-12, UI-13, UI-14, UI-16.
**Не входит:** UI-15 (Wave 3 conditional), UI-18…UI-21.

| Порядок | Задача | Зависимости |
|---|---|---|
| W2-01 | UI-08 Header mobile | UI-01/UI-06; UI-01 owns panel toggles, UI-08 owns Header/nav |
| W2-02 | UI-13 system-wide focus/contrast | UI-06; не prerequisite для UI-06 |
| W2-03 | UI-10 Dialog primitive | UI-02 (shared `useFocusTrap`), UI-13 |
| W2-04 | UI-11 Dashboard labels/errors | UI-10 |
| W2-05 | UI-12 AI/Comments ARIA | UI-02/UI-10 |
| W2-06 | UI-14 tool overlays | UI-01 |
| W2-07 | UI-09 full layout persistence | UI-01; extends Wave 1 `layout.panels.v1` |
| W2-08 | UI-16 BOM keyboard | UI-13 |

### 6.2. UI-08 — mobile Header/nav

| Поле | Значение |
|---|---|
| ID аудита | `UI-08` |
| Приоритет | **P2** |
| Волна | UI Wave 2 |
| Файлы/компоненты | `Header.tsx`, `App.tsx` nav, `PanelSelector.tsx`, `components/ui/Menu.tsx` |
| Техническое решение | UI-08 — единственный owner mobile Header/nav; UI-01 только предоставляет panel-toggle controls; <768 mobile menu/toolbar; 768–1023 overflow/compact; tabs overflow/menu; secondary actions в menu; ≤2 строки или menu |
| Зависимости | UI-01/UI-06 |
| Риск регрессии | Дублирование toggle, скрытие действий |
| Критерий приёмки | 768/375 Header ≤2 строки или menu (измерять `getBoundingClientRect`); tabs доступны; UI-01 toggles не дублируются |
| Тесты | Playwright 768/375, menu, keyboard; visual |
| Порядок | W2-01 |

### 6.3. UI-09 — полная persistence layout

| Поле | Значение |
|---|---|
| ID аудита | `UI-09` |
| Приоритет | **P2** |
| Волна | UI Wave 2 |
| Файлы/компоненты | `uiStore.ts`, `editorStore.ts`, `lib/layoutPersistence.ts`, `App.tsx` |
| Техническое решение | Full key `voltwirecraft.layout.v2`; payload `{ schemaVersion: 2, panels: { paletteOpen, inspectorOpen }, activeView, drawer, viewport: { x, y, scale } }`; **read order**: valid v2 → use; else valid v1 → migrate to v2 and write v2; both present → v2 wins; v1 read-only for one release then remove; corrupted/unknown version → defaults, no throw; reset removes v1+v2; no auto-open drawer from persisted state |
| Зависимости | UI-01 (минимальная persistence уже в Wave 1) |
| Риск регрессии | Corrupt/stale state, migration, dual keys |
| Критерий приёмки | Reload сохраняет panels/view/zoom; v1→v2 migration; v2 wins over v1; reset; corrupted/unknown safe; no auto-overlay |
| Тесты | Unit: v1 valid, v2 valid, both, corrupted v1/v2, unknown version, reset, idempotent migration; Playwright reload |
| Порядок | W2-07 |

### 6.4. UI-10 — Dialog primitive

| Поле | Значение |
|---|---|
| ID аудита | `UI-10` |
| Приоритет | **P2** |
| Волна | UI Wave 2 |
| Файлы/компоненты | `AuthModal.tsx`, `ProjectsDashboard.tsx`, `Header.tsx` demo, `InspectorPanel.tsx` TCC, `GostDocsPanel.tsx`, `ErpExportModal.tsx`, `UpdateBanner.tsx`, `components/ui/Dialog.tsx`, shared `useFocusTrap` |
| Техническое решение | UI-02 уже создал `Drawer`/`useFocusTrap`; UI-10 создаёт `Dialog` на том же primitive, не переписывая Drawer; `aria-labelledby`, focus trap, Escape, restore, scroll lock; TCC role |
| Зависимости | UI-02, UI-13 |
| Риск регрессии | Focus/scroll lock, nested modal |
| Критерий приёмки | Tab trapped; Escape closes; focus restore; body lock; один focus-trap primitive |
| Тесты | Component focus/Escape/restore; Playwright Auth/Dashboard/Demo/TCC; axe |
| Порядок | W2-03 |

### 6.5. UI-11 — ProjectsDashboard labels/error/loading

| Поле | Значение |
|---|---|
| ID аудита | `UI-11` |
| Приоритет | **P2** |
| Волна | UI Wave 2 |
| Файлы/компоненты | `ProjectsDashboard.tsx`, `authStore.ts` |
| Техническое решение | Labels; error/loading; `aria-busy`; disabled; focus error; preserve inputs; explicit demo/server source badge |
| Зависимости | UI-10 |
| Риск регрессии | Error handling/duplicate submit |
| Критерий приёмки | Labels; error announced; busy; no duplicate submit; source badge |
| Тесты | Component labels/error/busy; Playwright |
| Порядок | W2-04 |

### 6.6. UI-12 — AI/Comments ARIA/focus

| Поле | Значение |
|---|---|
| ID аудита | `UI-12` |
| Приоритет | **P2** |
| Волна | UI Wave 2 |
| Файлы/компоненты | `AiAssistantDrawer.tsx`, `CommentsDrawer.tsx`, `Header.tsx` |
| Техническое решение | `role=complementary`/`dialog`; aria-label; labelled input; Escape; focus; `aria-live`; `aria-busy` |
| Зависимости | UI-02/UI-10 |
| Риск регрессии | Focus/overlay |
| Критерий приёмки | Named panels; labelled input; Escape; chat announced; no trap inline |
| Тесты | Component/axe/Playwright |
| Порядок | W2-05 |

### 6.7. UI-13 — system-wide focus/contrast

| Поле | Значение |
|---|---|
| ID аудита | `UI-13` |
| Приоритет | **P2** |
| Волна | UI Wave 2 |
| Файлы/компоненты | Remaining UI components, `index.css`, `theme-m3.css` |
| Техническое решение | System-wide focus-visible/contrast hardening; **UI-06 уже обеспечил shell baseline**; UI-13 покрывает остальные компоненты и проверяет всю систему; не является prerequisite UI-06 |
| Зависимости | UI-06 |
| Риск регрессии | Visual/contrast |
| Критерий приёмки | Все interactive имеют focus; normal text ≥4.5:1; axe critical/serious=0 |
| Тесты | axe all screens; visual diff; keyboard |
| Порядок | W2-02 |

### 6.8. UI-14 — responsive tool overlays

| Поле | Значение |
|---|---|
| ID аудита | `UI-14` |
| Приоритет | **P2** |
| Волна | UI Wave 2 |
| Файлы/компоненты | `CableRouteTool.tsx`, `RoomZoneTool.tsx`, `ScaleCalibratorTool.tsx`, `FloorPlanEditor.tsx`, `components/ui/BottomSheet.tsx` |
| Техническое решение | Responsive bottom-sheet/panel; max-width; close; no full canvas cover; focus/aria |
| Зависимости | UI-01 |
| Риск регрессии | Tool usability |
| Критерий приёмки | 768/375 tool accessible, canvas not fully covered; close/Escape |
| Тесты | Playwright mobile tools; visual |
| Порядок | W2-06 |

### 6.9. UI-16 — BOM keyboard selection

| Поле | Значение |
|---|---|
| ID аудита | `UI-16` |
| Приоритет | **P2** |
| Волна | UI Wave 2 |
| Файлы/компоненты | `BillOfMaterialsTable.tsx` |
| Техническое решение | Row focusable, Enter/Space, `aria-selected`, visible focus; preserve table semantics |
| Зависимости | UI-13 |
| Риск регрессии | Table a11y |
| Критерий приёмки | Enter/Space selects; focus visible; screen reader selected |
| Тесты | Component/axe/Playwright |
| Порядок | W2-08 |

### 6.10. Параллельность Wave 2

- UI-08 и UI-14 могут идти параллельно после UI-01/UI-06.
- UI-13 → UI-10 → UI-11/UI-12.
- UI-09 после UI-01; UI-16 после UI-13.
- UI-15 не входит в Wave 2; см. §7 и §14.5.

---

## 7. UI Wave 3

### 7.1. Границы

**Входит:** UI-15 (conditional P2), UI-18, UI-19, UI-20, UI-21, документация.
**Условие:** UI-15 остаётся в Wave 3 только при отдельном PO approval; иначе переносится в Wave 2. Это устраняет F-09/M-09.

### 7.2. UI-15 — i18n hardcoded RU / `lang=ru`

| Поле | Значение |
|---|---|
| ID аудита | `UI-15` |
| Приоритет | **P2** |
| Волна | **Wave 3 (conditional; PO approval required; fallback Wave 2)** |
| Файлы/компоненты | `AiAssistantDrawer.tsx`, `DeviceNode.tsx`, `index.html`, `i18n/*`, `lib/aiChatLocal.ts` |
| Обоснование Wave 3 | UI-15 не блокирует безопасность/read-only/открытие проекта; затрагивает файлы, которые уже меняются в Wave 1/2; вынос в Wave 3 снижает конфликты. P2 severity признана; PO должен явно утвердить deferral или выбрать Wave 2 |
| Техническое решение | Перевести quick commands/подписи; `document.documentElement.lang`/title; RU/EN parity; доменные аббревиатуры только как стандарт |
| Зависимости | UI-06; PO approval |
| Риск регрессии | Смешанный язык, потеря обозначений |
| Критерий приёмки | RU/EN без русских UI-строк; `lang`/title корректны |
| Тесты | Unit parity; component locale; Playwright RU/EN |
| Порядок | W3-01 |

### 7.3. UI-18 — SingleLineDiagram theme

| Поле | Значение |
|---|---|
| ID аудита | `UI-18` |
| Приоритет | **P3** |
| Волна | UI Wave 3 |
| Файлы/компоненты | `SingleLineDiagramView.tsx`, `lib/theme.ts` |
| Техническое решение | Hardcoded white/dark colors → `CanvasPalette`/M3; light/dark sheet; preserve print |
| Зависимости | UI-06 |
| Риск регрессии | Readability/export |
| Критерий приёмки | Light/dark consistent; labels readable; export intact |
| Тесты | Visual snapshots; component render |
| Порядок | W3-02 |

### 7.4. UI-19 — DeviceNode labels/colors

| Поле | Значение |
|---|---|
| ID аудита | `UI-19` |
| Приоритет | **P3** |
| Волна | UI Wave 3 |
| Файлы/компоненты | `DeviceNode.tsx`, `i18n/*`, `lib/theme.ts` |
| Техническое решение | `АВ`/`Р` i18n/standard; hardcoded fills → tokens/palette; preserve symbols |
| Зависимости | UI-06/UI-15 |
| Риск регрессии | Symbol meaning |
| Критерий приёмки | EN/light, RU/dark correct |
| Тесты | Visual/unit mapping |
| Порядок | W3-03 |

### 7.5. UI-20 — nav/demo ARIA

| Поле | Значение |
|---|---|
| ID аудита | `UI-20` |
| Приоритет | **P3** |
| Волна | UI Wave 3 |
| Файлы/компоненты | `App.tsx`, `Header.tsx` |
| Техническое решение | `aria-current="page"`, `aria-controls`, expanded sync |
| Зависимости | UI-10 |
| Риск регрессии | Low |
| Критерий приёмки | Active tab announced; demo trigger linked |
| Тесты | Component/axe |
| Порядок | W3-04 |

### 7.6. UI-21 — AuthModal semantics

| Поле | Значение |
|---|---|
| ID аудита | `UI-21` |
| Приоритет | **P3** |
| Волна | UI Wave 3 |
| Файлы/компоненты | `AuthModal.tsx` |
| Техническое решение | `aria-labelledby`, `<form onSubmit>`, Enter, error association |
| Зависимости | UI-10 |
| Риск регрессии | Low |
| Критерий приёмки | Correct label/mode; Enter submit; error linked |
| Тесты | Component/axe |
| Порядок | W3-05 |

### 7.7. Документация Wave 3

- Обновить статус плана и known limitations.
- Добавить UI implementation/testing note: tokens, breakpoints, role matrix, `test`/`test:ui`/`test:e2e`.
- Зафиксировать browser support и manual device checklist.
- Не менять PO Records/Gate.

---

## 8. Архитектурные решения

### AD-01. Shell layout и persistence

- `uiStore`: `paletteOpen`, `inspectorOpen`, `drawer`, `activeView`; `viewport` остаётся в `editorStore`.
- **Wave 1:** full key `voltwirecraft.layout.panels.v1`, payload `{ schemaVersion:1, paletteOpen, inspectorOpen }`.
- **Wave 2 UI-09:** full key `voltwirecraft.layout.v2`, payload `{ schemaVersion:2, panels, activeView, drawer, viewport }`; v2 wins over v1; migration v1→v2; corrupted/unknown → defaults.
- Persisted state не открывает overlay на <1024 автоматически; responsive default wins.
- `commentsStore` хранит данные; `drawerOpen` мигрирует в shell-layout с совместимым селектором.

### AD-02. Capability model и trusted load

- `owner`/`engineer` edit; `client` read-only; guest — local sandbox (PO decision).
- `activeProjectRole` + `effectiveRole`.
- **No public `loadGraph`/`replaceGraph`/`setState` facade.** `editorRuntime` owns raw store and exposes selectors + guarded user commands.
- `projectSession.openProject(selection)` is the only load entry; `selection` has no graph/role; `applyLoadedProject` is a private port; trusted data comes from catalog/repository/API.
- Client может открыть/просмотреть demo/local/server (server — с auth); не может загрузить произвольный graph или мутировать.
- Demo-open (read-only) and demo-edit (`openDemoCatalog`/Header) are separate commands; demo-edit only owner/engineer.
- Backend уже проверяет роли; UI не заменяет auth.

### AD-02.1. Runtime-private bridge `editorRuntime` ↔ `projectSession`

Конкретная схема:

1. **`editorRuntime.ts` — единственный владелец raw store.**
   - `const store = createStore<EditorState>(...)`; `store` **не экспортируется**.
   - `applyLoadedProject(trusted: TrustedProject)` — **не экспортируется**; вызывает `store.setState` только после validation.
   - `projectSession` создаётся в этом же модуле/closure через `createProjectSession({ applyLoadedProject, auth })`; наружу публикуется только `anchorProjectSession.openProject(selection)`.
   - `useEditorStore<T extends Primitive>(selector: (s: PublicEditorState) => T)` — wrapper: `useStore(store, (raw) => { const pub = toPublicEditorState(raw); return assertPublicSelectorResult(selector(pub)); })`; **raw state никогда не передаётся пользовательскому selector**; без `.getState`/`.setState`.
   - `toPublicEditorState(raw)` создаёт **новый plain object** только из `EditorState` (не `uiStore`); не содержит graph/history/selection objects/raw refs; getters не копируются; ui-поля не входят.
   - `editorRuntime`/`editorStore` **не импортируют `uiStore`**; `activeView`/`themeMode`/`activePanelId` читаются напрямую через `useUiStore`; цикл `uiStore → editorStore` не добавляется.
   - `editorCommands` — только guarded user commands; не содержит graph-replacement.
2. **`projectSession.ts` — factory, не singleton.**
   - `createProjectSession({ applyLoadedProject, resolveDemo, resolveLocal, resolveServer, auth })` возвращает `{ openProject }`.
   - factory не экспортирует `applyLoadedProject`; private port остаётся в closure.
   - `ProjectSelection` public: `demoId`/`localId`/`serverId`, без graph/role.
3. **Migration всех импортов.**
   - `Header`, `FloorPlanEditor`, `InspectorPanel`, `Palette`, `AiAssistantDrawer`, `Panel3DView`, `SingleLineDiagramView`, `BillOfMaterialsTable`, `tools/*`, `PanelSelector`, `GroundingCalculatorPanel`, `GostDocsPanel`, `TccCurveChart`, `calculationStore`, `uiStore`, `App` — заменить `useEditorStore.getState().action` на `editorCommands.action`/`getEditorSnapshot`; `useEditorStore.setState` запрещён.
4. **Lint boundary.**
   - ESLint restricted-import rule: components не импортируют `editorRuntime`/`projectSession` internals; только `useEditorStore`, `editorCommands`, `openProject`.
   - `no-restricted-syntax`/custom rule against `useEditorStore.setState`, `store.setState`, `applyLoadedProject` imports.
5. **Negative tests.**
   - Public namespace `useEditorStore` не имеет `setState`/`getState`/`loadGraph`/`replaceGraph`.
   - `editorRuntime`/`projectSession` public exports не содержат `applyLoadedProject`.
   - Direct import `applyLoadedProject`/raw store fails at type/build; test asserts no public export.
   - `useEditorStore(s => (s as any).graph)` → field absent/throw.
   - Closure capture: `let leaked; useEditorStore(s => { leaked = (s as any).graph; return 1; })` → `leaked` undefined/throw; selector gets sanitized input only.
   - Selector returns object/array/function/getter → runtime throw; primitive result passes.
   - Selector mutates nested `PublicEditorState`/snapshot → internal store unchanged.
   - Direct raw-store import/getState/setState unavailable.
   - Client `openProject({...selection, graph: forged})` rejected by runtime schema/extra-field check; store unchanged.
   - Client cannot call `editorCommands` graph mutators; owner/engineer can.
6. **Positive path.**
   - `openProject(selection)` → resolve trusted source → `ProjectGraphSchema.parse` → `TrustedProject` → private `applyLoadedProject` → store; client read-only; no user mutation guard bypass beyond load.

### AD-02.2. Public snapshot contract (N-07)

**Разделение данных:**

| Слой | Что содержит | Кто видит |
|---|---|---|
| Internal editor state | Raw graph, history arrays, selection, viewport, role/serverId, private refs | Только `editorRuntime`/guarded commands |
| Public read-only snapshot | Deep-frozen clone graph + IDs/role/status + `canUndo`/`canRedo` booleans | UI via `useEditorSnapshot`/`getEditorSnapshot`/`openProject` result |
| Allowed commands | Primitive/ID arguments; return `void`/status; never graph refs | UI via `editorCommands` |
| Private bridge | `applyLoadedProject`, raw store | Only `editorRuntime` closure |

**PublicEditorState (allowlist, primitives only; source — editorStore):**

| Поле | Тип | Источник | Назначение |
|---|---|---|---|
| `statusKey` | `TranslationKey` (string) | `editorStore.statusKey` | статус editor UI |
| `canUndo` | boolean | `editorStore.history` (derived) | доступность undo |
| `canRedo` | boolean | `editorStore.history` (derived) | доступность redo |
| `serverProjectId` | `string \| null` | `editorStore.serverProjectId` | id текущего server project |
| `activeProjectSource` | `'demo' \| 'local' \| 'server' \| null` | `editorStore.activeProjectSource` | источник проекта |
| `activeProjectRole` | `UserRole \| null` | `editorStore.activeProjectRole` | effective role |
| `selectedNodeId` | `string \| null` | `editorStore.selectedNodeId` | выбранный node id |
| `selectedRoomId` | `string \| null` | `editorStore.selectedRoomId` | выбранная room id |
| `selectedEdgeId` | `string \| null` | `editorStore.selectedEdgeId` | выбранный edge id |

**Не входят в PublicEditorState (другие stores):**

| Поле | Тип | Источник | Причина |
|---|---|---|---|
| `activeView` | `WorkspaceView` | `useUiStore` | принадлежит `uiStore` |
| `themeMode` | `ThemeMode` | `useUiStore` | принадлежит `uiStore` |
| `activePanelId` | `string \| null` | `useUiStore` | принадлежит `uiStore` |
| `readOnly` | boolean | `useCapabilities`/auth | derived capability, не editor state |

**Запрещено в PublicEditorState:** `graph`, `nodes`, `rooms`, `edges`, `walls`, `floorPlan`, `stampMeta`, `meta`, `history`/`past`/`future`, `backgroundImage`, `selection` objects, raw store/`getState`/`setState`, `uiStore` fields, любые внутренние mutable references или getters.

**Контракт:**

1. `useEditorStore` wrapper вызывает `toPublicEditorState(raw)` **до** пользовательского selector; selector получает только allowlisted `PublicEditorState` из **editorStore**, никогда raw `EditorState`; `assertPublicSelectorResult` разрешает только primitive (string/number/boolean/null/undefined); object/array/function/Map/Set/Date/getter → throw. Runtime result check — дополнительная защита, не замена sanitization входа. План **не** заявляет универсальную защиту от произвольных closure side effects; гарантия — отсутствие internal refs в аргументе selector и публичных API, плюс lint boundary.
2. Graph/rooms/edges/name доступны **только** через `useEditorSnapshot`/`getEditorSnapshot`/`openProject`; graph-selector API отсутствует. Closure, захвативший graph через иной публичный API, не является допустимым; selector не получает raw ref.
3. `getEditorSnapshot()` returns `DeepReadonly<EditorSnapshot>` — deep clone + deep freeze, no refs to internal graph/arrays/history.
4. **Versioned snapshot cache (editorStore only):** `editorSnapshotRevision` increments on **каждое поле, входящее в public `EditorSnapshot`**: graph commit/load, undo/redo, project switch, `setStatus`, `setServerProjectId`, `activeProjectRole`, `activeProjectSource`, selection IDs. **`viewport` не входит в public `EditorSnapshot` и не инвалидирует `editorSnapshotRevision`**; viewport-only update сохраняет snapshot identity. `snapshotCache = { revision, frozenSnapshot }`; `getSnapshot` returns same frozen object while revision unchanged; `useSyncExternalStore` subscription; no new object per render.
5. **uiStore separate:** `activeView`/`themeMode`/`activePanelId` have their own `useUiStore` selectors/subscriptions; no `editorSnapshotRevision`, no shared cache, no composite selector; changing ui fields does not invalidate editor snapshot and vice versa.
6. **Atomicity:** `snapshotController.commit(nextEditorState)` computes `nextSnapshot` and then applies editor state + revision + cache in **one atomic store update**; readers never see new revision with old snapshot or old revision with new snapshot. `getSnapshot` checks `cache.revision === state.revision`; mismatch → fail-closed/recompute before return.
7. `useEditorSnapshot()` uses `useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)`; `getSnapshot` cached/stable; no clone per render. `getEditorSnapshot()` returns cached snapshot; `openProject()` resolves with snapshot at current revision.
8. `readOnly` is derived capability from auth/capabilities, not editor snapshot; UI reads it via `useCapabilities`/auth, not `PublicEditorState`.
9. `editorCommands` return `void`/status; no command returns graph/history refs.
10. Internal graph is deep-frozen after each commit/load; commands use immutable updates to create new graph objects. Public snapshots are cloned+frozen; internal freeze is defense-in-depth.
11. History/undo/redo arrays remain private; public exposes only booleans. `selection` is primitive/ID or frozen clone.
12. No callback/closure/getter receives internal state; callbacks receive `EditorSnapshot`/primitive IDs; snapshot callback mutation cannot affect store.
13. Clone contract: `ProjectGraphSchema.parse` first; only plain JSON graph data (string/number/boolean/null/arrays/plain objects); `structuredClone` primary. If unavailable, JSON fallback only after strict type audit (no cycles, `undefined`, `Date`, `Map`, `Set`, `NaN`/`Infinity`, functions, symbols, getters); any unsupported value → **fail-closed**, no partial store mutation.
14. `structuredClone` alone is not sufficient; every return path must use cached frozen snapshot. `editorSnapshotRevision` changes only via internal runtime; UI cannot set it.

**Negative/stale test matrix (N-07/R5-01/R5-03/R5-04/R5-05):**

| # | Initial state | Action | Expected | Invariant |
|---|---|---|---|---|
| 1 | graph with node A | `snapshot.graph.nodes[0].label='X'` | throws/no-op | store node label unchanged |
| 2 | graph with room R | `snapshot.graph.rooms.push(...)` | throws/no-op | store rooms unchanged |
| 3 | graph with edge E | `snapshot.graph.edges[0].from='X'` | throws/no-op | store edge unchanged |
| 4 | project name N | `snapshot.graph.name='X'` | throws/no-op | store name unchanged |
| 5 | nested specs/points | mutate nested object/array | throws/no-op | deep store unchanged |
| 6 | selector `s => s.graph` | JS `as any` selector | runtime throw/rejection | no mutable ref via selector; field absent |
| 6a | selector returns object/array/function | JS selector | runtime throw | primitive-only result |
| 6b | closure capture | `let leaked; useEditorStore(s=>{leaked=(s as any).graph;return 1;})` | `leaked` undefined/throw | selector input sanitized; no internal graph via arg |
| 7 | `getEditorSnapshot()` | mutate graph/nodes/rooms/edges/name | throws/no-op | store/history unchanged |
| 8 | `openProject()` result | mutate returned snapshot | throws/no-op | store/history unchanged |
| 9 | `editorCommands` return | inspect return | no graph/history refs | only void/status |
| 10 | client | any above | denied/no-op | client read-only; no PUT |
| 11 | owner/engineer | mutate via commands | allowed | graph changes only via commands |
| 12 | history | mutate `past`/`future` refs | not exposed/frozen | undo/redo only via commands |
| 13 | graph `id` | mutate snapshot id | throws/no-op | store id unchanged |
| 14 | `floorPlan` | mutate background/scale/viewport | throws/no-op | floorPlan unchanged |
| 15 | `walls` | mutate wall geometry/kind | throws/no-op | walls unchanged |
| 16 | `stampMeta` | mutate nested stamp fields | throws/no-op | stampMeta unchanged |
| 17 | `meta` | mutate nested meta fields | throws/no-op | meta unchanged |
| 18 | getters/accessors | snapshot property with getter | no getter executed; fail-closed/clone plain | no internal getter leak |
| 19 | callback | callback receives snapshot; mutate it | throws/no-op | store unchanged |
| 20 | stale snapshot | get A, commit command, get B | A frozen/unchanged; B new identity | revision cache works |
| 21 | reused object | mutate A after B | store/B unaffected | no shared refs |
| 22 | snapshot identity | repeated getSnapshot without change | same object (`===`) | stable React snapshot |
| 23 | non-cloneable/cycle | load graph with cycle/Map/Date/undefined | fail-closed error | store not partially changed |
| 24 | NaN/Infinity | graph contains NaN/Infinity | fail-closed error | store not partially changed |
| 25 | PublicEditorState mutation | mutate selector input fields/objects | no internal store change | primitive-only sanitized input |
| 26 | revision triggers | setStatus/serverId/role/source/selection | new snapshot identity | no stale snapshot |
| 27 | uiStore fields | change activeView/themeMode/activePanelId | editor snapshot identity unchanged; useUiStore returns new values | no shared revision/cache |
| 28 | per-field source | inspect PublicEditorState | exact editor fields present | ui fields/readOnly/forbidden absent |
| 29 | import graph | check editorRuntime/editorStore imports | no `uiStore` import/cycle | ui fields read via useUiStore |
| 30 | viewport-only update | setViewport without graph change | same public EditorSnapshot identity | update not in revision trigger |
| 31 | graph content update | commit node/name change | new EditorSnapshot identity | graph field invalidates revision |

**Assertions:** `Object.isFrozen(snapshot.graph)`, `Object.isFrozen(snapshot.graph.nodes)`, nested arrays/objects frozen; `store` (private) unchanged after mutation attempts; `canUndo`/`canRedo` unchanged; no `PUT`; `getSnapshot()` identity stable across no-change reads and new after commit; owner/engineer no extra renders on unchanged store.

### AD-03. Responsive contract

| Breakpoint | Palette | Inspector | Drawer |
|---|---|---|---|
| ≥1440 | inline default true | inline default true | one inline |
| 1024–1439 | inline default true | inline default false | overlay |
| 768–1023 | off-canvas default false | off-canvas default false | overlay |
| <768 | off-canvas false | off-canvas false | bottom sheet |

- Close/toggle вне `fieldset disabled`.
- Overlay user-invoked; no auto-open from persisted state.
- One drawer at a time.

### AD-04. Theme и accessibility ownership

- M3 roles — source; seed primary/tertiary preserved.
- UI-06 owns shell theme + shell contrast/focus baseline.
- UI-13 Wave 2 owns system-wide hardening for remaining components; **not a prerequisite for UI-06**.
- UI-18/UI-19 own SingleLine/DeviceNode; UI-14/UI-16 own tools/BOM.
- `data-theme`/`color-scheme`/`theme-color`/pre-paint bootstrap.
- **Slate-gate:** Node script scans exact shell scope; allowlist for canvas/brand; CI exit 1 on `slate-*` outside allowlist; fixture tests positive/negative/allowlist.

### AD-05. Project identity и auth

- Full union: `DemoProjectId = \`project-${string}\`` — **only demo**; `LocalProjectId = \`local-${string}\`` — **only local**; `ServerProjectId = Uuid` — only server; `ProjectRef` demo/local/server with distinct ID fields; `ProjectSelection` public input has no graph/role.
- Runtime validators: demo regex `^project-[a-f0-9]+$`; local regex `^local-[A-Za-z0-9_-]+$`; server `UuidSchema`; no casts/mixing.
- Dashboard badges `Demo/Local/Server`; no fake server success.
- `authStore.projects` — source for dashboard and server role; server projects synced after create/save.
- Server load requires **PRE-AUTH** and a matching `authStore.projects` entry with role; unknown/missing role → fail-closed error, no default edit; backend remains authoritative.
- Title/graph name: canonical `dto.title` applied to graph name; test mismatch.
- Conversion: existing `demoProjects.ts` `DemoProjectId` (studio-230v…) becomes `DemoCatalogId`; new `DemoProjectId` is `project-<hex>`. Legacy `project-<hex>` metadata → demo repository/empty graph with explicit state; static `DEMO_PROJECTS` uses `DemoCatalogId`; no cast.
- Local repo v2: `voltwirecraft.projects.local.v2`; `ownerId`/`createdBy`/`scope:'user'`; owner-only CRUD; guest sandbox in-memory, not a local record; no server-role transfer.

### AD-05.1 Local ownership threat model (R5-02)

- **`localStorage`, `ownerId`, `createdBy`, `authStore.user.id` не являются доверенной границей безопасности.** Они изменяемы через devtools/JS/localStorage.
- **Wave 1 local ownership** — логическая изоляция интерфейса и пользовательских данных, а не защита от пользователя с доступом к браузеру/устройству. План не заявляет tamper-proof cross-user local isolation.
- **Server projects** требуют доверенной серверной сессии/авторизации; local records не дают server-доступа. Server role не переносится в local. Server read/write/save/role проверяются сервером; UI-role — только presentation.
- **Guest sandbox** — UI-изоляция; данные в localStorage доступны через devtools. Это явное ограничение, не security boundary.
- **Запрещено:** фиктивные подписи, локальные секреты, псевдокриптографическая защита, «зашифрованный» localStorage без доверенного ключа.
- **Внешняя доверенная identity/ownership** (если нужна) — отдельная будущая задача/PO scope; не входит в Wave 1 UI scope.
- **Тесты:** tamper/forged ownerId фиксируется как known limitation, а не как PASS security; UI-фильтр тестируется отдельно от security claims.

### AD-06. Overlay/focus primitive

- UI-02 creates `Drawer` + `useFocusTrap`.
- UI-10 creates `Dialog` using same `useFocusTrap`; no duplicate focus trap.
- `ConfirmDialog` (UI-04) uses same primitive.
- Focus trap, Escape, restore, scroll lock, aria.

### AD-07. Test architecture

- `test` (node) unchanged; `test:ui` jsdom; `test:e2e` Playwright; `test:a11y` axe.
- CI `playwright install --with-deps`; artifacts.
- API mock contract for auth/project matrix.

### AD-08. i18n

- RU/EN parity; new strings both languages.
- `lang`/title update.
- UI-15 conditional Wave 3; PO approval.

### AD-09. Brand

- Preserve logo, seed colors, engineering identity.
- New brand only PO decision.

---

## 9. Тестовая стратегия

### 9.1. Уровни

| Уровень | Инструмент | Проверяет |
|---|---|---|
| Unit/store | Vitest node | layout persistence, capabilities, trusted load, i18n parity |
| Component | Vitest jsdom + Testing Library | toggles, role matrix, dialogs, labels, BOM, theme |
| Browser/E2E | Playwright | viewports, panels, drawers, theme, project matrix, logout, client |
| Accessibility | axe + Playwright | roles, labels, contrast, focus, modal |
| Visual | Playwright snapshots | shell light/dark, modals, tool overlays |
| Manual | device checklist | touch/pinch, keyboard-only, real mobile |

### 9.2. Project source matrix (M-02)

| Case | Ожидание |
|---|---|
| Demo `project-<hex>` | Открывается как demo read-only для client; regex проходит; `UuidSchema` не вызывается; badge Demo |
| Local `local-<uuid>` | Открывается из local repository; badge Local; no server call |
| Server UUID + auth + known role | `GET` с token/cookie; graph/title; role из `authStore.projects`; badge Server |
| Server UUID без auth | Явная ошибка/sign-in; no fake success; no graph change |
| Server UUID без role/записи | Fail-closed error; no default edit; no graph change |
| Server 401/403/404/500 | Error visible; dashboard stays; no graph change; 403 not overridden |
| Server project created via Header | Appears in dashboard/server list with role |
| Title ≠ graph.name | Canonical `dto.title` applied; Header consistent |
| ID mixing (`project-<hex>` as server, UUID as demo) | Runtime rejection; no cast |

### 9.3. Auth integration (M-03)

- `Authorization`/cookie presence; 401 without auth; 403 client write; 200 read.
- `apiClient` auth transport test; no token in localStorage if PO chooses httpOnly/memory.
- E2E mock auth contract; real auth only after PRE-AUTH.
- Do not claim server load works until tests prove it.

### 9.4. Read-only/trusted load (M-04/R-01/R-02/R-09/N-07/N-08/R6-01/R6-02/R6-03/R7-01/R7-02/R7-03)

- **N-01/R-01 negative:** public editor API has no `loadGraph`/`replaceGraph`/`setState`/`getState`; `projectSession.openProject` accepts only `ProjectSelection` without graph/role; **direct imports of `applyLoadedProject`/raw store fail**; client cannot pass a forged graph, role, or extra payload.
- **N-01 positive:** `openProject({kind:'demo',demoId} | {kind:'local',localId} | {kind:'server',serverId})` loads validated data via trusted sources; client sees graph read-only; owner/engineer can edit.
- **N-04:** `ProjectGraphSchema.parse` before apply for demo/local/server; invalid/corrupt/partial graph rejected; store unchanged; local record schema+ownership.
- **N-07/R5-01:** `useEditorStore` receives `PublicEditorState` without graph; runtime rejects object/array/function selector results; JS `s=>(s as any).graph` throws; graph only via `useEditorSnapshot`; no raw store.
- **N-07/R5-03:** versioned snapshot cache per store revision; `useSyncExternalStore` stable `getSnapshot`; same identity until commit/load; new identity after; owner/engineer UI tests assert no extra re-render on unchanged revision and one update after command; no render loop.
- **N-07/R5-04:** `ProjectGraphSchema` + plain-JSON clone; `structuredClone` primary; strict fallback/fail-closed for cycles/Map/Date/undefined/NaN/functions/getters; stale/reuse tests.
- **N-07/R5-05:** matrix covers `id`, `floorPlan`, `walls`, `stampMeta`, `meta`, nested collections, getters/accessors, callbacks, stale/reused snapshot; reference isolation not only `Object.isFrozen`.
- **R6-01:** selector receives only `toPublicEditorState(raw)`; exact field allowlist; closure capture/`s=>(s as any).graph`/object result tests; no raw state even temporary; runtime result check is additional, not replacement.
- **R6-02:** revision invalidates on graph commit/load, undo/redo, project switch, `setStatus`, `setServerProjectId`, `activeProjectRole`, `activeProjectSource`, selection; atomic state+revision+cache; per-trigger tests; no stale snapshot. **R8-01:** viewport excluded from revision/public snapshot; viewport-only update preserves identity; graph content change invalidates.
- **R6-03:** exact `PublicEditorState` fields/types; forbidden fields; NaN/Infinity explicit fail-closed; no partial store.
- **R7-01:** `activeView`/`themeMode`/`activePanelId` removed from `PublicEditorState`; read via `useUiStore`; `editorRuntime`/`editorStore` do not import `uiStore`; no cycle; allowlist only editorStore fields.
- **R7-02:** editorStore owns `editorSnapshotRevision`/cache; uiStore has own selectors/subscriptions; no shared revision/cache; ui field changes do not invalidate editor snapshot.
- **R7-03:** per-field source test: every PublicEditorState field present with correct type/source; uiStore fields/readOnly/forbidden fields absent; no cyclic imports.
- **N-08/R5-02:** local records owner-only **through UI**; ownerId/createdBy; guest sandbox in-memory; other user/logout/change-user tests; missing owner/corrupt quarantine; localStorage/devtools tamper is known limitation, not security PASS.
- **R-02/N-03:** client can demo-open from dashboard read-only; client cannot demo-edit via Header/demo menu/`openDemoCatalog`; `undo`/`redo`/`setGraph`/`applyProposedGraph`/`setBackground`/`setProjectName`/all commit paths denied for client; owner/engineer can both.
- **R-09:** server role from `authStore.projects`/session; missing/unknown/stale role → fail-closed error/no edit; 403 not overridden.
- Client: all user mutations no-op; no PUT; close/toggle panels outside fieldset.
- Export/comments per PO; test chosen variants.

### 9.4.1. Trusted load negative/positive matrix

| Actor | Open demo (read-only) | Demo edit | Open server | Edit graph |
|---|---|---|---|---|
| client | PASS | DENY | only with auth+role | DENY |
| owner | PASS | PASS | with auth+role | PASS |
| engineer | PASS | PASS | with auth+role | PASS |
| guest | local sandbox (PO) | local sandbox | DENY | local sandbox |

### 9.4.2. Comments policy tests (R-04)

- View comments: allowed in all PO variants.
- Add comment: allowed only if PO variant A; hidden/disabled for B/C.
- Resolve/reopen: owner/engineer only; client always denied.
- Client cannot bypass via `commentsStore` direct action; UI and store guard align.
- `CommentsDrawer`/`commentsStore` included in UI-03 test scope; ARIA covered by UI-12.

### 9.4.3. Logout reset tests (R-05)

- After logout: `user=null`; `activeProjectRole=null`; `serverProjectId=null`; graph empty/guest; active project/source cleared; comments cleared/closed; selection/undo/redo/background reset; `uiStore.activePanelId/auditIssues/drawer/gostPanelOpen` reset.
- `projects`/`invites` per PO variant; local demo retained only if explicitly labeled Local.
- Web → landing; desktop → explicit guest editor; no previous graph/role visible.

### 9.4.4. Slate-gate tests (R-06)

- Positive: shell file with `bg-slate-900` → gate exit 1 with file:line.
- Negative: token-only shell file → exit 0.
- Allowlist: `lib/theme.ts`, `DeviceNode`, `SingleLineDiagramView`, BOM, tools, brand → no false positive.
- Non-shell docs/i18n/tests not scanned.
- CI command: `node scripts/check-ui-theme-tokens.mjs`; 0 matches outside allowlist.

### 9.4.5. Layout migration tests (R-08)

- v1 valid → v2 written with panels; activeView/drawer/viewport defaults.
- v2 valid → used; v1 ignored.
- both v1/v2 → v2 wins.
- corrupted v1/v2/unknown version → defaults, no throw.
- reset removes both; migration idempotent; no auto-overlay.

### 9.4.6. Local ownership/guest sandbox (N-08)

| Case | Expected |
|---|---|
| Owner opens own local project | allowed; role owner/engineer; commands guarded |
| Other authenticated user | local record hidden/denied; no graph returned |
| Client role | cannot create/own/edit local; read-only if explicitly allowed |
| Guest sandbox | in-memory only; no LocalProjectRecord; no owner/engineer role; no user local access **through UI**; devtools/localStorage read is known limitation |
| Logout/change user | user local records filtered by ownerId; guest sandbox cleared; no stale graph |
| Missing ownerId | record quarantined/hidden; no auto-assign |
| Corrupt record | skip/quarantine; no throw; no partial exposure |
| Duplicate/conflict | reject record; no last-write-wins across owners |
| v1 record without owner | quarantine; no auto owner; explicit status |
| Server role | not copied to local/guest; local role only from local record |
| Forged ownerId / auth user id / direct localStorage | **known limitation**: UI isolation only; not a security PASS; no fake signatures/crypto |

**Tests:** owner/guest/other-user matrix; ownerId mismatch; missing owner; corrupt; duplicate; logout/change user; guest isolation; v1→v2 quarantine; no cross-user exposure **through UI**; tamper/forged ownerId documented as limitation, not security success.

### 9.5. Persistence precedence (M-01/F-10)

- Defaults per breakpoint; persisted state only same class.
- 375/768: persisted true does not auto-open overlay.
- 1024: inspector default false; palette true.
- 1024: reload preserves user choice if same class.
- v1→v2 migration in UI-09.

### 9.6. Responsive assertions (F-16)

- Check overflow on `document.documentElement`, `body`, `main`, key containers: `scrollWidth <= clientWidth + 1`.
- Canvas `getBoundingClientRect().width >= 320` when no overlay.
- Overlay must be user-invoked, dismissible; after close canvas restores.
- Header rows measured by bounding boxes; <=2 rows or menu.
- No clipped primary actions; touch targets >=44.

### 9.7. Pinch (F-08)

- Chromium-only CDP `Input.dispatchTouchEvent` with two touch points.
- Component pointer events with two `pointerId`s.
- Manual device checklist for iOS Safari/Android Chrome.
- Do **not** use `page.touchscreen` for pinch; mark Chromium-only.

### 9.8. Component tests

- AppShell toggles/mutual exclusion/read-only.
- Header toggles/theme/account/logout/client.
- Dashboard labels/error/loading/source badges/open.
- AuthModal focus/Escape/label/Enter.
- Palette/Inspector collapsed/disabled/close; close outside fieldset.
- AI/Comments ARIA/focus/Escape; comments policy variants.
- BOM keyboard.
- uiStore/persistence v1/v2/capabilities/trusted load.
- Negative direct trusted-load attempt; demo-open/edit matrix; role fail-closed.
- **N-01:** public facade has no `setState`/`getState`/`loadGraph`/`replaceGraph`; direct import `applyLoadedProject`/raw store fails; forged extra graph/role rejected.
- **N-02:** local repository create/read/update/delete/schema/corrupt/quota/ownership; demo/local separation; legacy `project-<hex>` → demo.
- **N-03:** every graph mutation path (undo/redo/setGraph/applyProposedGraph/setBackground/setProjectName/all commit paths) denied for client, allowed owner/engineer.
- **N-04:** invalid/partial graph rejected before apply; store unchanged; valid demo/local/server fixtures pass.
- **N-05:** `DemoCatalogId` rename across demoProjects/Landing/Header/App/editorStore/tests; typecheck.
- **N-06:** test names/data use `project-<hex>` → demo and `local-<uuid>` → local.
- **N-07/R5-01/R5-03/R5-04/R5-05/R6-01/R6-02/R6-03/R8-01:** raw state never reaches selector; closure/`s=>graph`/object selector rejected; revision triggers status/serverId/role/source/selection; viewport-only keeps identity; graph content invalidates; stable identity; mutate `id/floorPlan/walls/stampMeta/meta`/nested/getters/callbacks/stale/NaN/Infinity → throws/no-op; store/history unchanged.
- **N-08:** owner/other/guest/logout/change-user matrix; ownerId mismatch; missing owner; corrupt/duplicate; guest sandbox isolation.
- **N-09:** terminology `DemoProjectId` only demo; `LocalProjectId` local; `DemoCatalogId` catalog; no mixed wording.
- Logout full reset; slate-gate fixtures; overflow/Header assertions.

### 9.9. Browser tests

- Viewports 1920×1080, 1440×900, 1280×800, 1024×768, 768×1024, 375×667.
- Shell/panels/overlay; AI/Comments; theme; modals; client; project matrix; logout; keyboard; touch; i18n.
- API mock contract; no real external services.

### 9.10. Accessibility

- axe critical/serious = 0; moderate documented.
- Focus visible; no trap except modal; Escape; restore.
- Contrast normal ≥4.5, large/UI ≥3.
- `aria-current`/`aria-expanded`/`aria-controls`/`aria-live`/`aria-busy`.
- Reduced motion.
- Canvas: axe cannot validate canvas content; manual/visual + alternative forms.

### 9.11. Test infrastructure

**Proposed dev dependencies (not installed):** `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`, `jsdom`, `@playwright/test`, `@axe-core/playwright`, `vitest-axe`/`axe-core`.

**Files:** `vitest.ui.config.ts` (`jsdom`, `*.test.tsx`, setup), `src/test/setup.ts` (jest-dom, matchMedia, ResizeObserver, IntersectionObserver, canvas), `playwright.config.ts` (webServer, projects, trace/screenshot), `e2e/*`.

**Scripts:** `test` (node), `test:ui`, `test:ui:watch`, `test:e2e`, `test:e2e:update`, `test:a11y`.

**CI:** node tests; UI job; `playwright install --with-deps`; artifacts; cache; fail on critical/serious axe; `node scripts/check-ui-theme-tokens.mjs`.

### 9.12. PR gate

1. shared build if needed.
2. web typecheck.
3. web lint.
4. `test` (node).
5. `test:ui`.
6. `test:e2e`.
7. `test:a11y`.
8. slate-gate: `node scripts/check-ui-theme-tokens.mjs`.
9. web build.
10. `git diff --check`.
11. no console errors; axe critical/serious=0; screenshots reviewed.

---

## 10. Критерии приёмки

### 10.1. UI Wave 1

- UI-01…UI-07 + UI-17.
- No horizontal body/main scroll at 6 viewports; canvas ≥320 when no overlay; overlay user-invoked/dismissible.
- Panel visibility persists (Wave 1 minimal); no auto-overlay on mobile; UI-09 not required.
- AI/Comments one at a time; main usable.
- Client opens/views demo/local/server (server only with auth+known role); cannot mutate or pass arbitrary graph; no PUT; export/comments per PO; owner/engineer unaffected.
- **R-01/N-01:** `editorRuntime` private bridge + facade; no public `loadGraph`/`replaceGraph`/`setState`/`getState`; direct import/raw store/`applyLoadedProject` negative tests pass.
- **R-02/N-03:** client can demo-open read-only; client cannot demo-edit/undo/redo/any graph mutation; owner/engineer can.
- **R-03/N-02/N-05/N-06/N-09:** demo/local/server typed IDs; local repository v2 schema; `DemoCatalogId` rename scope complete; regex/UUID; no casts; test wording matches; `DemoProjectId` only demo, `LocalProjectId` only local.
- **N-04:** `ProjectGraphSchema` validation before apply; invalid graph rejected, store unchanged.
- **R6-01/R5-01:** selector receives only sanitized `PublicEditorState`; JS graph/closure/object selector rejected; raw getState/setState absent; graph only via frozen snapshot.
- **R6-02/R5-03:** snapshot revision invalidates on all public snapshot fields; atomic revision+cache; stable identity when unchanged; per-trigger tests; no stale snapshot.
- **R8-01:** `viewport` excluded from revision/public EditorSnapshot; viewport-only update preserves identity; graph content change invalidates snapshot.
- **R6-03/R5-05:** exact PublicEditorState fields; `id/floorPlan/walls/stampMeta/meta`/nested/getters/callbacks/stale/NaN/Infinity matrix; fail-closed no partial store.
- **R7-01/R7-02/R7-03:** PublicEditorState only editorStore fields; ui fields via `useUiStore`; no uiStore import/cycle; separate editor/ui revisions/cache; per-field source/absence tests.
- **N-08/R5-02:** local ownership by ownerId is **UI/data isolation only**, not tamper-proof security; guest sandbox isolated; other user/logout/change-user tests pass; forged ownerId/localStorage documented as limitation.
- **R-04:** comments behavior matches PO; client can view; add per PO; resolve always denied.
- **R-05:** full logout reset; no stale graph/role/serverProjectId/comments.
- **R-09:** server role from trusted list; unknown/missing role fail-closed.
- Demo/server projects separated; no fake server success; server only with PRE-AUTH. If PRE-AUTH not approved/ready, server path explicitly deferred; UI-05 demo/local accepted without claiming server-open.
- Logout per PO; session behavior tested.
- Theme shell light/dark; shell contrast/focus baseline; **slate-gate PASS**; no Wave 2 dependency.
- Touch/keyboard core actions; pinch tested via CDP/component/manual.
- UI-17 harness green; independent audit Wave 1 PASS; no open P1.

### 10.2. UI Wave 2

- UI-08, UI-09, UI-10, UI-11, UI-12, UI-13, UI-14, UI-16.
- Mobile Header/nav; full persistence v2 migration; one focus trap primitive; dashboard labels/errors; AI/Comments ARIA; system-wide focus/contrast; responsive tools; BOM keyboard.
- axe critical/serious=0; visual snapshots approved.
- UI-15 not required for Wave 2 unless PO moves it.

### 10.3. UI Wave 3

- UI-15 (if PO approves Wave 3), UI-18…UI-21; docs.
- RU/EN no mixed; SingleLine/DeviceNode light/dark; nav/AuthModal ARIA.
- No new P1/P2; P3 closed/accepted.

### 10.4. Independent audit readiness

- All wave criteria met.
- Reports: tests, traces/screenshots, axe JSON, visual snapshots, manual device checklist, slate-gate output.
- Evidence for R-01/R-02 negative/positive, R-03 validators, R-04 comments, R-05 logout, R-08 migration, R-09 role fail-closed.
- Evidence for R7-01/R7-02/R7-03 source/absence/import-cycle and separate editor/ui cache; R6-01/R6-02/R6-03 selector sanitization/closure/cache revision matrix; N-07/R5-01/R5-03/R5-04/R5-05 snapshot/clone; N-08/R5-02 ownership/guest limitation; N-09 terminology/typecheck.
- Known limitations; no open P1; no production GO; no external actions.

### 10.5. Definition of Done

- Typecheck/lint/test/test:ui/test:e2e/test:a11y/build green.
- Slate-gate green: `node scripts/check-ui-theme-tokens.mjs`; 0 `slate-*` outside allowlist.
- Selector sanitization/closure/cache revision/source/import-cycle/clone/ownership tests green; no mutable graph refs; no cross-user local access through UI.
- axe critical/serious=0; no unrelated changes; no secrets; no console.log.
- Screenshots/traces for UI; rollback clear.
- PR belongs to one wave; no Wave 1/2 mixing.

---

## 11. Зависимости и риски

| Риск/зависимость | Влияние | Вероятность | Митигация |
|---|---|---|---|
| **Web auth отсутствует** (`apiClient` без Authorization; `setAuthTransport` не вызывается) | **Критическое**: server project load 401; UI-05 server path blocked | Высокая | PRE-AUTH: auth transport/token wiring; 401/403 tests; do not fake success. Backend role checks already exist |
| Demo/local/server ID confusion (N-02/N-06) | Высокое: wrong project/no open | Высокая | Full `ProjectRef` union; demo `project-<hex>`, local `local-<uuid>`, server UUID; regex/UUID validators; local repo; no casts; test wording fixed |
| Trusted load bypass (R-01/N-01) | **Критическое**: read-only bypass via public action | Высокая | `editorRuntime` store factory + private `applyLoadedProject` port; public facade without `setState`; lint boundary; direct-import/raw-store negative tests |
| Mutable snapshot/selector bypass (R7-01/R7-02/R7-03/R6-01/R6-02/R6-03/N-07/R5-01/R5-03/R5-04/R5-05) | **Критическое**: client mutates graph via selector/snapshot; stale cache; ui/editor source mismatch | Высокая | `toPublicEditorState` sanitization before selector; only editorStore fields; ui fields via useUiStore; no cycle; runtime primitive result; versioned editor cache; ui separate; clone/fail-closed; source/absence matrix |
| Demo-open/edit conflict (R-02/N-03) | Высокое: client can't open demo or can edit/undo | Высокая | Separate demo-open vs demo-edit; guard undo/redo/all graph paths; role tests |
| Local ownership/guest (N-08/R5-02) | Высокое: cross-user local access **through UI**; not tamper-proof | Средняя | ownerId/createdBy/scope UI isolation; owner-only Read/Update/Delete; guest in-memory sandbox; migration/quarantine; explicit localStorage/devtools limitation; no fake crypto |
| Demo/local repository missing (N-02) | Высокое: local branch not implementable | Высокая | `voltwirecraft.projects.local.v2` schema; CRUD; ownership; `ProjectGraphSchema`; legacy `project-<hex>` → demo |
| Graph schema invalid (N-04) | Высокое: corrupt graph in store | Средняя | `ProjectGraphSchema.parse` before apply; invalid → no store change; local record schema; tests |
| Rename scope/terminology (N-05/N-09) | Среднее: typecheck/landing breakage | Средняя | Rename `DemoCatalogId` across demoProjects/Landing/Header/App/editorStore/tests; `DemoProjectId` only demo, `LocalProjectId` local |
| Direct mutation path (N-03) | Высокое: client can undo/redo/edit | Средняя | Guard all paths; tests each path |
| Server role unknown/stale (R-09) | Высокое: wrong edit rights | Средняя | Role only from `authStore.projects`/session; missing/unknown → fail-closed; 403 handling |
| Comments policy mismatch (R-04) | Среднее: unauthorized comments | Средняя | UI-03 + commentsStore guard; PO variant tests |
| Logout stale data (R-05) | Высокое: previous graph/role visible | Средняя | Full session reset; tests for role/serverProjectId/graph/comments |
| Slate-gate false pass (R-06) | Среднее: incomplete light theme | Средняя | Node gate exact scope/allowlist; fixture tests; CI |
| UI-06 file conflicts | Высокое: merge/regressions | Высокая | Serialize UI-06 after UI-01…05; one owner per shell file; no parallel UI-06 |
| Theme contrast/focus | Среднее/высокое | Средняя | UI-06 shell baseline; UI-13 system-wide; axe/visual |
| Panel persistence precedence | Среднее: auto-overlay/mobile | Средняя | Exact v1/v2 keys; v2 wins; mobile default wins; migration tests |
| Fieldset blocks close/toggle | Среднее: client trapped | Средняя | Move controls outside disabled fieldset; tests |
| Playwright pinch unsupported | Среднее: false acceptance | Высокая | CDP Chromium-only + component + manual; mark limitation |
| Test deps/CI runtime | Среднее | Средняя | PO approval; cache; `--with-deps`; deterministic mocks |
| UI-15 P2 deferral | Среднее: mixed language | Средняя | PO approval; fallback Wave 2 |
| Export client policy | Среднее: data exposure/UX | Средняя | PO decision; test chosen variant |
| Logout clears local projects | Среднее: data loss | Средняя | PO decision; explicit labels; tests |
| Modal/focus regressions | Среднее | Средняя | One focus-trap primitive; component/e2e |
| LocalStorage corruption | Низкое | Низкая | Versioned schema; reset; safe defaults |
| i18n gaps | Низкое | Средняя | RU/EN parity; new strings both |
| Browser/device differences | Среднее | Средняя | Playwright WebKit/Chromium; manual devices |
| Backend role checks | **Уже реализованы** (`ProjectPolicyService`, `ProjectAccessGuard`, `@ProjectScoped({role:'write'})`); gap — web auth | — | Do not create duplicate backend policy; integrate web auth |

### 11.1. PRE-AUTH-01 — внешняя auth-зависимость

| Поле | Значение |
|---|---|
| Тип | Внешняя предпосылка, **не** одна из 21 UI-задач; не входит в текущий UI scope |
| Owner | Auth/Platform lead (назначается PO; имя не выдумывается) |
| Scope | Web auth transport/token wiring; `apiClient` Authorization/cookie; `authStore.setAuthTransport` registration; 401/403 handling; session refresh; E2E auth contract |
| Acceptance | 401 без auth; 200 с auth; 403 client write; token/cookie per PO; no token in localStorage for cookie/memory variants; server project load E2E; security review |
| Dependencies | Backend session/auth endpoints, CORS/CSRF, PO approval, test environment; **backend changes — отдельный PO scope** |
| Variants | A: external task (parallel, server path only after done); B: Wave 1 demo/local-only, server path deferred |
| Recommendation | **B для Wave 1** + A как отдельная внешняя задача; не блокировать UI Wave 1 server path без PO approval |

Детали вариантов и влияние на UI-05 — §14.3.1.

---

## 12. Рекомендуемый порядок исполнения

### 12.1. Wave 1

1. UI-17 harness skeleton.
2. UI-01 layout + minimal panel persistence.
3. UI-02 Drawer.
4. UI-05 project source/open (server blocked until PRE-AUTH).
5. UI-03 read-only + trusted load.
6. UI-04 logout/confirm (PO decision).
7. UI-06 theme shell (sequential; no parallel).
8. UI-07 touch/keyboard.
9. Full Wave 1 regression + independent audit.

### 12.2. Wave 2

1. UI-08 Header mobile; UI-13 system-wide focus/contrast.
2. UI-10 Dialog primitive.
3. UI-11 Dashboard; UI-12 AI/Comments.
4. UI-14 tool overlays; UI-09 full persistence.
5. UI-16 BOM keyboard.
6. Full Wave 2 regression.

### 12.3. Wave 3

1. UI-15 (if PO approves Wave 3).
2. UI-18, UI-19, UI-20, UI-21.
3. Docs/polish.

**PR slicing:** UI-01+UI-02; UI-05+UI-03 after trusted load; UI-04 separate; UI-06 separate; UI-07 separate; UI-17 separate. No UI-04+UI-10. No Wave 1/2 mixing.

---

## 13. PO approval checklist

- [ ] Утвердить Revision 8 и границы волн; UI-01…UI-07 не исключаются.
- [ ] Утвердить R7-01 remove uiStore fields from PublicEditorState; read via useUiStore; no cycle.
- [ ] Утвердить R7-02 separate editor/ui revisions/cache; no shared revision.
- [ ] Утвердить R7-03 per-field source/absence tests.
- [ ] Утвердить R6-01 sanitized `toPublicEditorState` input/closure rejection.
- [ ] Утвердить R6-02 полную revision invalidation/atomic cache.
- [ ] Утвердить R6-03 точный PublicEditorState/NaN/Infinity matrix.
- [ ] Утвердить R5-01 selector runtime isolation/`PublicEditorState`.
- [ ] Утвердить R5-02 local ownership UI-only threat model.
- [ ] Утвердить R5-03 versioned snapshot cache/stable identity.
- [ ] Утвердить R5-04 clone/fail-closed/stale tests.
- [ ] Утвердить R5-05 расширенную matrix.
- [ ] Утвердить N-01 `editorRuntime` bridge/facade и direct-import/raw-store tests.
- [ ] Утвердить N-02 demo/local/server model + local repository v2 schema.
- [ ] Утвердить N-03 guard undo/redo и всех graph mutations.
- [ ] Утвердить N-04 `ProjectGraphSchema` validation.
- [ ] Утвердить N-05 `DemoCatalogId` rename scope.
- [ ] Утвердить N-06 test wording/model.
- [ ] Утвердить N-07 deep-frozen snapshot contract и negative matrix.
- [ ] Утвердить N-08/R5-02 local ownership UI-only threat model/guest sandbox/migration.
- [ ] Утвердить N-09 demo/local/server terminology.
- [ ] Утвердить R-01/R-02 архитектуру trusted load + demo-open/edit.
- [ ] Утвердить R-03 `ProjectRef` demo/local/server.
- [ ] Утвердить R-04 comments policy (§14.4).
- [ ] Утвердить R-05 полный logout reset (§14.1).
- [ ] Утвердить R-06 slate-gate scope/allowlist.
- [ ] Утвердить R-07 PRE-AUTH-01 variant A/B (§14.3.1).
- [ ] Утвердить UI-17 в Wave 1; dev dependencies/CI/Playwright browsers.
- [ ] Утвердить роль-матрицу и export client (§14.4).
- [ ] Утвердить demo/server policy (§14.2).
- [ ] Утвердить UI-15 Wave 3 или перенос в Wave 2 (§14.5).
- [ ] Утвердить keyboard drawing approach.
- [ ] Утвердить localStorage layout (v1/v2, no sensitive data).
- [ ] Утвердить `index.html` theme bootstrap/`lang`/title.
- [ ] Утвердить browser/device matrix/WCAG 2.2 AA.
- [ ] Утвердить PR sequence и independent audit after Wave 1.

---

## 14. Вопросы для решения PO

> Ниже — варианты и рекомендации Agent 2. PO-решения по 14.1–14.6/14.3.1 **зафиксированы**; авторитетные записи — `V091_UI_WAVE1_PO_DECISION_PACKAGE.md` и `V091_UI_WAVE1_PO_DECISION_LOG.md`. План отражает утверждённые варианты и не заменяет эти записи.

### 14.1. UI-04 — Logout: projects и invites

**Контекст:** текущий `signOut()` очищает только `user`; `projects`/`invites` остаются гостю (осознанное поведение). План не должен менять продуктовую модель без PO. **Полный session reset обязателен независимо от варианта:** `activeProjectRole=null`, `serverProjectId=null`, graph → empty/guest, active project/source → none, selection/undo/redo/background reset, comments cleared/closed, guest sandbox cleared, `uiStore.activePanelId/auditIssues/drawer/gostPanelOpen` reset. Варианты ниже определяют только судьбу `projects`/`invites`/local demo.

| Вариант | Описание | Плюсы | Минусы | Безопасность/совместимость/сроки |
|---|---|---|---|---|
| A | Очищать `user`, `projects`, `invites` + полный reset | Максимальная privacy на общем устройстве | Потеря локальных demo/cloud-ссылок; смена поведения | Security +; UX/совместимость −; сроки + |
| B | Очищать `user` + полный reset; projects/invites оставить гостю (текущее) | Нет потери локальных данных; просто | На общем устройстве видны названия/роли проектов | Security −; UX +; сроки 0 |
| C | Очищать auth/cloud session + полный reset; сохранять только явно локальные demo с badge `Local`; cloud скрыть до re-auth | Баланс privacy и локального demo | Нужна маркировка source; сложнее тесты | Security +/−; UX +; сроки + |

**Рекомендация:** **C** как целевая модель; **B** — минимальное изменение; **A** — если устройство общее и privacy приоритетна.  
**PO decision:** **APPROVED — C**. Очищать auth/cloud session + полный reset; сохранять только явно локальные demo с badge `Local`; cloud скрыть до re-auth.  
**Статус:** **APPROVED — C** (авторитетная запись: `V091_UI_WAVE1_PO_DECISION_PACKAGE.md`, `V091_UI_WAVE1_PO_DECISION_LOG.md`).

### 14.2. UI-05 — Demo/local vs server projects

**Контекст:** dashboard сейчас создаёт demo-ID `project-<hex>`; server-проекты создаются через API, но не попадают в dashboard.

| Вариант | Описание | Плюсы | Минусы | Влияние |
|---|---|---|---|---|
| A | Dual-source: dashboard показывает Demo/Local + Server с badges; demo открывается локально, server — через API | Работает без auth; явно разделяет источники; сохраняет demo | Нужна синхронизация server list; UI сложнее | Security: нет ложного server success; совместимость +; сроки + |
| B | Server-only dashboard; demo — отдельный раздел/лендинг | Единый source; проще auth | Wave 1 blocked without auth; demo UX страдает | Security +; совместимость −; сроки + |
| C | Wave 1 demo/local only; server projects — отдельная волна после auth | Реализуемо сейчас; нет ложного success | UI-05 P1 не закрывает server-open | Security +; совместимость +; сроки − для server |

**Рекомендация:** **A** как целевая; **C** как fallback, если PRE-AUTH не готов. Не выдавать demo за server.  
**R-03/N-02/N-08/N-09/R5-02 constraints:** demo — `project-<hex>`, local — `local-<uuid>`, server — UUID; local repository `voltwirecraft.projects.local.v2` with ownerId/createdBy; **local ownership — UI/data isolation only, not security against devtools/localStorage tamper**; guest sandbox separate/in-memory; server role только из `authStore.projects`/session; нет роли — fail-closed, без default edit.  
**PO decision:** **APPROVED — C, Wave 1 demo/local only**; server projects — отдельная волна после auth; server auth/server project loading — **DEFERRED**.  
**Статус:** **APPROVED — C (Wave 1)** (авторитетная запись: Package/Log).

### 14.3. UI-05 — Auth transport и token

**Контекст:** `apiClient` не передаёт auth; backend требует `request.user`; `setAuthTransport` не вызывается. Это предпосылка, не реализованная функция.

| Вариант | Описание | Плюсы | Минусы | Влияние |
|---|---|---|---|---|
| A | HttpOnly Secure SameSite cookie + `credentials: include`; backend session | Токен не доступен JS; XSS-устойчивее | Нужны CORS/CSRF/session настройки; backend changes | Security +; совместимость +/−; сроки + |
| B | Bearer access token в памяти + refresh; `Authorization` header | Гибко; без cookie CSRF | Нужен refresh/rotation; token в памяти | Security +/−; совместимость +; сроки + |
| C | Wave 1 mock/local only; real server auth — отдельная зависимость | Не блокирует UI-05 demo; честно | Server-open не работает | Security +; UX −; сроки − |

**Рекомендация:** **A** как целевая production-модель; **C** для Wave 1, если A не утверждён/не готов. Не считать UI-05 server-path закрытым без auth tests.
**PO decision:** **APPROVED — C, Wave 1 demo/local only**; real server auth — отдельная зависимость, **DEFERRED**.  
**Статус:** **APPROVED — C (Wave 1)** (Package/Log).

#### 14.3.1. PRE-AUTH-01 — внешняя задача или demo/local-only

| Вариант | Описание | Технические предпосылки | Backend/CORS/CSRF | Влияние на UI-05 | Риски/сроки |
|---|---|---|---|---|---|
| A | PRE-AUTH-01 — отдельная внешняя задача с owner/scope/acceptance; UI-05 server path ждёт её | Auth transport, token/cookie, `setAuthTransport`, `apiClient` auth, 401/403, refresh | Нужны backend session/auth endpoints, CORS/CSRF, security review — **вне текущего UI scope** | Server-open становится доступен после A; Wave 1 может быть заблокирован по срокам | Высокая координация; сроки +; риск незапланированного backend scope |
| B | Wave 1 demo/local-only; server project loading переносится до готовности auth transport | UI-05 demo/local; server path explicitly disabled; no fake success | Не требуются в UI scope | UI-05 P1 закрывает demo/local; server-open — отдельная волна/задача | Меньше зависимостей; server UX позже; риск, что P1 server-open не закрыт |

**Рекомендация:** **B для Wave 1** + **A как отдельная внешняя задача** после PO approval. Это сохраняет non-goals и не маскирует отсутствие auth.  
**PO decision:** **APPROVED — B**. Wave 1 demo/local-only; server project loading отложен; **PRE-AUTH-01 A — NOT STARTED**, внешняя задача не запускается.  
**Статус:** **APPROVED — B** (Package/Log).

**Если A не утверждён:** UI-05 acceptance ограничивается demo/local; server path не считается закрытым и не тестируется как успешный.  
**Если A утверждён:** server path acceptance включает 401/200/403, role source, CORS/CSRF evidence и security review.

### 14.4. UI-03 — Client role: доступные действия

| Вариант | Просмотр/навигация | Export | Comments | Edit | Плюсы | Минусы | Влияние |
|---|---|---|---|---|---|---|---|
| A (рекомендуется) | Да | Да (read-only) | Добавлять; не resolve | Нет | Полезный read-only сценарий; export не мутирует; collaboration | Export/comments могут раскрыть данные; нужна модерация | Security +/−; compatibility +; сроки + |
| B | Да | Нет | Нет | Нет | Минимальная surface/data exposure | Меньше пользы для client; ломает текущий comments flow | Security +; UX −; сроки + |
| C | Да | Да | Нет | Нет | Баланс: export есть, comments закрыты | Нет collaboration; export risk | Security +/−; UX +/−; сроки + |

**Comments policy:** просмотр comments разрешён client во всех вариантах; **resolve/reopen/delete/edit всегда запрещены client**; добавление — только A (B/C — скрыть/disable textarea и send). `CommentsDrawer`/`commentsStore` входят в UI-03 files/acceptance; UI-12 отвечает за ARIA.  
**Export policy:** read-only export разрешён только A/C; B — запрещён; запрет/разрешение должны быть явными, не скрытыми.  
**Рекомендация:** **A**, с явным PO approval на export и comments. Если данные чувствительны — **C**.  
**PO decision:** **APPROVED — A**: view/navigation, read-only export, comments add without resolve; edit denied.  
**Статус:** **APPROVED — A** (Package/Log).

### 14.5. UI-15 — место в Wave 3

| Вариант | Описание | Плюсы | Минусы | Влияние |
|---|---|---|---|---|
| A | Оставить Wave 3; PO явно утверждает deferral P2 | Меньше конфликтов; не блокирует Wave 1/2 | EN остаётся смешанным дольше; P2 отложен | Security 0; UX −; сроки + |
| B | Перенести в Wave 2 после UI-06 | Закрывает P2 раньше; лучше EN UX | Добавляет scope/конфликты с UI-12/UI-19 | Security 0; UX +; сроки + |
| C | Split: quick commands/DeviceNode labels в Wave 2; полный i18n/docs в Wave 3 | Ранний видимый эффект; меньше scope | Два PR; нужна координация | Security 0; UX +/−; сроки + |

**Рекомендация:** **A** при явном PO approval; **B**, если PO требует все P2 до Wave 2 exit. Обоснование A: UI-15 не блокирует безопасность/read-only/open; файлы уже меняются в Wave 1/2; deferral снижает конфликты.  
**PO decision:** **APPROVED — A: UI-15 остаётся в Wave 3**.  
**Статус:** **APPROVED — A (Wave 3)** (Package/Log).

### 14.6. Тестовая инфраструктура

| Вариант | Описание | Плюсы | Минусы | Влияние |
|---|---|---|---|---|
| A (рекомендуется) | Testing Library + jsdom + Playwright + axe + CI | Объективная приёмка P1; browser/a11y | Dev deps, CI time, lockfile | Security 0; качество +; сроки + |
| B | Component + axe only; browser manual | Меньше deps/CI | Нет автоматического responsive/e2e | Security 0; качество −; сроки + |
| C | Staged: component now; Playwright later | Ранний старт | P1 acceptance без browser tests; риск | Security 0; качество +/−; сроки + |

**Рекомендация:** **A**. Без установки пакетов можно подготовить test plan, manual checklist и static grep, но нельзя утверждать автоматическую проверку responsive/a11y.  
**PO decision:** **APPROVED — A (только архитектура тестирования)**. Установка зависимостей, изменения package/lock и CI **не разрешены**; 14.6 не является разрешением на реализацию или установку инфраструктуры тестирования.  
**Статус:** **APPROVED — A (architecture; deps/CI not approved)** (Package/Log).

---

## 15. Соответствие R-01–R-09

| ID | Исходная проблема | Принятое техническое решение | Изменённые разделы | Результат / критерий | Остаточный риск |
|---|---|---|---|---|---|
| R-01 | Trusted load доступен как публичное действие store | `editorRuntime` store factory + private `applyLoadedProject` port; `projectSession` same closure; public facade without setState; no public `loadGraph`/`replaceGraph`; direct-import/raw-store tests | §5.4, §5.6, AD-02.1, §9.4, §10.1 | Client не может передать произвольный graph; negative direct-load/import test; client открывает разрешённый проект; owner/engineer редактируют | Facade refactor; lint boundary |
| R-02 | Demo-open конфликтует с read-only | Demo-open (`ProjectRef.kind='demo'`, read-only) отделён от demo-edit (`openDemoCatalog`/Header); `loadDemoProject` edit только owner/engineer; undo/redo guarded | §5.4/§5.4.1, §5.6, §9.4.1, §10.1 | Client demo-open PASS; client demo-edit/undo/redo DENY; owner/engineer both PASS | Demo graph source/legacy migration |
| R-03 | `ProjectRef` не содержит local; demo-ID не типизирован | `DemoProjectId=\`project-${string}\`` only demo, `LocalProjectId=\`local-${string}\`` only local, `ServerProjectId=Uuid`; full union; regex/UUID; local repository `voltwirecraft.projects.local.v2` with ownerId; no casts | §3.3, §5.6/§5.6.1, AD-05, §9.2, §14.2 | Demo/local/server badges match type; demo/local open via repository; no ID mixing; ownership | Legacy conversion/local repo tests |
| R-04 | Comments policy не в UI-03 files/acceptance | `CommentsDrawer`/`commentsStore` включены в UI-03; view always, add per PO A, resolve always denied; tests | §5.4, §9.4.2, §14.4, §10.1 | Comments behavior matches PO; client cannot resolve; add allowed only A | PO choice A/B/C |
| R-05 | Logout не сбрасывает role/serverProjectId/graph | Full reset: user, projects/invites per PO, role, serverProjectId, graph, active project/source, comments, selection/history, relevant uiStore fields | §5.5, §9.4.3, §14.1, §10.1 | No stale graph/role/comments; web/desktop behavior specified | PO choice projects/invites/local |
| R-06 | Нет gate на hardcoded `slate-*` | Proposed Node script exact shell scope; allowlist canvas/brand; CI exit 1; fixture positive/negative/allowlist | §5.7, AD-04, §9.4.4, §9.12, §10.1 | Gate PASS on shell; 0 `slate-*` outside allowlist; fixture fails correctly | Tooling approval; false positives |
| R-07 | PRE-AUTH-01 без owner/acceptance; backend вне scope | §11.1 external task: owner, scope, acceptance, dependencies; §14.3.1 variant A external vs B demo/local-only; recommend B + A parallel | §5.6, §9.3, §11.1, §14.3.1 | A: 401/200/403 + security review; B: server path explicitly deferred, no fake success | External backend/CORS/CSRF/timeline |
| R-08 | Ключи layout v1/v2 не точны | Exact full keys, payload/schemaVersion, read/write order, v2 wins, migration, corrupted/unknown defaults, reset | §5.2, §6.3, AD-01, §9.4.5 | v1→v2 test; both v2 wins; corrupted safe; no auto-overlay | Migration edge cases |
| R-09 | `ProjectRef.server.role` не имеет источника | Role only from `authStore.projects`/session; missing/unknown/stale → fail-closed; `ProjectDto` role absent; backend authoritative | §5.6, AD-05, §9.2, §9.4, §14.2 | Server open only with known role; unknown → error/no edit; 403 handled | Future session API |

### 15.1. M-01–M-06 (сохранены)

| ID | Исходная проблема | Принятое техническое решение | Изменённые разделы | Результат / критерий | Остаточный риск |
|---|---|---|---|---|---|
| M-01 | UI-01 зависит от UI-09 Wave 2 | Минимальная persistence панелей в Wave 1 (`layout.panels.v1`); UI-09 расширяет до v2 | §4, §5.2, §6.3, AD-01, §9.5, §10.1 | UI-01 acceptance не ссылается на UI-09; reload панелей проверен в Wave 1 | UI-09 migration v1→v2 |
| M-02 | Demo-ID vs server UUID | `ProjectRef` union; badges Demo/Local/Server; UUID только server; sync server list | §5.6, §9.2, AD-05, §11, §14.2 | Demo открывается; server — только при PRE-AUTH; no UUID parse demo; server appears in dashboard после sync | PO policy A/B/C |
| M-03 | Нет auth transport | PRE-AUTH: auth transport/token; UI-05 server path blocked until proof; no fake success | §3.3, §5.6, §9.3, §11, §14.3 | 401 without auth; 200 with auth; 403 client write; test in PR gate | Auth implementation/back-end/CORS |
| M-04 | `setGraph` guard blocks load | Module-private `projectSession`/`ProjectSelection`; no public load action; mutators guarded | §5.4, §5.6, AD-02, §9.4, §10.1 | Client loads project; edit no-op; owner/engineer edit; no PUT | Trusted path misuse; tests |
| M-05 | UI-06 parallel conflicts | Serialize UI-06 after UI-01…UI-05; UI-07 after UI-06; one owner per shell file | §5.1, §5.7, §5.10, §12, §13 | No parallel PR on same shell file; conflict-free merge | Schedule longer |
| M-06 | UI-06 contrast/focus depends on UI-13 | UI-06 owns shell contrast/focus baseline; UI-13 Wave 2 system-wide hardening; no prerequisite | §5.7, §6.7, AD-04, §9.10, §10.1 | Shell contrast ≥4.5; visible focus; UI-13 not required for UI-06 | Remaining components hardened in UI-13 |

### 15.2. Дополнительные исправления F-07…F-20

| ID | Исправление | Раздел |
|---|---|---|
| F-07 | Logout variants A/B/C; PO decision | §14.1 |
| F-08 | Pinch: CDP Chromium-only + component + manual; no `page.touchscreen` pinch | §5.8, §9.7 |
| F-09 | UI-15 conditional Wave 3 with PO approval/fallback | §7.2, §14.5 |
| F-10 | Responsive defaults + persisted precedence | §5.2, §9.5 |
| F-11 | UI-01 panel toggles; UI-08 Header/nav one owner | §5.2, §6.2 |
| F-12 | One Drawer/focus primitive; UI-10 extends | §5.3, §6.4, AD-06 |
| F-13 | UI-04 separate PR; no UI-04+UI-10 | §5.5, §12 |
| F-14 | Backend role checks exist; gap = web auth | §3.3, §11, §14.3 |
| F-15 | Close/toggle outside `fieldset disabled` | §5.2, §5.4, §9.4 |
| F-16 | Stronger overflow/canvas/Header assertions | §9.6 |
| F-17 | Title/graph name canonical rule | §5.6 |
| F-18 | Export client PO decision | §14.4 |
| F-19 | `--with-deps`; `test` vs `test:ui` | §5.9, §9.11 |
| F-20 | UI-06 shell only; UI-18/19 own SingleLine/DeviceNode | §5.7, AD-04 |

### 15.3. N-01–N-06

| ID | Проблема | Решение | Разделы | Критерий |
|---|---|---|---|---|
| N-01 | Нет runtime-private bridge/facade | `editorRuntime` store factory + private `applyLoadedProject` port; `projectSession` same closure; facade без setState; lint boundary; negative direct-import/raw-store tests | §5.4, §5.6, AD-02.1, §9.4, §10.1 | Client не может вызвать private loader/store setter; UI-05 works; owner/engineer edit |
| N-02 | Demo/local ID противоречие; нет local repository | Demo `project-<hex>`, local `local-<uuid>`, server UUID; local repo `voltwirecraft.projects.local.v2` schema/ownerId/guest sandbox; legacy `project-<hex>` → demo | §3.3, §5.6.1, AD-05, §9.2, §10.1 | Demo/local/server separate; local repo tests; no cast |
| N-03 | undo/redo/прямые graph mutations вне guard | Guard все пути: setGraph/commitGraph/undo/redo/loadDemoProject edit/applyProposedGraph/setBackground/setProjectName/all mutators; test each | §5.4.1, §9.4, §10.1 | Client denied each path; owner/engineer allowed |
| N-04 | Нет обязательной `ProjectGraphSchema` validation | Parse before apply for demo/local/server; validate title/ID/role; invalid → no store change; local record schema+ownership | §5.6, AD-02.1, §9.4, §10.1 | Invalid graph rejected; valid fixtures pass |
| N-05 | Rename scope неполон | Add `demoProjects.ts`, `LandingPage.tsx`, `Header.tsx`, `App.tsx`, `editorStore.ts`, tests to rename scope | §5.6.2, §9.2, §10.1 | Typecheck green; catalog/landing/header work; no old catalog `DemoProjectId` |
| N-06 | Test wording project-hex → local | Fix to project-hex → demo; local-`<uuid>` → local; legacy explicit | §5.6, §5.6.1, §9.2 | Test data/names match regex/types |

### 15.4. N-07–N-09

| ID | Проблема | Решение | Разделы | Критерий |
|---|---|---|---|---|
| N-07 | Selector/snapshot mutable bypass | `PublicEditorState` without graph; runtime primitive-only selector result; graph only via cached frozen `EditorSnapshot`; versioned cache; clone/fail-closed; command returns no graph; negative matrix | §5.4, §5.6, AD-02.2, §9.4, §10.1 | JS graph selector rejected; mutating snapshot/selector/getEditorSnapshot/openProject result does not change store/history; stable identity |
| N-08 | Local ownership/guest sandbox | `LocalProjectRecord` v2 with `ownerId`/`createdBy`/`scope:'user'`; owner-only UI CRUD; guest in-memory sandbox; migration/quarantine; **explicitly UI-only, not security boundary** | §5.6.1, §9.4.6, §10.1, §14.2, AD-05.1 | Owner-only access through UI; guest isolated; other user denied through UI; localStorage/devtools tamper documented as limitation |
| N-09 | Demo/Local terminology | `DemoProjectId` only dashboard demo; `LocalProjectId` local; `DemoCatalogId` catalog; fix all wording | §5.6, §5.6.1, §5.6.2, §9.2 | Types/regex/fixtures/tests consistent; no `project-<hex>` as local |

### 15.5. R5-01–R5-05

| ID | Проблема | Решение | Разделы | Критерий |
|---|---|---|---|---|
| R5-01 | Selector hook может вернуть internal graph | `PublicEditorState` без graph; runtime primitive-only selector result; graph только через `useEditorSnapshot`; JS `s=>s.graph` rejection | §5.4, AD-02.2, §9.4, §10.1 | JS graph selector rejected; store unchanged; client read-only |
| R5-02 | Local ownership from mutable localStorage/authStore | Явный threat model: UI/data isolation only, not security; server projects need trusted auth; no fake crypto; external identity future task | §5.6.1, AD-05.1, §9.4.6, §10.1, §14.2 | No tamper-proof claim; forged ownerId/localStorage documented as limitation |
| R5-03 | Snapshot cache/identity not described | Versioned cache per store revision; `useSyncExternalStore` stable `getSnapshot`; invalidate on commit/load/undo/redo; owner/engineer no-extra-render tests | AD-02.2, §9.4, §9.8, §10.1 | Same snapshot identity without change; new after commit; no render loop |
| R5-04 | Clone fallback/cycles/stale not covered | Plain-JSON graph + `ProjectGraphSchema`; `structuredClone` primary; strict fallback/fail-closed; stale/reuse tests | AD-02.2, §9.4, §10.1 | Cycle/non-cloneable rejected; stale snapshot independent; no partial store |
| R5-05 | Matrix incomplete | Add `id`, `floorPlan`, `walls`, `stampMeta`, `meta`, nested collections, getters/accessors, callbacks, stale/reused snapshot | AD-02.2, §9.4, §9.8, §10.1 | All fields/branches covered; reference isolation/store unchanged |

### 15.6. R6-01–R6-03

| ID | Проблема | Решение | Разделы | Критерий |
|---|---|---|---|---|
| R6-01 | Selector gets raw state; closure captures graph | `toPublicEditorState(raw)` before selector; exact allowlist; no raw even temporary; runtime primitive result; closure/side-effect tests | AD-02.1, AD-02.2, §9.4, §10.1 | `s=>s.graph`/closure/object selector rejected; no internal graph via arg; store unchanged |
| R6-02 | Revision misses status/serverId/role; cache race | Revision invalidates on every snapshot field; atomic state+revision+cache; per-trigger tests | AD-02.2, §9.4, §10.1 | No stale snapshot; new identity on each trigger; same identity unchanged |
| R6-03 | PublicEditorState/list/NaN/Infinity gaps | Exact fields/types/forbidden; NaN/Infinity scenarios; fail-closed | AD-02.2, §9.4, §10.1 | Exact public surface; NaN/Infinity fail-closed; store unchanged |

### 15.7. R7-01–R7-03

| ID | Проблема | Решение | Разделы | Критерий |
|---|---|---|---|---|
| R7-01 | PublicEditorState includes uiStore fields | Remove `activeView`/`themeMode`/`activePanelId`; read via `useUiStore`; editorRuntime/editorStore no uiStore import; allowlist editor fields only | AD-02.1, AD-02.2, §5.4, §9.4, §10.1 | No ui fields in PublicEditorState; no cycle; selectors source correct |
| R7-02 | Shared revision/cache mixes stores | editorStore owns editor revision/cache; uiStore own selectors/subscriptions; no shared revision/cache; ui changes don't invalidate editor snapshot | AD-02.2, §9.4, §10.1 | Editor snapshot identity stable on ui change; ui values fresh; no shared cache |
| R7-03 | No per-field source/absence test | Source column for every field; ui fields/readOnly/forbidden absent; import-cycle test | AD-02.2, §9.4, §10.1 | Each field from correct store; forbidden absent; no cycle |

---

## 16. Оставшиеся открытые вопросы и риски

1. **R7-01** — remove uiStore fields from PublicEditorState; useUiStore for activeView/theme/panel; no editor→ui import.
2. **R7-02** — separate editor/ui revisions/cache; no shared cache.
3. **R7-03** — per-field source/absence/import-cycle tests.
4. **R6-01** — `toPublicEditorState(raw)` sanitization before selector; exact allowlist; closure/side-effect tests; no raw state.
5. **R6-02** - revision invalidation for status/serverId/role/source/selection; viewport-only keeps identity; graph content invalidates; atomic cache; no stale snapshot.
6. **R6-03** — exact PublicEditorState fields; NaN/Infinity fail-closed; expanded matrix.
7. **R5-01** — sanitized `PublicEditorState`/runtime selector rejection; JS graph selector test; graph only via `useEditorSnapshot`.
8. **R5-02** — local ownership UI-only threat model; no tamper-proof claim; server projects need trusted auth.
9. **R5-03** — versioned snapshot cache/stable identity; React `useSyncExternalStore`; no extra re-render.
10. **R5-04** — clone/fail-closed for cycles/non-cloneable; stale/reuse tests.
11. **R5-05** — full matrix `id`/`floorPlan`/`walls`/`stampMeta`/`meta`/getters/callbacks/stale.
12. **N-01** — `editorRuntime` facade/private port refactor; direct-import/raw-store negative tests; lint boundary.
13. **N-02** — local repository v2 schema/ownerId/guest sandbox; legacy `project-<hex>` → demo; no local/demo ID mixing.
14. **N-03** — guard/test for undo/redo and every direct graph mutation.
15. **N-04** — `ProjectGraphSchema` validation before apply.
16. **N-05** — rename `DemoProjectId`→`DemoCatalogId` scope includes `demoProjects.ts`/`LandingPage.tsx`.
17. **N-06** — test wording/data matches demo/local/server regex.
18. **N-07** — deep-frozen snapshot contract; selector/getEditorSnapshot/openProject/command returns no mutable refs; negative matrix.
19. **N-08** — ownerId/guest sandbox/migration/quarantine; UI-only cross-user access limitation.
20. **N-09** — terminology consistency demo/local/server; no `DemoProjectId` for local.
21. **R-01/R-03** — residuals covered by R7-01/R7-03; re-audit required.
22. **R-04/R-05** — comments/logout PO choices.
23. **R-06** — slate-gate tooling/allowlist approval.
24. **R-07/PRE-AUTH-01** — external task A vs Wave 1 demo/local-only B.
25. **R-08** — v1→v2 migration edge cases.
26. **R-09** — server role source/future session API.
27. **UI-05** — demo/local/server visibility policy.
28. **UI-15** — Wave 3 conditional vs Wave 2.
29. **Test deps/CI** — approval и бюджет времени.
30. **Touch/pinch** — real device matrix; CDP Chromium-only limitation.
31. **UI-06 ↔ UI-13** — shell baseline vs system-wide hardening.

---

**Настоящая Revision 8 (R8-01 applied) не является GO/NO-GO и не разрешает реализацию, установку зависимостей, PR, Issues, release/deploy, публикацию C0, доступы или production/staging-операции. Все продуктовые решения и approval — за PO.**
