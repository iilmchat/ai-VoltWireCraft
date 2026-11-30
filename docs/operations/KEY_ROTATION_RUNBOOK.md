# Key Rotation Runbook — DRAFT / NOT OPERATIONALLY VERIFIED

> **Статус: DRAFT.** Пробная ротация не выполнялась. Keyring/grace **не внедряются** и не одобрены.
> Документ **не закрывает G-04**.

| Параметр | Значение |
|---|---|
| Baseline | `bb8ec02283c8d2499c8e66580d9abf9ce4c3cc33` (`main`) |
| CI evidence на baseline | run `45993862065`, 7/7 SUCCESS |
| Владелец политики | **TBD — PO/Security input required** |
| Исполнитель ротации | **TBD — PO/DevOps input required** |
| Окно ротации | **TBD — PO/DevOps input required** |
| Drill | **TBD — не проводился** |

## 1. Роли

| Роль | Ответственность | Назначение |
|---|---|---|
| Security Architect | Политика ключей и порядок ротации | **TBD — PO/Security input required** |
| DevOps executor | Ротация в secret manager и контролируемый restart | **TBD — PO/DevOps input required** |
| PO | Утверждает массовый logout и решение по keyring | **TBD — PO** |

## 2. Prerequisites

1. Известно число инстансов API и все потребители ключей — **TBD**.
2. Есть актуальный проверенный backup БД (G-02).
3. Часы синхронизированы; допустимое расхождение — по конфигурации, **TBD**.
4. Секреты доставляются без попадания в логи и `docker inspect`.
5. Согласовано окно низкого трафика и уведомление пользователей о возможном повторном входе — **TBD**.
6. Известны владельцы секретов — **TBD — PO input required**.

## 3. Инвентарь ключей (только имена)

- `JWT_SECRET` / `JWT_SECRET_FILE` — один активный `kid`; keyring/grace не реализован. `JWT_SECRET` и `JWT_SECRET_FILE` взаимоисключающи.
- `JWT_REFRESH_HASH_PEPPER` — независимый pepper; обязан отличаться от `JWT_SECRET`.
- `HITL_SIGNING_KEY`, `INTERNAL_SERVICE_TOKEN`, `AUTH_RATE_LIMIT_ACCOUNT_KEY`.
- `TAURI_SIGNING_PRIVATE_KEY` — отдельный ключ desktop updater; ротация по отдельной процедуре (post-GO).

## 4. Sequence

1. Сгенерировать новые значения вне репозитория; не переиспользовать и не публиковать.
2. **`JWT_SECRET`:** из-за одного активного `kid` ротация приводит к массовому logout. Варианты — контролируемый rolling restart всех инстансов либо короткий простой; выбор и окно — **TBD — PO input required**.
3. **`JWT_REFRESH_HASH_PEPPER`:** все сохранённые refresh-хеши становятся невалидными. Требуется отзыв сессий (`revokeAllAsync`) или повторный login; порядок — **TBD — PO/Security input required**.
4. **`HITL_SIGNING_KEY` / `INTERNAL_SERVICE_TOKEN`:** сначала обновить проверяющую сторону, затем issuing, чтобы не было окна «issued but not verified»; порядок инстансов — **TBD**.
5. **`AUTH_RATE_LIMIT_ACCOUNT_KEY`:** ротация сбрасывает per-account bucket'ы; выполнять в согласованное окно — **TBD**.
6. Зафиксировать время, SHA, исполнителя и результаты проверок.

## 5. Verification

- `GET /health` возвращает `status=ok` на всех инстансах.
- Новые access/refresh выдаются и проверяются; старые токены отклоняются ожидаемо.
- Нет шторма 401; метрика 429 в пределах baseline.
- Секреты не попали в логи и отчёт.
- Массовый logout (если выбран) подтверждён и принят PO.

## 6. Failure handling / rollback

- Вернуть предыдущее значение в secret manager и выполнить контролируемый restart.
- Для pepper откат восстанавливает старые refresh-хеши, если БД не очищалась.
- При рассинхроне инстансов остановить трафик, выровнять значения и снять блокировку.
- **Запрещено:** `DROP`/`TRUNCATE` сессионных таблиц как rollback; внедрение keyring/grace в рамках ротации.

## 7. Evidence to retain

| Evidence | Формат |
|---|---|
| Имена ротированных ключей (без значений) | список |
| Время, SHA, исполнитель | журнал |
| Результаты health и auth-проверок | JSON/лог |
| Число затронутых сессий/пользователей | отчёт |
| Approvals PO | запись решения |

## 8. Открытые зависимости

PO-решение по keyring/grace, SLA ротации, владелец секретов и drill в staging — **TBD**. Keyring не реализуется в рамках Wave 2A.
