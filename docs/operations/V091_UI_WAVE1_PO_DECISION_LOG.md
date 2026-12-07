# VoltWireCraft v0.9.1 — UI Wave 1: PO Decision Log

| Параметр | Значение |
|---|---|
| Документ | `docs/operations/V091_UI_WAVE1_PO_DECISION_LOG.md` |
| Статус | **PO DECISIONS RECORDED / IMPLEMENTATION NOT APPROVED** |
| Репозиторий | `iilmchat/ai-VoltWireCraft` |
| Baseline / HEAD | **`1b3b5eb97bf5534fe5fbe1ba32d81dbf60e09306`** |
| Дата | 2026-12-04 |
| Source package | `V091_UI_WAVE1_PO_DECISION_PACKAGE.md`; SHA-256 `9964525CB94A4DCFE2A84259EFC9614EFE3B750AEF0EF6AD2BBC64383920E3FB`; 19 707 B / 206 |
| Execution plan | `V091_UI_EXECUTION_PLAN.md`; SHA-256 `3E50FAE83F1AD4CD44EBDB947715DF93568933E7F85D7DD843D7E5E1EA06CA5D`; 131 862 B / 1 464 |
| Production GO | **НЕ ВЫДАН** |
| Implementation GO | **НЕ ВЫДАН** |

> Настоящий Log фиксирует решения PO по вопросам 14.1–14.6 и 14.3.1 и **отражает** техническое применение R8-01, выполненное в плане; Log сам Plan не редактирует. Он не разрешает реализацию, установку зависимостей, изменения CI, merge, release, deploy или Production GO.

---

## 1. Решения PO

| ID | Вопрос | Решение PO | Статус | Комментарий |
|---|---|---|---|---|
| 14.1 | Logout: projects/invites/local demo | **C** | **APPROVED** | Очищать auth/cloud session + полный reset; сохранять только явно локальные demo с badge `Local`; cloud скрыть до re-auth |
| 14.2 | Project sources | **C для Wave 1** | **APPROVED** | Wave 1 demo/local only; server projects — отдельная волна после auth |
| 14.3 | Auth transport | **C для Wave 1** | **APPROVED** | Mock/local only в Wave 1; real server auth — отдельная зависимость |
| 14.3.1 | PRE-AUTH-01 | **B** | **APPROVED** | Wave 1 demo/local-only; server project loading отложен; PRE-AUTH-01 A не запускается |
| 14.4 | Client permissions | **A** | **APPROVED** | Просмотр/навигация, read-only export, comments add без resolve; edit запрещён |
| 14.5 | UI-15 placement | **A — Wave 3** | **APPROVED** | UI-15 остаётся в условной Wave 3 |
| 14.6 | Test infrastructure | **A** | **APPROVED** | Testing Library/jsdom/Playwright/axe/CI как архитектура; установка зависимостей и CI-изменения требуют отдельного PO approval |

**Неотмеченных PO-вопросов нет.** Все семь пунктов 14.1–14.6 и 14.3.1 имеют явное решение. Молчание PO не интерпретировалось как согласие.

---

## 2. R8-01 — техническое применение

| Поле | Значение |
|---|---|
| ID | `R8-01` |
| Severity | **P2** |
| Решение | Убрать `viewport` из `snapshotRevision`; viewport-only update сохраняет identity public `EditorSnapshot`; graph content update инвалидирует snapshot |
| Статус | **APPLIED at planning level in `V091_UI_EXECUTION_PLAN.md`** |
| Тесты | viewport-only identity test; graph-content invalidation test — **описаны как будущие проверки, не реализованы и не пройдены** |
| Границы | Не является PO-вопросом; не меняет продуктовые решения 14.1–14.6 |

---

## 3. Границы исполнения

| Параметр | Значение |
|---|---|
| UI Wave 1 scope | **demo/local only** |
| Server auth / server project loading | **DEFERRED**; не входит в Wave 1 |
| PRE-AUTH-01 A | **NOT STARTED**; не запускается |
| Client permissions | **14.4 A**: view/navigation, read-only export, comments add, no resolve; edit denied |
| UI-15 | **Wave 3** |
| Test infrastructure | **14.6 A architecture approved**; dependency install, package/lock and CI changes **NOT APPROVED** |
| Implementation GO | **NOT ISSUED** |
| Merge/release/deploy | **NOT APPROVED** |
| Production GO | **NOT ISSUED** |
| Backend/API/DB/Wave 2B/infrastructure | **NOT CHANGED** |
| Dependencies | **NOT INSTALLED** |
| Git/GitHub/GitFlic write-actions | **NOT PERFORMED** |

---

## 4. Согласованность документов

- Решения 14.1–14.6 и 14.3.1 совпадают с пакетом `V091_UI_WAVE1_PO_DECISION_PACKAGE.md`.
- `V091_UI_EXECUTION_PLAN.md` изменён в двух отношениях: **(a)** R8-01 — уточнение статуса и ограничений доказательности; **(b)** синхронизация статусов семи PO-решений 14.1–14.6/14.3.1. Технические решения, состав задач и границы Wave 1 не менялись; Package и Log Plan самостоятельно не редактировали.
- UI Wave 1 ограничен demo/local; server auth/loading отложены; PRE-AUTH-01 A не запускается.
- Client permissions соответствуют 14.4 A.
- UI-15 остаётся в Wave 3.
- 14.6 A зафиксирован как архитектура тестов, но установка зависимостей и CI-изменения не разрешены.
- Решения, не отмеченные PO, отсутствуют; все семь пунктов имеют явный статус APPROVED.
- Implementation GO, merge/release/deploy approval и Production GO не выданы.

### 4.1. Ограничение доказательности

- Все три документа (Plan, Package, Log) в проверяемом worktree имели статус **untracked**.
- Пустой `git diff` **не подтверждает** отсутствие изменений в untracked-файлах.
- Предыдущая версия Plan отсутствовала в worktree.
- Поэтому исторический diff Plan относительно предыдущей версии **независимо не подтверждён**.
- Проверены **актуальное содержимое и SHA текущей версии** Plan.
- R8-01 **закрыт на уровне планирования**; tests 30/31 **не реализованы и не пройдены**.
- Предыдущая версия не реконструировалась; проверенный исторический diff не заявляется.

---

## 5. Источники

| Документ | Размер | Строк | SHA-256 |
|---|---:|---:|---|
| `V091_UI_EXECUTION_PLAN.md` | 131 862 B | 1 464 | `3E50FAE83F1AD4CD44EBDB947715DF93568933E7F85D7DD843D7E5E1EA06CA5D` |
| `V091_UI_WAVE1_PO_DECISION_PACKAGE.md` | 19 707 B | 206 | `9964525CB94A4DCFE2A84259EFC9614EFE3B750AEF0EF6AD2BBC64383920E3FB` |

**Настоящий Decision Log не является Implementation GO, merge/release/deploy approval или Production GO.**
