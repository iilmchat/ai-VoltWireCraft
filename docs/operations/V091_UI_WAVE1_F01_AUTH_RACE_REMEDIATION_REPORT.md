# VoltWireCraft v0.9.1 — UI Wave 1: F-01 Auth Race Remediation Report

| Параметр | Значение |
|---|---|
| Документ | `docs/operations/V091_UI_WAVE1_F01_AUTH_RACE_REMEDIATION_REPORT.md` |
| Дата | 2026-12-07 |
| Scope | F-01: гонки `signInAsync`/`signUpAsync` после logout, смены пользователя, новой auth-операции |
| Baseline | `1b3b5eb97bf5534fe5fbe1ba32d81dbf60e09306` |
| Worktree | `C:\Users\Z1\.local\share\opencode\worktree\4bd13f\w2b-channel-safe` |
| Branch | detached `HEAD` |
| Final local HEAD | `1b3b5eb97bf5534fe5fbe1ba32d81dbf60e09306` (коммитов нет) |
| Status | **F-01 FIXED LOCALLY — READY FOR AGENT 3 READ-ONLY AUDIT** |

> Исправлен только F-01. Backend/API/DB, server auth, Wave 2/3, UI-15, Wave 2B, PO-документы, зависимости, lock-файлы и CI не изменялись. Commit/push/PR/merge/release/deploy не выполнялись.

---

## 1. Изменённые/созданные файлы

**Изменён:**

```
apps/web/src/store/authStore.ts
```

**Создан:**

```
apps/web/src/store/authStore.race.test.ts
```

`AuthModal.tsx` не потребовал изменений: store возвращает `false` для устаревшей операции, поэтому `onClose()` не вызывается.

---

## 2. Механизм защиты

### 2.1. `authEpoch`

В `authStore.ts` введён module-level счётчик:

```ts
let authEpoch = 0;

function beginAuthOperation(): number {
    authEpoch += 1;
    return authEpoch;
}

function isAuthEpochCurrent(epoch: number): boolean {
    return epoch === authEpoch;
}
```

- `signInAsync`/`signUpAsync` вызывают `beginAuthOperation()` **до первого `await`**.
- Начало новой auth-операции инвалидирует предыдущую.
- После `await` результат применяется только при `isAuthEpochCurrent(epoch)`.

### 2.2. Точки инвалидирования

| Точка | Действие |
|---|---|
| `signInAsync` start | `authEpoch += 1` |
| `signUpAsync` start | `authEpoch += 1` |
| `signOut()` | `authEpoch += 1` |
| Успешный sign-in/sign-up | применяется только для актуальной epoch; user/projects/invites переключаются атомарно |

### 2.3. Атомарность пользовательского состояния

При успешном входе в одном `set`:

```ts
set((state) => ({
    user,
    projects: state.user?.id === user.id ? state.projects : [],
    invites: state.user?.id === user.id ? state.invites : [],
    busy: false,
}));
```

- Если входит тот же пользователь — его проекты сохраняются.
- Если другой пользователь — `projects`/`invites` очищаются; данные предыдущей сессии не переносятся.
- `persistAuthState(get())` вызывается только после успешной проверки epoch.
- Устаревшая операция не пишет user/projects/invites в `localStorage`.

### 2.4. Обработка ошибок

`catch` устаревшей операции не меняет `busy`/`error` актуальной сессии. `createProjectAsync`/`inviteAsync` также захватывают epoch и user id до await и не применяют поздний результат после logout или смены пользователя.

---

## 3. Тестовые сценарии

`apps/web/src/store/authStore.race.test.ts` — 8 тестов с deferred-транспортом:

| # | Сценарий | Результат |
|---|---|---|
| 1 | `signIn(A)` → logout → завершение A: user не восстановлен, localStorage `user=null` | **PASS** |
| 2 | Сессия B активна → поздний ответ `signIn(A)`: user B сохранён, проекты/invites B не переносятся под A, localStorage B | **PASS** |
| 3 | Параллельные sign-in/sign-up: применяется только последняя операция | **PASS** |
| 4 | Logout во время sign-up: поздний ответ не создаёт сессию | **PASS** |
| 5 | Отклонение устаревшего запроса: `error` актуальной сессии не меняется, B сохранён | **PASS** |
| 6 | Актуальный sign-in применяется и сохраняется | **PASS** |
| 7 | Актуальный sign-up применяется и сохраняется | **PASS** |
| 8 | `createProject` → logout: поздний проект не добавляется | **PASS** |

### 3.1. Доказательство «падает на старом поведении»

Baseline-версия `authStore.ts` из `HEAD` временно скопирована в worktree, те же 8 тестов прогнаны против неё, затем временные файлы удалены:

```text
Tests  6 failed | 2 passed (8)
```

- 6 race-тестов падают на старом поведении;
- 2 success-path теста проходят и на старом, и на новом коде (ожидаемо).

После удаления временных файлов в `apps/web/src/store` не осталось `*tmp*` артефактов.

---

## 4. Команды и результаты

| Команда | Результат | Exit |
|---|---|---|
| `pnpm install --frozen-lockfile` | Lockfile up to date | **0** |
| `pnpm --filter @voltwirecraft/shared test` | 3 files / **27 passed** | **0** |
| `pnpm --filter web test` | 27 files / **152 passed** | **0** |
| `pnpm --filter web test:ui` | 5 files / **24 passed** | **0** |
| `pnpm --filter web test:e2e` | **34 passed** | **0** |
| `pnpm --filter web test:a11y` | **1 passed** | **0** |
| `pnpm --filter web typecheck` | PASS | **0** |
| `pnpm --filter web lint` | PASS | **0** |
| `pnpm --filter web build` | PASS | **0** |
| `node scripts/check-ui-theme-tokens.mjs` | 12 shell files / 0 `slate-*` | **0** |

Web test вырос с 144 до **152** (+8 race-тестов).

---

## 5. Отсутствие изменений за пределами F-01

- Изменён только `apps/web/src/store/authStore.ts`; добавлен только `apps/web/src/store/authStore.race.test.ts`.
- `AuthModal.tsx` не изменялся.
- Backend/API/DB, server auth, PRE-AUTH-01, server projects/sync — не изменялись.
- Wave 2/3, UI-15, Wave 2B — не затрагивались.
- PO Decision Gate/Package/Log — не изменялись.
- Зависимости, `package.json`, lock-файлы, CI/workflows — не изменялись.
- `SessionGuard` и read-only fail-closed поведение не ослаблены.
- Commit/push/PR/merge/release/tag/deploy и GitHub/GitFlic write-actions не выполнялись.

---

## 6. Остаточные риски

- `authStore` остаётся доступен через публичный `setState` (P3 из аудита); epoch защищает async-пути, не прямой программный setState.
- `calculationStore.shortCircuit` не сбрасывается при logout (P3, отдельный finding).
- Серверные orphan-проекты при logout во время server-операций требуют backend cleanup (вне scope).
- Встроенный demo-транспорт резолвится синхронно; гонка воспроизводится с async-транспортом (`setAuthTransport`), который предназначен для real server auth.
- CI job `ui` не запускался в GitHub Actions — **NOT VERIFIED**.

---

## 7. Контроль документа

| Параметр | Значение |
|---|---|
| Размер | 8 158 B |
| Строк | 170 |
| SHA-256 | см. `V091_UI_WAVE1_F01_AUTH_RACE_REMEDIATION_REPORT.sha256` |
