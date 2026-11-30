# Deployment Runbook — DRAFT / NOT OPERATIONALLY VERIFIED

> **Статус: DRAFT.** Процедура не выполнялась и не проверялась в staging/production.
> Наличие документа **не закрывает G-03**. Закрытие требует rehearsal с зафиксированным результатом.

| Параметр | Значение |
|---|---|
| Baseline | `bb8ec02283c8d2499c8e66580d9abf9ce4c3cc33` (`main`) |
| Область | v0.9.1, Wave 2A (G-13, G-23, runbook drafts) |
| CI evidence на baseline | run `45993862065`, `event=push`, `conclusion=success`, 7/7 checks |
| Владелец runbook | **TBD — PO/DevOps input required** |
| Исполнитель deploy | **TBD — PO/DevOps input required** |
| Триггер | Отдельный Production GO от PO |
| Rehearsal | **TBD — не проводился** |

## 1. Роли

| Роль | Ответственность | Назначение |
|---|---|---|
| PO / approver | Разрешает deploy и подтверждает rollback | **TBD — PO** |
| DevOps executor | Выполняет шаги и фиксирует evidence | **TBD — PO/DevOps input required** |
| DBA | Проверяет backup и восстановление БД | **TBD — PO/DBA input required** |
| SRE / on-call | Наблюдает health и метрики | **TBD — PO/SRE input required** |

## 2. Prerequisites

1. Production GO выдан PO отдельным решением (этот документ GO не выдаёт).
2. Известен целевой commit SHA; он совпадает с проверенным CI и артефактами.
3. CI на целевом SHA зелёный по всем обязательным checks.
4. Backup PostgreSQL и stateful volumes проверен restore-ом (G-02/A-06) — **TBD: ссылка на отчёт restore**.
5. Production topology и TLS подтверждены (G-07); `trust proxy` не менялся без решения.
6. Секреты доставлены через согласованный механизм; значения не публикуются (A-02/G-20).
7. Известны production endpoints и способ запуска стека — **TBD — PO/DevOps input required**.
8. Зафиксирован предыдущий рабочий релиз (SHA и image digests) для rollback.

## 3. Execution steps

1. **Зафиксировать исходное состояние:** `git rev-parse HEAD`, `docker compose ps`, `GET /health`; сохранить вывод.
2. **Проверить артефакт:** убедиться, что целевой SHA и CI run соответствуют разрешённому PO.
3. **Проверить конфигурацию:** `docker compose config --quiet`; убедиться, что PostgreSQL использует immutable digest `pgvector/pgvector@sha256:b513c485…`, а не плавающий тег.
4. **Проверить backup:** подтвердить наличие свежего backup и успешного restore-отчёта (G-02). Без этого deploy не начинать.
5. **Применить миграции:** `pnpm --filter api db:migrate` (идемпотентно; destructive `DROP` не является штатным шагом).
6. **Обновить стек:** команда зависит от production-оркестрации — **TBD — PO/DevOps input required** (Compose: `docker compose up -d --no-build`; иной оркестратор: по решению владельца).
7. **Дождаться готовности:** `docker compose ps` (или эквивалент) и `GET /health`.
8. **Smoke:** `pnpm smoke:e2e` либо согласованный минимальный набор — **TBD: target URL и env**.
9. **Зафиксировать evidence** (см. §6) и сообщить PO о результате.

## 4. Verification

- Все контейнеры/поды в состоянии `healthy`/`running` согласно выбранной платформе.
- `GET /health` возвращает тело со `status=ok`. **Важно:** HTTP 200 сам по себе не достаточен — при `degraded` текущий `/health` может отвечать 200 (G-19).
- Smoke завершился exit 0.
- Миграции применены без ошибок; в production не выполнялся destructive `DROP`.
- Версии образов соответствуют зафиксированным digest.
- Нет шторма 401/429 в наблюдаемый период.

## 5. Failure handling / rollback

- **Ошибка миграции:** остановить deploy; восстановить БД из проверенного backup в отдельную среду; применить forward-fix миграцию; переключить трафик после проверки (G-21).
- **Ошибка образа/конфигурации:** вернуть ранее зафиксированные image digests и конфигурацию; повторить health/smoke.
- **Деградация auth/Redis:** ожидаемо fail-closed (429); не отключать rate limiter и security gates.
- **Запрещено:** `docker compose down -v`, удаление volumes, `DROP`/`TRUNCATE` как штатный rollback.
- Эскалация: **TBD — PO/SRE input required** (канал и порядок).

## 6. Evidence to retain

| Evidence | Формат | Ответственный |
|---|---|---|
| Дата/время, оператор, целевой SHA | запись в журнале deploy | DevOps executor |
| CI run ID и перечень checks | ссылка + статус | DevOps executor |
| `docker compose config` (без секретов) | файл/лог | DevOps executor |
| Вывод миграций | лог | DBA/DevOps |
| `GET /health` до и после | JSON | SRE |
| Smoke output и exit code | лог | DevOps executor |
| Предыдущие image digests | список | DevOps executor |

## 7. Открытые зависимости

- G-02/A-06 — backup и доказанный restore.
- G-07 — production topology/TLS.
- G-21 — forward-fix rehearsal.
- Назначение владельцев и production endpoints — **TBD — PO/DevOps input required**.
