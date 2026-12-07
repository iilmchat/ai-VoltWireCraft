// © 2026 RuChating (iilmchat) · VoltWireCraft v0.9.1
/** F-01: гонки sign-in/sign-up не применяют устаревшие ответы. */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
    AUTH_STORAGE_KEY,
    DEMO_UPDATED_AT,
    useAuthStore,
} from './authStore.js';
import type { AuthTransport, AuthUser } from './authStore.js';
import { setAuthTransport } from './authStore.js';

/** Отложенный promise с внешним resolve/reject. */
interface Deferred<T> {
    readonly promise: Promise<T>;
    readonly resolve: (value: T) => void;
    readonly reject: (reason: unknown) => void;
}

function deferred<T>(): Deferred<T> {
    let resolve!: (value: T) => void;
    let reject!: (reason: unknown) => void;
    const promise = new Promise<T>((res, rej) => {
        resolve = res;
        reject = rej;
    });
    return { promise, resolve, reject };
}

/** Пользователь. */
function makeUser(id: string, role: AuthUser['role'] = 'owner'): AuthUser {
    return { id, name: id, email: `${id}@example.com`, role };
}

/** Транспорт с переопределениями. */
function makeTransport(overrides: Partial<AuthTransport> = {}): AuthTransport {
    return {
        signInAsync: async () => makeUser('default'),
        signUpAsync: async () => makeUser('default-up'),
        createProjectAsync: async (name) => ({
            id: `project-${name}`,
            name,
            role: 'owner',
            updatedAt: DEMO_UPDATED_AT,
        }),
        inviteAsync: async () => true,
        ...overrides,
    };
}

/** Прочитать сохранённое auth-состояние. */
function persisted(): {
    user: AuthUser | null;
    projects: readonly { id: string }[];
    invites: readonly { projectId: string }[];
} {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    return raw === null
        ? { user: null, projects: [], invites: [] }
        : JSON.parse(raw) as { user: AuthUser | null; projects: readonly { id: string }[]; invites: readonly { projectId: string }[] };
}

describe('authStore: гонки auth-операций (F-01)', () => {
    beforeEach(() => {
        const data = new Map<string, string>();
        vi.stubGlobal('window', {
            localStorage: {
                getItem: (key: string) => data.get(key) ?? null,
                setItem: (key: string, value: string) => {
                    data.set(key, value);
                },
            },
        });
        useAuthStore.setState({ user: null, projects: [], invites: [], busy: false, error: null });
        setAuthTransport(makeTransport());
    });

    it('signIn → logout → late resolve: пользователь не восстанавливается', async () => {
        const late = deferred<AuthUser>();
        setAuthTransport(makeTransport({ signInAsync: () => late.promise }));
        const pending = useAuthStore.getState().signInAsync('late@example.com', 'secret');
        useAuthStore.getState().signOut();
        late.resolve(makeUser('late-user'));

        await expect(pending).resolves.toBe(false);
        expect(useAuthStore.getState().user).toBeNull();
        expect(useAuthStore.getState().busy).toBe(false);
        expect(persisted().user).toBeNull();
    });

    it('сессия B активна → поздний ответ signIn(A): B не подменяется', async () => {
        const lateA = deferred<AuthUser>();
        setAuthTransport(makeTransport({ signInAsync: () => lateA.promise }));
        const pendingA = useAuthStore.getState().signInAsync('a@example.com', 'secret');

        setAuthTransport(makeTransport({
            signInAsync: async () => makeUser('B'),
            createProjectAsync: async (name) => ({
                id: 'b-project',
                name,
                role: 'owner',
                updatedAt: DEMO_UPDATED_AT,
            }),
        }));
        await useAuthStore.getState().signInAsync('b@example.com', 'secret');
        await useAuthStore.getState().createProjectAsync('B secret');

        lateA.resolve(makeUser('A'));
        await expect(pendingA).resolves.toBe(false);

        const state = useAuthStore.getState();
        expect(state.user?.id).toBe('B');
        expect(state.projects.map((project) => project.id)).toEqual(['b-project']);
        expect(persisted().user?.id).toBe('B');
        expect(persisted().projects.map((project) => project.id)).toEqual(['b-project']);
    });

    it('параллельные signIn/signUp: применяется только актуальная операция', async () => {
        const first = deferred<AuthUser>();
        const second = deferred<AuthUser>();
        setAuthTransport(makeTransport({ signInAsync: () => first.promise }));
        const pendingSignIn = useAuthStore.getState().signInAsync('first@example.com', 'secret');

        setAuthTransport(makeTransport({ signUpAsync: () => second.promise }));
        const pendingSignUp = useAuthStore.getState().signUpAsync('Second', 'second@example.com', 'secret');

        second.resolve(makeUser('second'));
        await expect(pendingSignUp).resolves.toBe(true);
        first.resolve(makeUser('first'));
        await expect(pendingSignIn).resolves.toBe(false);

        expect(useAuthStore.getState().user?.id).toBe('second');
        expect(persisted().user?.id).toBe('second');
    });

    it('logout во время signUp: поздний ответ не создаёт сессию', async () => {
        const late = deferred<AuthUser>();
        setAuthTransport(makeTransport({ signUpAsync: () => late.promise }));
        const pending = useAuthStore.getState().signUpAsync('Late', 'late@example.com', 'secret');
        useAuthStore.getState().signOut();
        late.resolve(makeUser('late-up'));

        await expect(pending).resolves.toBe(false);
        expect(useAuthStore.getState().user).toBeNull();
        expect(persisted().user).toBeNull();
    });

    it('отклонение устаревшего запроса не меняет актуальную сессию', async () => {
        const lateA = deferred<AuthUser>();
        setAuthTransport(makeTransport({ signInAsync: () => lateA.promise }));
        const pendingA = useAuthStore.getState().signInAsync('a@example.com', 'secret');

        setAuthTransport(makeTransport({ signInAsync: async () => makeUser('B') }));
        await useAuthStore.getState().signInAsync('b@example.com', 'secret');

        lateA.reject(new Error('stale failure'));
        await expect(pendingA).resolves.toBe(false);

        const state = useAuthStore.getState();
        expect(state.user?.id).toBe('B');
        expect(state.error).toBeNull();
        expect(state.busy).toBe(false);
        expect(persisted().user?.id).toBe('B');
    });

    it('актуальный signIn применяется', async () => {
        setAuthTransport(makeTransport({ signInAsync: async () => makeUser('current') }));
        await expect(useAuthStore.getState().signInAsync('current@example.com', 'secret')).resolves.toBe(true);
        expect(useAuthStore.getState().user?.id).toBe('current');
        expect(persisted().user?.id).toBe('current');
    });

    it('актуальный signUp применяется', async () => {
        setAuthTransport(makeTransport({ signUpAsync: async () => makeUser('current-up') }));
        await expect(useAuthStore.getState().signUpAsync('Current', 'current@example.com', 'secret')).resolves.toBe(true);
        expect(useAuthStore.getState().user?.id).toBe('current-up');
        expect(persisted().user?.id).toBe('current-up');
    });

    it('createProject → logout: поздний проект не добавляется', async () => {
        setAuthTransport(makeTransport({ signInAsync: async () => makeUser('owner') }));
        await useAuthStore.getState().signInAsync('owner@example.com', 'secret');

        const late = deferred<{ id: string; name: string; role: 'owner'; updatedAt: string }>();
        setAuthTransport(makeTransport({ createProjectAsync: () => late.promise }));
        const pending = useAuthStore.getState().createProjectAsync('Late');
        useAuthStore.getState().signOut();
        late.resolve({ id: 'late-project', name: 'Late', role: 'owner', updatedAt: DEMO_UPDATED_AT });

        await expect(pending).resolves.toBeNull();
        expect(useAuthStore.getState().projects).toEqual([]);
        expect(persisted().projects).toEqual([]);
    });
});
