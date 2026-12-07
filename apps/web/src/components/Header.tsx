// © 2026 RuChating (iilmchat) · VoltWireCraft v0.7.0
import { UuidSchema } from '@voltwirecraft/shared/graph.schema.js';
import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { useI18n } from '../i18n/index.js';
import type { Locale, TranslationKey } from '../i18n/index.js';
import { useEditorSnapshot, usePublicEditorStore } from '../hooks/useEditorSnapshot.js';
import { ApiClientError, apiClient } from '../lib/apiClient.js';
import { capabilitiesFor } from '../lib/capabilities.js';
import { DEMO_PROJECTS, getDemoByGraphId } from '../lib/demoProjects.js';
import type { DemoCatalogId, DemoProjectDefinition } from '../lib/demoProjects.js';
import type { ThemeMode } from '../store/uiStore.js';
import { resetSession } from '../lib/sessionReset.js';
import {
    openProjectAsync,
    parseProject,
    saveProjectAsync,
} from '../lib/persistence.js';
import type { ImportErrorCode } from '../lib/persistence.js';
import { isDesktop } from '../lib/tauriAdapter.js';
import { APP_VERSION, checkForAppUpdateAsync } from '../lib/updater.js';
import type { AvailableUpdate } from '../lib/updater.js';
import { UpdateBanner } from './UpdateBanner.js';
import { AuthModal } from './AuthModal.js';
import { ProjectsDashboard } from './ProjectsDashboard.js';
import { ConfirmDialog } from './ConfirmDialog.js';
import { useAuthStore } from '../store/authStore.js';
import { useCalculationStore } from '../store/calculationStore.js';
import { beginSessionGuard, useEditorStore } from '../store/editorStore.js';
import { useUiStore } from '../store/uiStore.js';

/**
 * Верхняя панель: проект, язык, офлайн-файл и серверное хранение.
 * @returns React-элемент шапки.
 */
export function Header() {
    const { t, locale, setLocale } = useI18n();
    const { graph } = useEditorSnapshot();
    const serverProjectId = useEditorStore((state) => state.serverProjectId);
    const fileRef = useRef<HTMLInputElement | null>(null);
    const cadFileRef = useRef<HTMLInputElement | null>(null);
    const [demoMenuOpen, setDemoMenuOpen] = useState(false);
    const [cadImporting, setCadImporting] = useState(false);
    const [cadError, setCadError] = useState<string | null>(null);
    const canUndo = usePublicEditorStore((state) => state.canUndo);
    const canRedo = usePublicEditorStore((state) => state.canRedo);
    const activeDemo = getDemoByGraphId(graph.id);
    const themeMode = useUiStore((state) => state.themeMode);
    const setThemeMode = useUiStore((state) => state.setThemeMode);
    const authUser = useAuthStore((state) => state.user);
    const [authOpen, setAuthOpen] = useState(false);
    const [dashboardOpen, setDashboardOpen] = useState(false);
    const [accountMenuOpen, setAccountMenuOpen] = useState(false);
    const [confirmSignOut, setConfirmSignOut] = useState(false);
    const desktop = isDesktop();
    const caps = capabilitiesFor(authUser?.role ?? null);
    const paletteOpen = useUiStore((state) => state.paletteOpen);
    const inspectorOpen = useUiStore((state) => state.inspectorOpen);
    const setPaletteOpen = useUiStore((state) => state.setPaletteOpen);
    const setInspectorOpen = useUiStore((state) => state.setInspectorOpen);
    const setDrawer = useUiStore((state) => state.setDrawer);
    const commentsDrawerOpen = useUiStore((state) => state.drawer === 'comments');
    const aiDrawerOpen = useUiStore((state) => state.drawer === 'ai');

    /** Циклическое переключение темы: светлая → тёмная → системная. */
    const handleToggleTheme = (): void => {
        const next: ThemeMode = themeMode === 'light' ? 'dark' : themeMode === 'dark' ? 'system' : 'light';
        setThemeMode(next);
    };

    /** Выполнить полный сброс сессии и вернуться на лендинг (web). */
    const performSignOut = (): void => {
        setConfirmSignOut(false);
        setAccountMenuOpen(false);
        resetSession();
        if (!desktop) {
            window.history.pushState({}, '', '/');
            window.dispatchEvent(new PopStateEvent('popstate'));
        }
    };

    /** Выход: подтверждение только при непустом графе. */
    const handleSignOut = (): void => {
        setAccountMenuOpen(false);
        const dirty = graph.nodes.length > 0 || graph.rooms.length > 0 || graph.edges.length > 0;
        if (dirty) {
            setConfirmSignOut(true);
            return;
        }
        performSignOut();
    };

    const [update, setUpdate] = useState<AvailableUpdate | null>(null);
    const [checkingUpdate, setCheckingUpdate] = useState(false);
    const [updateNotice, setUpdateNotice] = useState<'latest' | 'failed' | null>(null);

    // Фоновая проверка обновлений в Tauri: тихая при отсутствии сети (RULES § 5.4).
    useEffect(() => {
        if (!desktop) {
            return;
        }
        const timer = window.setTimeout(() => {
            void checkForAppUpdateAsync(true)
                .then((result) => {
                    if (result.available) {
                        setUpdate(result);
                    }
                })
                .catch(() => undefined);
        }, 3000);
        return () => window.clearTimeout(timer);
    }, [desktop]);

    /** Ручная проверка обновлений по кнопке в шапке. */
    const handleCheckUpdates = async (): Promise<void> => {
        setCheckingUpdate(true);
        setUpdateNotice(null);
        try {
            const result = await checkForAppUpdateAsync(false);
            if (result.available) {
                setUpdate(result);
            } else {
                setUpdateNotice('latest');
            }
        } catch {
            setUpdateNotice('failed');
        } finally {
            setCheckingUpdate(false);
        }
    };

    /** Загрузить эталонный проект золотого датасета в офлайн-режиме. */
    const handleLoadDemo = (id: DemoCatalogId): void => {
        useEditorStore.getState().loadDemoProject(id);
        setDemoMenuOpen(false);
    };

    const importErrorKeys: Record<ImportErrorCode, Parameters<typeof t>[0]> = {
        invalidJson: 'import.invalidJson',
        invalidFormat: 'import.invalidFormat',
        newerVersion: 'import.newerVersion',
        olderVersion: 'import.olderVersion',
        invalidGraph: 'import.invalidGraph',
        unknown: 'import.unknown',
    };

    const handleImport = async (event: ChangeEvent<HTMLInputElement>): Promise<void> => {
        const file = event.target.files?.[0];
        if (file === undefined) {
            return;
        }
        const guard = beginSessionGuard();
        try {
            const text = await file.text();
            const result = parseProject(text);
            if (!guard.isCurrent()) {
                return;
            }
            if (result.ok) {
                guard.applyGraph(result.graph);
            } else {
                useEditorStore.getState().setStatus(importErrorKeys[result.code]);
            }
        } catch {
            if (guard.isCurrent()) {
                useEditorStore.getState().setStatus('import.unknown');
            }
        }
        event.target.value = '';
    };

    const projectBaseName = (): string => {
        const name = graph.name.replace(/[^\p{L}\p{N}._-]+/gu, '_');
        return name.length > 0 ? name : 'project';
    };

    const handleExport = async (): Promise<void> => {
        await saveProjectAsync(graph, projectBaseName());
        useEditorStore.getState().setStatus('status.projectSaved');
    };

    const handleNativeSave = async (): Promise<void> => {
        const saved = await saveProjectAsync(graph, projectBaseName());
        if (saved) {
            useEditorStore.getState().setStatus('status.nativeSaved');
        }
    };

    const handleNativeOpen = async (): Promise<void> => {
        const guard = beginSessionGuard();
        try {
            const text = await openProjectAsync();
            if (text === null) {
                return;
            }
            const result = parseProject(text);
            if (!guard.isCurrent()) {
                return;
            }
            if (result.ok) {
                guard.applyGraph(result.graph);
                useEditorStore.getState().setStatus('status.nativeOpened');
            } else {
                useEditorStore.getState().setStatus(importErrorKeys[result.code]);
            }
        } catch {
            if (guard.isCurrent()) {
                useEditorStore.getState().setStatus('import.unknown');
            }
        }
    };

    const handleCadImport = async (event: ChangeEvent<HTMLInputElement>): Promise<void> => {
        const file = event.target.files?.[0];
        if (file === undefined) {
            return;
        }
        const guard = beginSessionGuard();
        setCadError(null);
        try {
            if (serverProjectId === null) {
                useEditorStore.getState().setStatus('cad.noProject');
                return;
            }
            const parsed = UuidSchema.safeParse(serverProjectId);
            if (!parsed.success) {
                useEditorStore.getState().setStatus('cad.failed');
                return;
            }
            setCadImporting(true);
            const result = await apiClient.importCadAsync(parsed.data, file);
            if (!guard.isCurrent()) {
                return;
            }
            guard.applyGraph(result.graph);
            useEditorStore.getState().setStatus('status.dxfImported');
        } catch (error) {
            if (!guard.isCurrent()) {
                return;
            }
            useEditorStore.getState().setStatus('cad.failed');
            const message = error instanceof ApiClientError ? error.message : t('cad.failed');
            const converterMissing =
                error instanceof ApiClientError && /ODA|converter|DWG|конвертер/i.test(message);
            setCadError(
                converterMissing
                    ? `${t('cad.converterMissing')} ${message}`
                    : `${t('cad.apiError')} ${message}`,
            );
        } finally {
            setCadImporting(false);
            event.target.value = '';
        }
    };

    const handleCalculate = async (): Promise<void> => {
        await useCalculationStore.getState().loadShortCircuitAsync();
    };

    const handleSaveServer = async (): Promise<void> => {
        const guard = beginSessionGuard();
        const idGuard = beginSessionGuard();
        try {
            let id = serverProjectId;
            if (id === null) {
                const project = await apiClient.createProjectAsync({
                    title: graph.name,
                    objectType: 'house',
                    networkSystem: 'tn-c-s',
                });
                if (!idGuard.isCurrent()) {
                    return;
                }
                id = project.id;
                idGuard.applyServerProjectId(id);
            }
            const validId = UuidSchema.safeParse(id);
            if (!validId.success) {
                if (guard.isCurrent()) {
                    useEditorStore.getState().setStatus('api.saveFailed');
                }
                return;
            }
            await apiClient.updateProjectGraphAsync(validId.data, graph);
            if (guard.isCurrent()) {
                useEditorStore.getState().setStatus('status.projectSaved');
            }
        } catch (error) {
            if (guard.isCurrent()) {
                useEditorStore.getState().setStatus(
                    error instanceof ApiClientError ? 'api.saveFailed' : 'api.offlineMode',
                );
            }
        }
    };

    const handleLoadServer = async (): Promise<void> => {
        const rawId = window.prompt(t('api.projectIdPrompt'), serverProjectId ?? '');
        if (rawId === null || rawId.trim() === '') {
            return;
        }
        const parsedId = UuidSchema.safeParse(rawId.trim());
        if (!parsedId.success) {
            useEditorStore.getState().setStatus('api.loadFailed');
            return;
        }
        const guard = beginSessionGuard();
        try {
            const project = await apiClient.getProjectAsync(parsedId.data);
            if (!guard.isCurrent()) {
                return;
            }
            guard.applyProject(project.graph, project.id);
        } catch (error) {
            if (guard.isCurrent()) {
                useEditorStore.getState().setStatus(
                    error instanceof ApiClientError ? 'api.loadFailed' : 'api.offlineMode',
                );
            }
        }
    };

    return (
        <header className="flex shrink-0 flex-wrap items-center gap-3 border-b border-outline-variant bg-surface-container px-4 py-3">
            <div className="mr-auto flex flex-wrap items-baseline gap-3">
                <h1 className="flex items-center gap-2 text-lg font-bold text-sky-300">
                    <span
                        aria-hidden="true"
                        className="inline-block h-7 w-7 shrink-0"
                        style={{
                            backgroundColor: 'currentColor',
                            maskImage: "url('/brand/logo-icon.svg')",
                            WebkitMaskImage: "url('/brand/logo-icon.svg')",
                            maskSize: 'contain',
                            WebkitMaskSize: 'contain',
                            maskRepeat: 'no-repeat',
                            WebkitMaskRepeat: 'no-repeat',
                            maskPosition: 'center',
                            WebkitMaskPosition: 'center',
                        }}
                    />
                    {t('app.title')}
                </h1>
                <span className="hidden text-xs text-outline md:inline">{t('app.subtitle')}</span>
                <input
                    type="text"
                    value={graph.name}
                    aria-label={t('app.projectName')}
                    disabled={!caps.canEditGraph}
                    onChange={(event) => useEditorStore.getState().setProjectName(event.target.value)}
                    className="ml-3 w-56 max-w-full rounded border border-outline-variant bg-surface-container-high px-2 py-1 text-sm text-on-surface"
                />
                {activeDemo !== undefined && (
                    <span
                        title={t(activeDemo.nameKey as TranslationKey)}
                        className="rounded border border-sky-600 bg-sky-950/60 px-2 py-0.5 text-[11px] font-medium text-sky-300"
                    >
                        {activeDemo.supply === '400' ? t('template.phase3p') : t('template.phase1p')}
                        {' · '}
                        {activeDemo.powerKw} {t('template.kw')}
                    </span>
                )}
            </div>
            <label className="flex items-center gap-2 text-xs text-on-surface-variant">
                {t('header.language')}
                <select
                    value={locale}
                    onChange={(event) => setLocale(event.target.value as Locale)}
                    className="rounded border border-outline-variant bg-surface-container-high px-2 py-1 text-sm text-on-surface"
                >
                    <option value="ru">RU</option>
                    <option value="en">EN</option>
                </select>
            </label>
            <button
                type="button"
                data-testid="theme-toggle"
                onClick={handleToggleTheme}
                title={t('theme.switch')}
                aria-label={`${t('theme.switch')}: ${t(`theme.${themeMode}` as TranslationKey)}`}
                className="rounded border border-outline px-2 py-1.5 text-xs text-on-surface-variant hover:bg-surface-container-high"
            >
                {themeMode === 'light' ? '☀' : themeMode === 'dark' ? '☾' : '◐'}
            </button>
            <button
                type="button"
                data-testid="toggle-palette"
                aria-pressed={paletteOpen}
                aria-controls={paletteOpen ? 'palette-panel' : undefined}
                aria-label={t('palette.title')}
                title={t('palette.title')}
                onClick={() => setPaletteOpen(!paletteOpen)}
                className="rounded border border-outline px-2 py-1.5 text-xs text-on-surface-variant hover:bg-surface-container-high"
            >
                ◧
            </button>
            <button
                type="button"
                data-testid="toggle-inspector"
                aria-pressed={inspectorOpen}
                aria-controls={inspectorOpen ? 'inspector-panel' : undefined}
                aria-label={t('panel.title')}
                title={t('panel.title')}
                onClick={() => setInspectorOpen(!inspectorOpen)}
                className="rounded border border-outline px-2 py-1.5 text-xs text-on-surface-variant hover:bg-surface-container-high"
            >
                ◨
            </button>
            {!desktop && (
                <div className="relative">
                    <button
                        type="button"
                        data-testid="account-menu"
                        onClick={() => setAccountMenuOpen((open) => !open)}
                        aria-expanded={accountMenuOpen}
                        aria-haspopup="menu"
                        className="rounded border border-emerald-600 px-2 py-1.5 text-xs text-emerald-300 hover:bg-emerald-950"
                    >
                        {authUser === null
                            ? t('auth.signIn')
                            : `${authUser.name} · ${t(`auth.role.${authUser.role}` as TranslationKey)}`}
                    </button>
                    {accountMenuOpen && (
                        <div
                            role="menu"
                            aria-label={t('auth.dashboard')}
                            className="absolute right-0 top-full z-50 mt-1 min-w-40 rounded border border-outline bg-surface-container py-1 shadow-2xl"
                        >
                            {authUser === null ? (
                                <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => {
                                        setAccountMenuOpen(false);
                                        setAuthOpen(true);
                                    }}
                                    className="block w-full px-3 py-1.5 text-left text-xs text-on-surface hover:bg-surface-container-high"
                                >
                                    {t('auth.signIn')}
                                </button>
                            ) : (
                                <>
                                    <button
                                        type="button"
                                        role="menuitem"
                                        onClick={() => {
                                            setAccountMenuOpen(false);
                                            setDashboardOpen(true);
                                        }}
                                        className="block w-full px-3 py-1.5 text-left text-xs text-on-surface hover:bg-surface-container-high"
                                    >
                                        {t('auth.dashboard')}
                                    </button>
                                    <button
                                        type="button"
                                        role="menuitem"
                                        data-testid="account-signout"
                                        onClick={handleSignOut}
                                        className="block w-full px-3 py-1.5 text-left text-xs text-rose-300 hover:bg-surface-container-high"
                                    >
                                        {t('auth.logout')}
                                    </button>
                                </>
                            )}
                        </div>
                    )}
                </div>
            )}
            <button
                type="button"
                data-testid="drawer-comments"
                aria-pressed={commentsDrawerOpen}
                onClick={() => setDrawer('comments')}
                className="rounded border border-amber-600 px-2 py-1.5 text-xs text-amber-300 hover:bg-amber-950"
            >
                {t('comments.open')}
            </button>
            <button
                type="button"
                data-testid="demo-menu"
                aria-expanded={demoMenuOpen}
                onClick={() => setDemoMenuOpen(true)}
                className="rounded border border-indigo-600 px-3 py-2 text-sm font-medium text-indigo-300 hover:bg-indigo-950"
            >
                {t('header.demoProjects')}
            </button>
            <button
                type="button"
                disabled={!canUndo || !caps.canEditGraph}
                title={t('header.undo')}
                onClick={() => useEditorStore.getState().undo()}
                className="rounded border border-outline px-3 py-2 text-sm text-on-surface hover:bg-surface-container-high disabled:opacity-40"
            >
                {t('header.undoShort')}
            </button>
            <button
                type="button"
                disabled={!canRedo || !caps.canEditGraph}
                title={t('header.redo')}
                onClick={() => useEditorStore.getState().redo()}
                className="rounded border border-outline px-3 py-2 text-sm text-on-surface hover:bg-surface-container-high disabled:opacity-40"
            >
                {t('header.redoShort')}
            </button>
            <button
                type="button"
                onClick={() => useUiStore.getState().setGostPanelOpen(true)}
                className="rounded border border-teal-600 px-3 py-2 text-sm font-medium text-teal-300 hover:bg-teal-950"
            >
                {t('header.gostDocs')}
            </button>
            <input
                ref={fileRef}
                type="file"
                data-testid="header-file-import"
                accept=".vwc,.json,application/json"
                className="hidden"
                onChange={(event) => void handleImport(event)}
            />
            <button
                type="button"
                disabled={!caps.canImport}
                onClick={() => fileRef.current?.click()}
                className="rounded border border-outline px-3 py-2 text-sm text-on-surface hover:bg-surface-container-high"
            >
                {t('header.import')}
            </button>
            <button
                type="button"
                onClick={() => void handleExport()}
                className="rounded border border-outline px-3 py-2 text-sm text-on-surface hover:bg-surface-container-high"
            >
                {t('header.export')}
            </button>
            {caps.canUseServer && (
                <>
                    <button
                        type="button"
                        data-testid="header-save-server"
                        onClick={() => void handleSaveServer()}
                        className="rounded bg-sky-600 px-3 py-2 text-sm font-medium text-white hover:bg-sky-500"
                    >
                        {t('header.saveServer')}
                    </button>
                    <button
                        type="button"
                        data-testid="header-load-server"
                        onClick={() => void handleLoadServer()}
                        className="rounded border border-emerald-600 px-3 py-2 text-sm font-medium text-emerald-300 hover:bg-emerald-950"
                    >
                        {t('header.loadServer')}
                    </button>
                </>
            )}
            <span className={`rounded px-2 py-1 text-xs ${desktop ? 'bg-amber-900/50 text-amber-300' : 'bg-surface-container-high text-on-surface-variant'}`}>
                {desktop ? t('header.offline') : t('header.online')}
            </span>
            <span
                title={t('update.version')}
                className="rounded bg-surface-container-high px-2 py-1 text-xs text-on-surface-variant"
            >
                v{APP_VERSION}
            </span>
            {desktop && (
                <button
                    type="button"
                    disabled={checkingUpdate}
                    title={t('update.check')}
                    aria-label={t('update.check')}
                    onClick={() => void handleCheckUpdates()}
                    className="rounded border border-sky-600 px-2 py-1.5 text-sm text-sky-300 hover:bg-sky-950 disabled:opacity-50"
                >
                    {checkingUpdate ? '…' : '↻'}
                </button>
            )}
            {updateNotice !== null && (
                <span
                    role="status"
                    className={`rounded px-2 py-1 text-xs ${
                        updateNotice === 'failed'
                            ? 'bg-rose-950/60 text-rose-300'
                            : 'bg-emerald-950/60 text-emerald-300'
                    }`}
                >
                    {t(updateNotice === 'failed' ? 'update.failed' : 'update.latest')}
                </span>
            )}
            {desktop && (
                <>
                    <button
                        type="button"
                        onClick={() => void handleNativeSave()}
                        className="rounded border border-amber-600 px-3 py-2 text-sm font-medium text-amber-300 hover:bg-amber-950"
                    >
                        {t('header.saveNative')}
                    </button>
                    <button
                        type="button"
                        data-testid="header-native-open"
                        onClick={() => void handleNativeOpen()}
                        className="rounded border border-amber-600 px-3 py-2 text-sm font-medium text-amber-300 hover:bg-amber-950"
                    >
                        {t('header.openNative')}
                    </button>
                </>
            )}
            {caps.canUseServer && (
                <>
                    <input
                        ref={cadFileRef}
                        type="file"
                        data-testid="header-cad-import"
                        accept=".dxf,.dwg"
                        className="hidden"
                        onChange={(event) => void handleCadImport(event)}
                    />
                    <button
                        type="button"
                        disabled={cadImporting}
                        onClick={() => cadFileRef.current?.click()}
                        className="rounded border border-cyan-600 px-3 py-2 text-sm font-medium text-cyan-300 hover:bg-cyan-950 disabled:opacity-50"
                    >
                        {t('header.importCad')}
                    </button>
                </>
            )}
            {cadImporting && (
                <span className="flex items-center gap-2 text-xs text-cyan-300" role="status" aria-live="polite">
                    <span className="h-3 w-3 animate-spin rounded-full border-2 border-cyan-800 border-t-cyan-300" />
                    {t('cad.importing')}
                </span>
            )}
            {cadError !== null && (
                <div
                    role="alert"
                    className="w-full rounded border border-rose-600 bg-rose-950/60 px-3 py-2 text-xs text-rose-200"
                >
                    {cadError}
                    <button
                        type="button"
                        onClick={() => setCadError(null)}
                        aria-label={t('cad.dismiss')}
                        className="ml-3 rounded border border-rose-500 px-2 py-0.5 hover:bg-rose-900"
                    >
                        ×
                    </button>
                </div>
            )}
            <button
                type="button"
                onClick={() => void handleCalculate()}
                className="rounded border border-rose-600 px-3 py-2 text-sm font-medium text-rose-300 hover:bg-rose-950"
            >
                {t('header.calcShortCircuit')}
            </button>
            <button
                type="button"
                data-testid="drawer-ai"
                aria-pressed={aiDrawerOpen}
                onClick={() => setDrawer('ai')}
                className="rounded border border-violet-500 px-3 py-2 text-sm font-medium text-violet-300 hover:bg-violet-950"
            >
                {t('ai.open')}
            </button>

            <UpdateBanner update={update} onDismiss={() => setUpdate(null)} />
            <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
            <ProjectsDashboard open={dashboardOpen} onClose={() => setDashboardOpen(false)} />
            <ConfirmDialog
                open={confirmSignOut}
                title={t('auth.confirmLogoutTitle')}
                message={t('auth.confirmLogoutMessage')}
                confirmLabel={t('auth.logout')}
                cancelLabel={t('common.cancel')}
                onConfirm={performSignOut}
                onCancel={() => setConfirmSignOut(false)}
            />

            {demoMenuOpen && (
                <div className="fixed inset-0 z-30 flex items-center justify-center bg-background/80 p-4">
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-label={t('template.title')}
                        className="max-h-[85vh] w-full max-w-4xl overflow-y-auto rounded-lg border border-outline bg-surface-container p-5 shadow-2xl"
                    >
                        <div className="mb-4 flex items-start justify-between gap-4">
                            <div>
                                <h2 className="text-lg font-semibold text-sky-300">{t('template.title')}</h2>
                                <p className="mt-1 text-xs text-on-surface-variant">{t('template.hint')}</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setDemoMenuOpen(false)}
                                aria-label={t('template.close')}
                                className="rounded border border-outline px-2 py-1 text-xs text-on-surface-variant hover:bg-surface-container-high"
                            >
                                {t('template.close')}
                            </button>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {DEMO_PROJECTS.map((demo: DemoProjectDefinition) => (
                                <button
                                    key={demo.id}
                                    type="button"
                                    data-testid={`demo-${demo.id}`}
                                    onClick={() => handleLoadDemo(demo.id)}
                                    className={`flex h-full flex-col rounded border p-3 text-left transition-colors ${
                                        activeDemo?.id === demo.id
                                            ? 'border-sky-500 bg-sky-950/30'
                                            : 'border-outline-variant bg-surface-container-high/50 hover:border-indigo-500 hover:bg-surface-container-high'
                                    }`}
                                >
                                    <span className="mb-1 flex items-center justify-between gap-2">
                                        <span className="text-sm font-medium text-on-surface">
                                            {t(demo.nameKey as TranslationKey)}
                                        </span>
                                        <span className="rounded bg-sky-900/70 px-1.5 py-0.5 text-[10px] font-medium text-sky-200">
                                            {demo.supply === '400' ? t('template.phase3p') : t('template.phase1p')}
                                        </span>
                                    </span>
                                    <span className="mb-3 flex-1 text-xs text-on-surface-variant">
                                        {t(demo.descriptionKey as TranslationKey)}
                                    </span>
                                    {demo.badgeKey !== undefined && (
                                        <span className="mb-2 inline-block w-fit rounded bg-indigo-900/60 px-1.5 py-0.5 text-[10px] font-medium text-indigo-200">
                                            {t(demo.badgeKey as TranslationKey)}
                                        </span>
                                    )}
                                    <span className="flex flex-wrap gap-1.5 text-[11px] text-on-surface-variant">
                                        <span className="rounded bg-surface-container-highest/60 px-1.5 py-0.5">
                                            {demo.supply} {t('template.volt')}
                                        </span>
                                        <span className="rounded bg-surface-container-highest/60 px-1.5 py-0.5">
                                            {demo.powerKw} {t('template.kw')}
                                        </span>
                                        <span className="rounded bg-surface-container-highest/60 px-1.5 py-0.5">
                                            {demo.groups} {t('template.groups')}
                                        </span>
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </header>
    );
}
