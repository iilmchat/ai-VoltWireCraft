# VoltWireCraft v0.9.1 — UI Wave 1: PO Decision Package

| Параметр | Значение |
|---|---|
| Документ | `docs/operations/V091_UI_WAVE1_PO_DECISION_PACKAGE.md` |
| Статус | **PO DECISIONS RECORDED / IMPLEMENTATION NOT APPROVED** |
| Репозиторий | `iilmchat/ai-VoltWireCraft` |
| Baseline / HEAD | **`1b3b5eb97bf5534fe5fbe1ba32d81dbf60e09306`** |
| Дата | 2026-12-04 |
| Основание | `V091_UI_EXECUTION_PLAN.md`, Revision 8 (R8-01 applied at planning level) |
| Plan SHA-256 / размер / строки | `3E50FAE83F1AD4CD44EBDB947715DF93568933E7F85D7DD843D7E5E1EA06CA5D` / 131 862 B / 1 464 |
| Статус Revision 8 | **PASS WITH FINDINGS; P1=0, P2=1**; R8-01 applied at planning level |
| Production GO | **НЕ ВЫДАН**; пакет не является Implementation GO, merge/release/deploy approval или Production GO |

> Настоящий пакет фиксирует **утверждённые PO-решения** по 14.1–14.6 и 14.3.1 и **отражает** техническое исправление R8-01, выполненное в `V091_UI_EXECUTION_PLAN.md`. Пакет сам Plan не изменяет и не является его автором. Он не меняет исходный код, тесты, CSS, i18n, package/lock, CI, API/backend/DB или Wave 2B и не устанавливает зависимости. Implementation GO, merge/release/deploy и Production GO **не выданы**.

---

## 1. R8-01 — техническое предварительное условие

| Поле | Значение |
|---|---|
| ID | `R8-01` |
| Severity | **P2** |
| Суть | `viewport` входил в `snapshotRevision`, но отсутствует в public `EditorSnapshot` |
| Влияние | Revision мог инвалидироваться/менять identity без публичного поля; public snapshot и revision/cache могли расходиться по смыслу |
| Блокирует PO Decision Gate? | **Нет**; не является PO-вопросом и не подменяется продуктовым решением |
| Статус | **APPLIED at planning level in `V091_UI_EXECUTION_PLAN.md`** |
| Принятое техническое решение | `viewport` удалён из `snapshotRevision`; viewport-only update сохраняет identity snapshot; graph content update инвалидирует snapshot |
| Тесты | viewport-only identity test; graph-content invalidation test — **описаны как будущие проверки, не реализованы и не пройдены** |
| Критерий | Нет «revision changed, но public snapshot не изменился»; viewport update не создаёт новый snapshot; graph change создаёт новый snapshot |

**R8-01 не входит в 14.1–14.6.** Техническое условие **закрыто на уровне планирования**; tests 30/31 — будущие проверки, не реализованы и не пройдены.

---

## 2. Сводка решений

| № | Вопрос | Варианты | Рекомендация Agent 2 | Статус PO |
|---|---|---|---|---|
| 14.1 | Logout: projects/invites/local demo | A/B/C | **C** | **APPROVED — C** |
| 14.2 | Project sources: demo/local/server | A/B/C | **A**, fallback **C** | **APPROVED — C (Wave 1)** |
| 14.3 | Auth transport | A/B/C | **A** target, **C** Wave 1 fallback | **APPROVED — C (Wave 1)** |
| 14.3.1 | PRE-AUTH-01 | A/B | **B** Wave 1 + **A** external | **APPROVED — B** |
| 14.4 | Client permissions | A/B/C | **A**, fallback **C** | **APPROVED — A** |
| 14.5 | UI-15 placement | A/B/C | **A** with approval; **B** if all P2 before Wave 2 | **APPROVED — A (Wave 3)** |
| 14.6 | Test infrastructure | A/B/C | **A** | **APPROVED — A (architecture; deps/CI not approved)** |

> Рекомендации Agent 2 записаны отдельно; утверждённые решения PO — в колонке «Статус». Implementation GO, установка зависимостей и изменения CI **не выданы/не разрешены**.

---

## 3. 14.1 — Logout: projects и invites

**Суть:** определить, что происходит с `projects`/`invites`/local demo при выходе. Полный session reset обязателен независимо от варианта: `activeProjectRole=null`, `serverProjectId=null`, graph → empty/guest, active project/source → none, selection/undo/redo/background reset, comments cleared/closed, guest sandbox cleared, `uiStore.activePanelId/auditIssues/drawer/gostPanelOpen` reset.

| Вариант | Описание | Последствия | Риски/зависимости |
|---|---|---|---|
| A | Очищать `user`, `projects`, `invites` + полный reset | Максимальная privacy на общем устройстве; локальные demo/cloud-ссылки теряются | Может восприниматься как потеря данных; UX/совместимость −; сроки + |
| B | Очищать `user` + полный reset; projects/invites оставить гостю (текущее) | Нет потери локальных данных; минимальное изменение | На общем устройстве видны названия/роли; security −; UX +; сроки 0 |
| C | Очищать auth/cloud session + полный reset; сохранять только явно локальные demo с badge `Local`; cloud скрыть до re-auth | Баланс privacy и local demo | Нужна маркировка source; сложнее тесты; security +/−; UX +; сроки + |

**Рекомендация Agent 2:** **C** как целевая модель; **B** — минимальное изменение; **A** — если устройство общее и privacy приоритетна.  
**Зависимости:** UI-04; local repository v2; PO-решение по local demo.  
**PO decision:** **APPROVED — C**  
**Комментарий PO:** _не предоставлен_

---

## 4. 14.2 — Project sources: demo/local/server

**Суть:** определить, какие источники проектов показывает dashboard в Wave 1 и как разделены demo/local/server. Demo = `project-<hex>`, local = `local-<uuid>`, server = UUID. Local ownership — **UI/data isolation only**, не security boundary; localStorage/devtools tamper — известное ограничение.

| Вариант | Описание | Последствия | Риски/зависимости |
|---|---|---|---|
| A | Dual-source: dashboard показывает Demo/Local + Server с badges; demo/local открываются локально, server — через API | Работает без auth; явно разделяет источники; сохраняет demo/local | Нужна синхронизация server list; UI сложнее; security: нет ложного server success; сроки + |
| B | Server-only dashboard; demo — отдельный раздел/лендинг | Единый source; проще auth | Wave 1 blocked без auth; demo UX страдает; server role/trusted auth обязательны; сроки + |
| C | Wave 1 demo/local only; server projects — отдельная волна после auth | Реализуемо сейчас; нет ложного success | UI-05 P1 не закрывает server-open; server UX позже; сроки − для server |

**Рекомендация Agent 2:** **A** как целевая; **C** — fallback, если PRE-AUTH не готов. Не выдавать demo за server.  
**Зависимости:** UI-05; PRE-AUTH-01; local repository v2; PO decisions 14.3/14.3.1.  
**PO decision:** **APPROVED — C (Wave 1)**  
**Комментарий PO:** _не предоставлен_

---

## 5. 14.3 — Auth transport

**Суть:** определить целевой способ передачи auth для server projects. Сейчас `apiClient` не передаёт auth; backend требует `request.user`; `setAuthTransport` не вызывается.

| Вариант | Описание | Последствия | Риски/зависимости |
|---|---|---|---|
| A | HttpOnly Secure SameSite cookie + `credentials: include`; backend session | Токен не доступен JS; XSS-устойчивее | Нужны CORS/CSRF/session настройки; backend changes; security +; совместимость +/−; сроки + |
| B | Bearer access token в памяти + refresh; `Authorization` header | Гибко; без cookie CSRF | Нужен refresh/rotation; token в памяти; security +/−; совместимость +; сроки + |
| C | Wave 1 mock/local only; real server auth — отдельная зависимость | Не блокирует UI-05 demo; честно | Server-open не работает; UX −; сроки − |

**Рекомендация Agent 2:** **A** как целевая production-модель; **C** для Wave 1, если A не утверждён/не готов. Не считать UI-05 server-path закрытым без auth tests.  
**Зависимости:** backend session/auth endpoints, CORS/CSRF, security review, test environment — **вне текущего UI scope**.  
**PO decision:** **APPROVED — C (Wave 1)**  
**Комментарий PO:** _не предоставлен_

---

## 6. 14.3.1 — PRE-AUTH-01: внешняя задача или demo/local-only

**Суть:** определить, как управлять внешней auth-зависимостью до реализации server project loading.

| Вариант | Описание | Технические предпосылки | Backend/CORS/CSRF | Влияние на UI-05 | Риски/сроки |
|---|---|---|---|---|---|
| A | PRE-AUTH-01 — отдельная внешняя задача с owner/scope/acceptance; UI-05 server path ждёт её | Auth transport, token/cookie, `setAuthTransport`, `apiClient` auth, 401/403, refresh | Нужны backend session/auth endpoints, CORS/CSRF, security review — **вне текущего UI scope** | Server-open доступен после A; Wave 1 может быть заблокирован по срокам | Высокая координация; сроки +; риск незапланированного backend scope |
| B | Wave 1 demo/local-only; server project loading переносится до готовности auth transport | UI-05 demo/local; server path explicitly disabled; no fake success | Не требуются в UI scope | UI-05 P1 закрывает demo/local; server-open — отдельная волна/задача | Меньше зависимостей; server UX позже; риск, что P1 server-open не закрыт |

**Рекомендация Agent 2:** **B для Wave 1** + **A как отдельная внешняя задача** после PO approval. Это сохраняет non-goals и не маскирует отсутствие auth.  
**Если A не утверждён:** UI-05 acceptance ограничивается demo/local; server path не считается закрытым и не тестируется как успешный.  
**Если A утверждён:** server path acceptance включает 401/200/403, role source, CORS/CSRF evidence и security review.  
**PO decision:** **APPROVED — B**  
**Комментарий PO:** _не предоставлен_

---

## 7. 14.4 — Client permissions

**Суть:** определить, что client может делать в UI. Resolve/reopen/delete/edit comments всегда запрещены client; просмотр comments разрешён во всех вариантах. Export — отдельное продуктовое решение.

| Вариант | Просмотр/навигация | Export | Comments | Edit | Последствия | Риски |
|---|---|---|---|---|---|---|
| A | Да | Да (read-only) | Добавлять; не resolve | Нет | Полезный read-only сценарий; export не мутирует; collaboration | Export/comments могут раскрыть данные; нужна модерация; security +/−; сроки + |
| B | Да | Нет | Нет | Нет | Минимальная surface/data exposure | Меньше пользы; ломает текущий comments flow; security +; UX −; сроки + |
| C | Да | Да | Нет | Нет | Баланс: export есть, comments закрыты | Нет collaboration; export risk; security +/−; UX +/−; сроки + |

**Рекомендация Agent 2:** **A**, с явным PO approval на export и comments. Если данные чувствительны — **C**. Запрет export не должен быть скрытым.  
**Зависимости:** UI-03; `CommentsDrawer`/`commentsStore`; UI-12 ARIA; PO decision по export/comments.  
**PO decision:** **APPROVED — A**  
**Комментарий PO:** _не предоставлен_

---

## 8. 14.5 — UI-15: место в Wave 3

**Суть:** определить, когда закрывать P2-задачу i18n/локализации.

| Вариант | Описание | Последствия | Риски/зависимости |
|---|---|---|---|
| A | Оставить Wave 3; PO явно утверждает deferral P2 | Меньше конфликтов; не блокирует Wave 1/2; EN остаётся смешанным дольше | Security 0; UX −; сроки +; требуется PO approval |
| B | Перенести в Wave 2 после UI-06 | Закрывает P2 раньше; лучше EN UX | Добавляет scope/конфликты с UI-12/UI-19; security 0; UX +; сроки + |
| C | Split: quick commands/DeviceNode labels в Wave 2; полный i18n/docs в Wave 3 | Ранний видимый эффект; меньше scope | Два PR; координация; security 0; UX +/−; сроки + |

**Рекомендация Agent 2:** **A** при явном PO approval; **B**, если PO требует все P2 до Wave 2 exit.  
**Зависимости:** UI-06; UI-12/UI-19; PO approval.  
**PO decision:** **APPROVED — A (Wave 3)**  
**Комментарий PO:** _не предоставлен_

---

## 9. 14.6 — Test infrastructure

**Суть:** определить объём тестовой инфраструктуры и CI для Wave 1.

| Вариант | Описание | Последствия | Риски/зависимости |
|---|---|---|---|
| A | Testing Library + jsdom + Playwright + axe + CI | Объективная приёмка P1; browser/a11y | Dev dependencies, CI time, lockfile; security 0; качество +; сроки + |
| B | Component + axe only; browser manual | Меньше deps/CI | Нет автоматического responsive/e2e; качество −; сроки + |
| C | Staged: component now; Playwright later | Ранний старт | P1 acceptance без browser tests; риск; качество +/−; сроки + |

**Рекомендация Agent 2:** **A**. Без установки пакетов можно подготовить test plan, manual checklist и static grep, но нельзя утверждать автоматическую проверку responsive/a11y.  
**Зависимости:** PO approval на dev dependencies, package/lock, CI job, Playwright browsers.  
**PO decision:** **APPROVED — A (architecture; deps/CI not approved)**  
**Комментарий PO:** _не предоставлен_

---

## 10. Внешние согласования и зависимости

| Зависимость | Требуется для | Статус |
|---|---|---|
| Backend session/auth endpoints, CORS/CSRF, security review | 14.3 A, 14.3.1 A, server projects | **DEFERRED — not in Wave 1**; 14.3 C/14.3.1 B selected |
| PO approval на dev dependencies и CI | 14.6 A | **NOT APPROVED — separate PO approval required** |
| PO approval на local demo policy | 14.1, 14.2 | **APPROVED — 14.1 C / 14.2 C** |
| PO approval на export/comments | 14.4 | **APPROVED — 14.4 A** |
| PO approval на UI-15 placement | 14.5 | **APPROVED — 14.5 A (Wave 3)** |
| R8-01 technical fix (viewport snapshot/revision) | UI Wave 1 before implementation | **APPLIED at planning level; tests 30/31 not implemented/passed** |
| PRE-AUTH-01 owner/scope/acceptance | Server project loading | **APPROVED B — A deferred/not started** |

---

## 11. Границы и подтверждение

- Все семь PO-решений 14.1–14.6 и 14.3.1 **отмечены и записаны как APPROVED** с выбранными вариантами; неотмеченных PO-вопросов нет.
- Рекомендации Agent 2 отделены от решений PO.
- R8-01 указан как техническое предусловие; **закрыт на уровне планирования**, не входит в PO-вопросы.
- **UI Wave 1 ограничен demo/local.** Server auth и server project loading **отложены**; PRE-AUTH-01 A **не запускается**.
- **14.6 A утверждён как архитектура тестов**, но установка зависимостей, package/lock и CI-изменения **не разрешены** без отдельного PO approval.
- Implementation GO, merge/release/deploy approval и Production GO **не выданы**.
- `V091_UI_EXECUTION_PLAN.md` изменён в двух отношениях: **(a)** R8-01 — уточнение статуса и ограничений доказательности; **(b)** синхронизация статусов семи PO-решений 14.1–14.6/14.3.1. Технические решения, состав задач и границы Wave 1 не менялись; Package и Log Plan самостоятельно не редактировали.
- Исходный код, тесты, CSS, i18n, package/lock, CI, API/backend/DB и Wave 2B не изменялись.
- Зависимости не устанавливались; Git/GitHub/GitFlic write-actions, commit, push, merge, PR, Issues, staging/production не выполнялись.

### 11.1. Ограничение доказательности

- Все три документа (Plan, Package, Log) в проверяемом worktree имели статус **untracked**.
- Пустой `git diff` **не подтверждает** отсутствие изменений в untracked-файлах.
- Предыдущая версия Plan отсутствовала в worktree.
- Поэтому исторический diff Plan относительно предыдущей версии **независимо не подтверждён**.
- Проверены **актуальное содержимое и SHA текущей версии** Plan.
- R8-01 **закрыт на уровне планирования**; tests 30/31 **не реализованы и не пройдены**.
- Предыдущая версия не реконструировалась; проверенный исторический diff не заявляется.
