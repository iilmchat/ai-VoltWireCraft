# Incident Response Runbook — DRAFT / NOT OPERATIONALLY VERIFIED

> **Статус: DRAFT.** Tabletop-упражнение не проводилось; роли, каналы и SLA не назначены.
> Документ **не закрывает G-05**.

| Параметр | Значение |
|---|---|
| Baseline | `bb8ec02283c8d2499c8e66580d9abf9ce4c3cc33` (`main`) |
| CI evidence на baseline | run `45993862065`, 7/7 SUCCESS |
| Владелец runbook | **TBD — PO/SRE input required** |
| Каналы эскалации | **TBD — PO/SRE input required** |
| Tabletop | **TBD — не проводился** |

## 1. Роли

| Роль | Ответственность | Назначение |
|---|---|---|
| Incident Commander | Координация, решение о rollback/restore | **TBD — PO input required** |
| DevOps executor | Диагностика контейнеров, логов, откат образов | **TBD — PO/DevOps input required** |
| DBA | Проверка БД, restore/forward-fix | **TBD — PO/DBA input required** |
| Security Architect | Оценка security-инцидента и утечки секретов | **TBD — PO input required** |
| Communications | Уведомление PO и заинтересованных сторон | **TBD — PO input required** |

## 2. Prerequisites

1. Известны каналы эскалации и дежурный — **TBD — PO/SRE input required**.
2. Есть доступ к логам и метрикам без вывода секретов.
3. Проверенный backup и процедура restore (G-02).
4. Зафиксированы SHA и версии образов на момент инцидента.
5. Известны контакты владельцев инфраструктуры — **TBD**.

## 3. Severity (классификация без фиксированных SLA)

| Уровень | Признак | Время реакции / эскалация |
|---|---|---|
| SEV-1 | Потеря доступности API или данных для всех пользователей | **TBD — PO/SRE input required** |
| SEV-2 | Деградация auth/RBAC/расчётов для части пользователей | **TBD — PO/SRE input required** |
| SEV-3 | Локальный сбой без влияния на пользователей | **TBD — PO/SRE input required** |

Пороговые значения и SLA **не утверждены**; их нельзя считать заданными этим документом.

## 4. Procedure

1. **Detect.** Зафиксировать время, симптомы и затронутые сервисы; источник сигнала (алерт/сообщение) — **TBD**.
2. **Triage.** Проверить `docker compose ps` (или эквивалент), `GET /health` (смотреть тело, не только HTTP-код), логи без секретов; сопоставить с последними изменениями SHA/образов/секретов.
3. **Contain.** Остановить распространение: откатить образ, отозвать сессии, отключить затронутую функцию. **Не отключать security gates, rate limiter и fail-closed проверки.**
4. **Eradicate / Recover.** Восстановить БД из проверенного backup либо применить forward-fix (G-21); перезапустить сервисы; проверить `GET /health`.
5. **Verify.** Прогнать согласованный smoke; убедиться в отсутствии шторма 401/429 и в корректной работе cookie/Origin.
6. **Communicate.** Уведомить PO о причине, влиянии и статусе восстановления; канал — **TBD**.
7. **Postmortem.** Зафиксировать timeline, root cause, действия, владельцев и сроки; шаблон и SLA — **TBD — PO input required**.

## 5. Fail-closed напоминания

- Ошибка Redis приводит к отказу auth-операций (429); это ожидаемое поведение, а не повод отключать limiter.
- ERP/HITL остаются fail-closed до PO-D05/PO-D14a.
- NEW-01 пороги не утверждены; менять rate-limit политику запрещено.
- `trust proxy` не меняется в рамках инцидента без отдельного решения.

## 6. Verification / success criteria

- Сервисы в `healthy`/`running`, `status=ok` в `/health`, smoke exit 0.
- Причина зафиксирована; назначены владелец и сроки postmortem.
- Ни один секрет не попал в логи, отчёт или переписку.
- Сессии/токены после отзыва ведут себя ожидаемо.

## 7. Evidence to retain

| Evidence | Формат |
|---|---|
| Время обнаружения/реакции/восстановления | timeline |
| Затронутые SHA и image digests | список |
| Логи без секретов | файл/ссылка |
| Результаты `GET /health` и smoke | JSON/лог |
| Принятые решения и approvals | запись |
| Postmortem и action items | документ |

## 8. Открытые зависимости

Назначение ролей, каналов, SLA, thresholds и tabletop — **TBD — PO/SRE input required**. Интеграция с мониторингом зависит от G-06.
