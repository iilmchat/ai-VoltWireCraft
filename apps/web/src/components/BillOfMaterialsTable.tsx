// © 2026 RuChating (iilmchat) · VoltWireCraft v0.8.0
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { useI18n } from '../i18n/index.js';
import type { TranslationKey } from '../i18n/index.js';
import type { BomRow } from '../lib/bomExport.js';
import { buildBomRows, exportBomCsvAsync, exportBomXlsxAsync } from '../lib/bomExport.js';
import { useEditorStore } from '../store/editorStore.js';
import { useEditorSnapshot } from '../hooks/useEditorSnapshot.js';
import { useUiStore } from '../store/uiStore.js';

/** Модальное окно интеграций загружается только при открытии. */
const ErpExportModal = lazy(() =>
    import('./ErpExportModal.js').then((module) => ({ default: module.ErpExportModal })),
);

/** Ключи локализованных заголовков в порядке столбцов таблицы и экспорта. */
const HEADER_KEYS: readonly TranslationKey[] = [
    'bom.col.name',
    'bom.col.qty',
    'bom.col.length',
    'bom.col.article',
    'bom.col.price',
    'bom.col.total',
];

/**
 * Форматировать число для отображения: две цифры после запятой.
 * @param value Числовое значение.
 * @returns Строка с десятичной запятой.
 */
function formatNumber(value: number): string {
    return value.toFixed(2).replace('.', ',');
}

/** Свойства секции таблицы спецификации. */
interface BomTableSectionProps {
    /** Заголовок секции. */
    title: string;
    /** Строки секции. */
    rows: readonly BomRow[];
    /** Локализованные заголовки столбцов. */
    headers: readonly string[];
    /** Идентификатор выбранного объекта графа для подсветки. */
    selectedId: string | null;
    /** подпись для пустой секции. */
    emptyLabel: string;
    /** Подпись итоговой строки. */
    totalLabel: string;
    /** Обработчик клика по строке. */
    onSelect: (row: BomRow) => void;
}

/**
 * Секция спецификации: таблица с заголовком и итоговой строкой.
 * @param props Заголовок, строки и обработчик выбора.
 * @returns React-элемент секции таблицы.
 */
function BomTableSection({
    title,
    rows,
    headers,
    selectedId,
    emptyLabel,
    totalLabel,
    onSelect,
}: BomTableSectionProps) {
    const sectionTotal = rows.reduce((sum, row) => sum + row.totalRub, 0);

    return (
        <div className="mb-4">
            <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">
                {title}
            </h3>
            <div
                tabIndex={0}
                role="region"
                aria-label={title}
                data-bom-region
                className="overflow-x-auto rounded border border-slate-700 outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
                <table className="w-full border-collapse text-xs">
                    <thead>
                        <tr className="border-b border-slate-700 bg-slate-800/60 text-left text-slate-400">
                            {headers.map((header, index) => (
                                <th
                                    key={`${header}-${index}`}
                                    scope="col"
                                    className="whitespace-nowrap px-2 py-1 font-medium"
                                >
                                    {header}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.length === 0 ? (
                            <tr>
                                <td colSpan={headers.length} className="px-2 py-3 text-center text-slate-500">
                                    {emptyLabel}
                                </td>
                            </tr>
                        ) : (
                            rows.map((row, index) => (
                                <tr
                                    key={row.sourceId ?? `${row.name}-${index}`}
                                    tabIndex={0}
                                    role="button"
                                    aria-pressed={row.sourceId === selectedId}
                                    onClick={() => onSelect(row)}
                                    onKeyDown={(event) => {
                                        if (event.key === 'Enter' || event.key === ' ') {
                                            event.preventDefault();
                                            onSelect(row);
                                        }
                                    }}
                                    className={`cursor-pointer border-b border-slate-800 outline-none transition-colors hover:bg-slate-800/70 focus-visible:ring-2 focus-visible:ring-sky-400 ${
                                        row.sourceId === selectedId ? 'bg-slate-700/60' : ''
                                    }`}
                                >
                                    <td className="px-2 py-1 text-slate-200">{row.name}</td>
                                    <td className="px-2 py-1 text-right text-slate-300">{row.quantity}</td>
                                    <td className="px-2 py-1 text-right text-slate-300">
                                        {row.lengthM === null ? '—' : formatNumber(row.lengthM)}
                                    </td>
                                    <td className="whitespace-nowrap px-2 py-1 font-mono text-slate-300">
                                        {row.article}
                                    </td>
                                    <td className="px-2 py-1 text-right text-slate-300">
                                        {formatNumber(row.priceRub)}
                                    </td>
                                    <td className="px-2 py-1 text-right text-slate-200">
                                        {formatNumber(row.totalRub)}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                    <tfoot>
                        <tr className="border-t border-slate-700 bg-slate-800/40 font-semibold text-slate-200">
                            <td colSpan={headers.length - 1} className="px-2 py-1 text-right">
                                {totalLabel}
                            </td>
                            <td className="px-2 py-1 text-right">{formatNumber(sectionTotal)} ₽</td>
                        </tr>
                    </tfoot>
                </table>
            </div>
        </div>
    );
}

/**
 * Сводная таблица кабелей и защитных аппаратов с экспортом в CSV/XLSX.
 * Данные вычисляются из канонического графа (RULES § 5.2).
 * @returns React-элемент спецификации проекта.
 */
export function BillOfMaterialsTable() {
    const { t } = useI18n();
    const { graph } = useEditorSnapshot();
    const selectedEdgeId = useEditorStore((state) => state.selectedEdgeId);
    const selectedNodeId = useEditorStore((state) => state.selectedNodeId);
    const selectEdge = useEditorStore((state) => state.selectEdge);
    const selectNode = useEditorStore((state) => state.selectNode);
    const catalog = useUiStore((state) => state.catalog);
    const catalogLoading = useUiStore((state) => state.catalogLoading);
    const catalogError = useUiStore((state) => state.catalogError);
    const [erpOpen, setErpOpen] = useState(false);

    // Каталог грузится один раз при монтировании (дальше — кэш в uiStore на 5 минут).
    useEffect(() => {
        void useUiStore.getState().loadCatalogAsync();
    }, []);

    const { cables, devices } = useMemo(() => buildBomRows(graph, catalog), [graph, catalog]);
    const allRows = useMemo(() => [...cables, ...devices], [cables, devices]);
    const grandTotal = useMemo(
        () => allRows.reduce((sum, row) => sum + row.totalRub, 0),
        [allRows],
    );
    const headers = useMemo(() => HEADER_KEYS.map((key) => t(key)), [t]);
    const isEmpty = allRows.length === 0;

    /** Имя файла экспорта на основе названия проекта. */
    const baseFileName = (graph.name.replace(/[\\/:*?"<>|]/g, '_') || 'project') + '_bom';

    return (
        <section className="rounded border border-slate-700 bg-slate-900 p-4">
            <header className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-300">
                        {t('bom.title')}
                    </h2>
                    <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                            catalog.length > 0 && !catalogError
                                ? 'bg-emerald-900/60 text-emerald-300'
                                : 'bg-amber-900/60 text-amber-300'
                        }`}
                        title={catalogLoading ? t('catalog.refresh' as TranslationKey) : undefined}
                    >
                        {catalog.length > 0 && !catalogError
                            ? t('catalog.live' as TranslationKey)
                            : t('catalog.offline' as TranslationKey)}
                    </span>
                </div>
                <div className="flex gap-2">
                    <button
                        type="button"
                        onClick={() => setErpOpen(true)}
                        className="rounded border border-sky-600 bg-slate-800 px-2 py-1 text-xs text-sky-300 transition-colors hover:bg-slate-700"
                    >
                        {t('erp.open')}
                    </button>
                    <button
                        type="button"
                        disabled={catalogLoading}
                        onClick={() => {
                            void useUiStore.getState().loadCatalogAsync(true);
                        }}
                        className="rounded border border-slate-600 bg-slate-800 px-2 py-1 text-xs text-slate-200 transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {t('catalog.refresh' as TranslationKey)}
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            void exportBomCsvAsync(allRows, baseFileName, headers);
                        }}
                        className="rounded border border-slate-600 bg-slate-800 px-2 py-1 text-xs text-slate-200 transition-colors hover:bg-slate-700"
                    >
                        {t('bom.exportCsv')}
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            void exportBomXlsxAsync(allRows, baseFileName, headers);
                        }}
                        className="rounded border border-slate-600 bg-slate-800 px-2 py-1 text-xs text-slate-200 transition-colors hover:bg-slate-700"
                    >
                        {t('bom.exportXlsx')}
                    </button>
                </div>
            </header>

            {isEmpty ? (
                <p className="py-4 text-center text-xs text-slate-500">{t('bom.empty')}</p>
            ) : (
                <>
                    <BomTableSection
                        title={t('bom.cables')}
                        rows={cables}
                        headers={headers}
                        selectedId={selectedEdgeId}
                        emptyLabel={t('bom.empty')}
                        totalLabel={t('bom.total')}
                        onSelect={(row) => {
                            if (row.sourceId !== undefined) {
                                selectEdge(row.sourceId);
                            }
                        }}
                    />
                    <BomTableSection
                        title={t('bom.devices')}
                        rows={devices}
                        headers={headers}
                        selectedId={selectedNodeId}
                        emptyLabel={t('bom.empty')}
                        totalLabel={t('bom.total')}
                        onSelect={(row) => {
                            if (row.sourceId !== undefined) {
                                selectNode(row.sourceId);
                            }
                        }}
                    />
                    <div className="flex items-center justify-end gap-2 border-t border-slate-700 pt-2 text-sm font-semibold text-slate-100">
                        <span>{t('bom.total')}:</span>
                        <span>{formatNumber(grandTotal)} ₽</span>
                    </div>
                </>
            )}
            {erpOpen && (
                <Suspense fallback={null}>
                    <ErpExportModal
                        open
                        onClose={() => setErpOpen(false)}
                        rows={allRows}
                        projectName={graph.name}
                    />
                </Suspense>
            )}
        </section>
    );
}
