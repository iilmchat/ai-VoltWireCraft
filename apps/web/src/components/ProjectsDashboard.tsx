// © 2026 RuChating (iilmchat) · VoltWireCraft v0.9.1
/**
 * Личный кабинет Wave 1: только demo/local (PO 14.2 C).
 * Серверные проекты и приглашения отложены до PRE-AUTH-01.
 */
import { useMemo, useState } from 'react';
import { useI18n } from '../i18n/index.js';
import type { TranslationKey } from '../i18n/index.js';
import { DEMO_PROJECTS } from '../lib/demoProjects.js';
import { createLocalRecord, loadLocalProjects, upsertLocalProject } from '../lib/localProjectRepository.js';
import { openProject } from '../lib/projectSession.js';
import type { DemoProjectId, ProjectSelection } from '../lib/projectSources.js';
import { useAuthStore } from '../store/authStore.js';
import { getEditorSnapshot } from '../store/editorStore.js';

/**
 * Кабинет проектов: локальные записи и demo-каталог.
 * @param props Признак открытия, закрытие и переход в проект.
 * @returns React-элемент кабинета или null.
 */
export function ProjectsDashboard({
    open,
    onClose,
    onOpenProject,
}: {
    open: boolean;
    onClose: () => void;
    onOpenProject?: (selection: ProjectSelection) => void;
}) {
    const { t } = useI18n();
    const user = useAuthStore((state) => state.user);
    const [error, setError] = useState<string | null>(null);
    const [revision, setRevision] = useState(0);

    const localProjects = useMemo(
        () => (user === null ? [] : loadLocalProjects(user.id).projects),
        [user, open, revision],
    );

    if (!open) {
        return null;
    }

    /** Открыть проект через trusted projectSession. */
    const handleOpen = (selection: ProjectSelection): void => {
        const result = openProject(selection);
        if (!result.ok) {
            setError(result.message);
            return;
        }
        setError(null);
        onOpenProject?.(selection);
        onClose();
    };

    /** Сохранить текущий граф как локальный проект владельца. */
    const handleCreateLocal = (): void => {
        if (user === null) {
            setError('Локальный проект доступен только после входа.');
            return;
        }
        if (user.role === 'client') {
            setError('Роль client не может создавать локальные проекты.');
            return;
        }
        const graph = getEditorSnapshot().graph;
        const record = createLocalRecord({
            ownerId: user.id,
            name: graph.name,
            role: user.role === 'engineer' ? 'engineer' : 'owner',
            graph,
        });
        if (!upsertLocalProject(record)) {
            setError('Не удалось сохранить локальный проект (квота/приватный режим).');
            return;
        }
        setError(null);
        setRevision((value) => value + 1);
    };

    return (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-background/80 p-4">
            <section
                role="dialog"
                aria-modal="true"
                aria-label={t('dashboard.title')}
                className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-lg border border-outline bg-surface-container p-5 shadow-2xl"
            >
                <div className="mb-4 flex items-center justify-between">
                    <div>
                        <h2 className="text-lg font-semibold text-sky-300">{t('dashboard.title')}</h2>
                        <p className="text-xs text-on-surface-variant">{t('dashboard.subtitle')}</p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded border border-outline px-2 py-1 text-xs text-on-surface-variant hover:bg-surface-container-high"
                    >
                        {t('auth.close')}
                    </button>
                </div>

                {user === null && (
                    <p className="mb-4 rounded bg-surface-container-high px-3 py-2 text-xs text-on-surface-variant">
                        {t('auth.guest')}
                    </p>
                )}

                {error !== null && (
                    <p role="alert" className="mb-4 rounded border border-rose-600 bg-rose-950/50 px-3 py-2 text-xs text-rose-200">
                        {error}
                    </p>
                )}

                <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
                        Local
                    </h3>
                    <button
                        type="button"
                        onClick={handleCreateLocal}
                        className="rounded bg-sky-600 px-2 py-1 text-[11px] font-medium text-white hover:bg-sky-500"
                    >
                        {t('dashboard.newProject')}
                    </button>
                </div>
                {localProjects.length === 0 ? (
                    <p className="mb-4 rounded bg-surface-container-high/60 px-3 py-2 text-xs text-outline">
                        {t('dashboard.empty')}
                    </p>
                ) : (
                    <ul className="mb-4 space-y-2">
                        {localProjects.map((project) => (
                            <li
                                key={project.localId}
                                className="flex flex-wrap items-center gap-2 rounded border border-outline-variant bg-surface-container-high/50 px-3 py-2"
                            >
                                <span className="flex-1 text-sm text-on-surface">{project.name}</span>
                                <span className="rounded bg-emerald-900/60 px-1.5 py-0.5 text-[10px] text-emerald-200">
                                    Local
                                </span>
                                <span className="rounded bg-surface-container-highest px-1.5 py-0.5 text-[10px] text-on-surface-variant">
                                    {t(`auth.role.${project.role}` as TranslationKey)}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => handleOpen({ kind: 'local', localId: project.localId })}
                                    className="rounded border border-sky-600 px-2 py-1 text-[11px] text-sky-300 hover:bg-sky-950"
                                >
                                    {t('dashboard.open')}
                                </button>
                            </li>
                        ))}
                    </ul>
                )}

                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
                    Demo
                </h3>
                <ul className="mb-4 space-y-2">
                    {DEMO_PROJECTS.map((demo) => (
                        <li
                            key={demo.id}
                            className="flex flex-wrap items-center gap-2 rounded border border-outline-variant bg-surface-container-high/50 px-3 py-2"
                        >
                            <span className="flex-1 text-sm text-on-surface">{t(demo.nameKey)}</span>
                            <span className="rounded bg-indigo-900/60 px-1.5 py-0.5 text-[10px] text-indigo-200">
                                Demo
                            </span>
                            <span className="rounded bg-surface-container-highest px-1.5 py-0.5 text-[10px] text-on-surface-variant">
                                {demo.supply} V
                            </span>
                            <button
                                type="button"
                                onClick={() => handleOpen({
                                    kind: 'demo',
                                    demoId: demo.id as unknown as DemoProjectId,
                                })}
                                className="rounded border border-sky-600 px-2 py-1 text-[11px] text-sky-300 hover:bg-sky-950"
                            >
                                {t('dashboard.open')}
                            </button>
                        </li>
                    ))}
                </ul>

                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
                    Server
                </h3>
                <p className="rounded border border-amber-700 bg-amber-950/40 px-3 py-2 text-xs text-amber-200">
                    {t('dashboard.serverDeferred')}
                </p>
            </section>
        </div>
    );
}
