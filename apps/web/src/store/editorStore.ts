// © 2026 RuChating (iilmchat) · VoltWireCraft v0.1.0
import {
    CABLE_LINE_EDGE_TYPE,
    GraphEdgeSchema,
    GraphNodeSchema,
    ProjectGraphSchema,
    RoomZoneSchema,
    createEmptyProjectGraph,
} from '@voltwirecraft/shared/graph.schema.js';
import type {
    Background,
    GraphNode,
    Point,
    ProjectGraph,
    RoomZone,
    RoomZoneType,
} from '@voltwirecraft/shared/graph.schema.js';
import { createStore } from 'zustand/vanilla';
import { useStore } from 'zustand';
import type { TranslationKey } from '../i18n/index.js';
import { DEMO_PROJECTS, getDemoProject } from '../lib/demoProjects.js';
import type { DemoCatalogId } from '../lib/demoProjects.js';
import type { ScreenPoint, Viewport } from '../lib/geometry.js';
import { effectiveScale, isValidPolygon, metersToPx, pxToMeters } from '../lib/geometry.js';
import { cloneGraph, deepFreeze, freezeGraph } from '../lib/graphImmutability.js';
import { findLocalProject } from '../lib/localProjectRepository.js';
import { parseProjectSelection } from '../lib/projectSources.js';
import type { ProjectSelection } from '../lib/projectSources.js';
import { snapToWalls } from '../lib/snap.js';
import { useAuthStore } from './authStore.js';
import type { UserRole } from './authStore.js';

/** Идентификатор активного инструмента. */
export type ToolId = 'select' | 'scale' | 'room' | 'device' | 'cable';

/** Источник активного проекта (N-02/R-03). */
export type ActiveProjectSource = 'demo' | 'local' | 'server';

/** Публичное безопасное состояние без graph/history/internal refs (AD-02.2). */
export interface PublicEditorState {
    /** Ключ строки статуса. */
    readonly statusKey: TranslationKey;
    /** Доступен ли undo. */
    readonly canUndo: boolean;
    /** Доступен ли redo. */
    readonly canRedo: boolean;
    /** Серверный id (в Wave 1 всегда null). */
    readonly serverProjectId: string | null;
    /** Роль активного проекта. */
    readonly activeProjectRole: UserRole | null;
    /** Источник активного проекта. */
    readonly activeProjectSource: ActiveProjectSource | null;
    /** Выбранный узел. */
    readonly selectedNodeId: string | null;
    /** Выбранная зона. */
    readonly selectedRoomId: string | null;
    /** Выбранная линия. */
    readonly selectedEdgeId: string | null;
}

/** Deep-cloned + deep-frozen snapshot для публичного чтения. */
export interface EditorSnapshot extends PublicEditorState {
    /** Замороженная копия графа (не внутренняя ссылка). */
    readonly graph: ProjectGraph;
}

/** Тип ЭУИ в палитре интерфейса (подмножество канонических УГО). */
export type UiDeviceKind = 'panel' | 'socket' | 'switch' | 'light_fixture' | 'appliance';

/** Тип помещения, доступный в палитре интерфейса. */
export type UiRoomKind = Extract<RoomZoneType, 'living' | 'wet' | 'kitchen' | 'outdoor' | 'utility'>;

/** Масштаб до калибровки: 1 пикс = 1 мм. */
export const DEFAULT_SCALE_METERS_PER_PX = 0.001;

/** Нарисованный отрезок для калибровки в пикселях подложки. */
export interface DraftLine {
    /** Начало отрезка. */
    start: ScreenPoint;
    /** Конец отрезка. */
    end: ScreenPoint;
}

/** Незавершённая кабельная трасса. */
export interface CableDraft {
    /** Идентификатор узла-источника. */
    sourceNodeId: string;
    /** Промежуточные точки в пикселях подложки. */
    waypointsPx: ScreenPoint[];
}

/** Изменяемые поля узла для инспектора. */
export type NodePatch = {
    /** УГО / подпись узла. */
    label?: string;
    /** Номинальная мощность, Вт. */
    ratedPower?: number;
    /** Номинальный ток, А. */
    ratedCurrent?: number;
    /** Высота установки, м. */
    mountingHeight?: number;
    /** Привязка к зоне помещения. */
    roomId?: string | null;
};

/** Изменяемые поля зоны помещения. */
export type RoomPatch = Partial<Pick<RoomZone, 'name' | 'type'>>;

/** Изменяемые поля кабельной линии. */
export type EdgePatch = {
    /** Сечение жилы, мм². */
    crossSection?: number;
    /** Число жил. */
    conductorCount?: number;
    /** Марка кабеля. */
    cableBrand?: string;
};

/** Состояние редактора плана. */
export interface EditorState {
    /** Канонический граф — единственный источник истины (RULES § 5.2). */
    graph: ProjectGraph;
    /** Идентификатор проекта на сервере, null для офлайн-проекта. */
    serverProjectId: string | null;
    /** Роль активного проекта (для UI-03/UI-04). */
    activeProjectRole: UserRole | null;
    /** Источник активного проекта. */
    activeProjectSource: ActiveProjectSource | null;
    /** Активный инструмент. */
    tool: ToolId;
    /** ЭУИ, подготовленное к установке кликом. */
    armedDeviceKind: UiDeviceKind | null;
    /** Тип нового помещения. */
    roomDraftKind: UiRoomKind;
    /** Вершины незавершённого контура в пикселях. */
    roomDraft: ScreenPoint[];
    /** Отрезок калибровки в пикселях. */
    scaleDraft: DraftLine | null;
    /** Незавершённая кабельная трасса. */
    cableDraft: CableDraft | null;
    /** Идентификатор выбранного узла. */
    selectedNodeId: string | null;
    /** Идентификатор выбранной зоны. */
    selectedRoomId: string | null;
    /** Идентификатор выбранной линии. */
    selectedEdgeId: string | null;
    /** Параметры просмотра холста. */
    viewport: Viewport;
    /** Растр подложки (время жизни вкладки). */
    backgroundImage: HTMLImageElement | HTMLCanvasElement | null;
    /** Ключ строки статуса. */
    statusKey: TranslationKey;
    /** Снимки графа до последних изменений (Undo). */
    past: readonly ProjectGraph[];
    /** Снимки графа, отменённые пользователем (Redo). */
    future: readonly ProjectGraph[];
    /** Отменить последнее изменение графа. */
    undo: () => void;
    /** Повторить последнюю отменённую правку графа. */
    redo: () => void;
    /** Очистить историю undo/redo (setup/tests, не меняет graph). */
    clearHistory: () => void;
    /** Загрузить эталонный проект золотого датасета без сети. */
    loadDemoProject: (id: DemoCatalogId) => void;
    /** Применить предложенный ИИ граф с записью в историю Undo. */
    applyProposedGraph: (graph: ProjectGraph) => void;
    /** Добавить дочерний распределительный щит с магистралью от родителя. */
    addDistributionPanel: (parentPanelId: string) => string | null;
    /** Расставить светильники по зоне и записать изменение в историю Undo. */
    addLightingFixtures: (roomId: string, positions: readonly Point[], lumen: number) => number;
    /** Выбрать инструмент. */
    setTool: (tool: ToolId) => void;
    /** Подготовить ЭУИ к установке. */
    setArmedDeviceKind: (kind: UiDeviceKind | null) => void;
    /** Выбрать тип нового помещения. */
    setRoomDraftKind: (kind: UiRoomKind) => void;
    /** Задать параметры просмотра. */
    setViewport: (viewport: Viewport) => void;
    /** Вписать подложку в холст. */
    fitView: (containerWidth: number, containerHeight: number) => void;
    /** Сохранить масштаб по отрезку и реальной длине в мм. */
    calibrateScale: (lengthPx: number, realLengthMm: number) => boolean;
    /** Установить отрезок калибровки. */
    setScaleDraft: (draft: DraftLine | null) => void;
    /** Добавить вершину контура помещения. */
    addRoomVertex: (point: ScreenPoint) => void;
    /** Удалить последнюю вершину контура. */
    popRoomVertex: () => void;
    /** Сбросить контур помещения. */
    clearRoomDraft: () => void;
    /** Замкнуть контур и создать зону. */
    finishRoom: () => boolean;
    /** Установить ЭУИ на плане. */
    addNode: (kind: UiDeviceKind, point: ScreenPoint) => void;
    /** Переместить узел. */
    moveNode: (id: string, point: ScreenPoint) => void;
    /** Обновить свойства узла. */
    updateNode: (id: string, patch: NodePatch) => void;
    /** Обновить свойства зоны. */
    updateRoom: (id: string, patch: RoomPatch) => void;
    /** Обновить параметры кабеля. */
    updateEdge: (id: string, patch: EdgePatch) => void;
    /** Начать трассировку от узла-источника. */
    startCable: (sourceNodeId: string) => void;
    /** Добавить поворотную точку трассы. */
    addCableWaypoint: (point: ScreenPoint) => void;
    /** Завершить трассировку на узле-приёмнике. */
    finishCable: (targetNodeId: string) => boolean;
    /** Отменить трассировку. */
    cancelCable: () => void;
    /** Выбрать узел. */
    selectNode: (id: string | null) => void;
    /** Выбрать зону. */
    selectRoom: (id: string | null) => void;
    /** Выбрать линию. */
    selectEdge: (id: string | null) => void;
    /** Удалить выбранный элемент. */
    deleteSelected: () => void;
    /** Переименовать проект. */
    setProjectName: (name: string) => void;
    /** Сбросить сессию редактора в пустое состояние (logout, UI-04). */
    resetSession: () => void;
    /** Установить ключ статуса. */
    setStatus: (key: TranslationKey) => void;
}

/** Начальные параметры просмотра. */
const INITIAL_VIEWPORT: Viewport = { x: 40, y: 40, scale: 1 };

/** Максимальное число снимков в истории Undo/Redo. */
const HISTORY_LIMIT = 50;

/**
 * Режим только чтения (UI-03). Устанавливается из capabilities/auth и
 * блокирует все пользовательские пути изменения графа, включая undo/redo.
 * Приватный trusted load (`openProject`) этот флаг игнорирует.
 */
let readOnlyMode = useAuthStore.getState().user?.role === 'client';

// Страховка на уровне store: client не может мутировать graph даже до App-effect.
useAuthStore.subscribe((state) => {
    readOnlyMode = state.user?.role === 'client';
});

/**
 * Включить/выключить режим только чтения.
 * @param value true для client.
 */
export function setEditorReadOnly(value: boolean): void {
    // client не может снять read-only, даже вызвав этот setter напрямую.
    readOnlyMode = value || useAuthStore.getState().user?.role === 'client';
}

/**
 * Текущий режим только чтения.
 * @returns true, если мутации графа запрещены.
 */
export function isEditorReadOnly(): boolean {
    return readOnlyMode;
}

/** Частичное состояние стора, возвращаемое при фиксации графа. */
type GraphCommit = Pick<EditorState, 'graph' | 'past' | 'future'>;

/**
 * Зафиксировать новое состояние графа с записью предыдущего в стек Undo.
 * @param state Текущее состояние редактора.
 * @param graph Новый валидированный граф.
 * @returns Частичное состояние с обновлённой историей.
 */
function commitGraph(state: EditorState, graph: ProjectGraph): GraphCommit {
    const frozen = freezeGraph(graph);
    return {
        graph: frozen,
        past: Object.freeze([...state.past, state.graph].slice(-HISTORY_LIMIT)),
        future: Object.freeze([]),
    };
}

/**
 * Проверить, что узел может быть источником кабельной линии.
 * @param node Узел графа.
 * @returns true для щита, источника или УЗО/автомата.
 */
function canSourceCable(node: GraphNode): boolean {
    return ['panel', 'input_source', 'circuit_breaker', 'rcd', 'rcbo'].includes(node.kind);
}

/**
 * Проверить, что узел может быть приёмником кабельной линии.
 * @param node Узел графа.
 * @returns true для розетки, светильника, выключателя, прибора или нагрузки.
 */
function canTargetCable(node: GraphNode): boolean {
    return ['socket', 'light_fixture', 'switch', 'appliance'].includes(node.kind);
}

/**
 * Хранилище редактора плана.
 * @returns Zustand-хранилище с пустым каноническим графом.
 */
const runtime = createStore<EditorState>((set, get) => ({
    graph: freezeGraph(createEmptyProjectGraph()),
    serverProjectId: null,
    activeProjectRole: null,
    activeProjectSource: null,
    tool: 'select',
    armedDeviceKind: null,
    roomDraftKind: 'living',
    roomDraft: [],
    scaleDraft: null,
    cableDraft: null,
    selectedNodeId: null,
    selectedRoomId: null,
    selectedEdgeId: null,
    viewport: INITIAL_VIEWPORT,
    backgroundImage: null,
    statusKey: 'status.ready',
    past: Object.freeze([]),
    future: Object.freeze([]),

    undo: () => set((state) => {
        if (readOnlyMode) {
            return {};
        }
        const previous = state.past[state.past.length - 1];
        if (previous === undefined) {
            return {};
        }
        return {
            graph: previous,
            past: Object.freeze(state.past.slice(0, -1)),
            future: Object.freeze([state.graph, ...state.future].slice(0, HISTORY_LIMIT)),
            selectedNodeId: null,
            selectedRoomId: null,
            selectedEdgeId: null,
            statusKey: 'status.undo',
        };
    }),

    redo: () => set((state) => {
        if (readOnlyMode) {
            return {};
        }
        const next = state.future[0];
        if (next === undefined) {
            return {};
        }
        return {
            graph: next,
            past: Object.freeze([...state.past, state.graph].slice(-HISTORY_LIMIT)),
            future: Object.freeze(state.future.slice(1)),
            selectedNodeId: null,
            selectedRoomId: null,
            selectedEdgeId: null,
            statusKey: 'status.redo',
        };
    }),

    clearHistory: () => set({ past: Object.freeze([]), future: Object.freeze([]) }),

    loadDemoProject: (id) => {
        if (readOnlyMode) {
            set({ statusKey: 'comments.readOnly' });
            return;
        }
        const demo = getDemoProject(id);
        const graph = demo.createGraph();
        set((state) => ({
            ...commitGraph(state, graph),
            serverProjectId: null,
            activeProjectRole: null,
            activeProjectSource: 'demo',
            backgroundImage: null,
            selectedNodeId: null,
            selectedRoomId: null,
            selectedEdgeId: null,
            roomDraft: [],
            scaleDraft: null,
            cableDraft: null,
            statusKey: 'status.demoLoaded',
        }));
        bumpSessionEpoch();
    },

    applyProposedGraph: (graph) => {
        if (readOnlyMode) {
            return;
        }
        set((state) => ({
            ...commitGraph(state, ProjectGraphSchema.parse(graph)),
            selectedNodeId: null,
            selectedRoomId: null,
            selectedEdgeId: null,
            statusKey: 'ai.chat.applied',
        }));
        bumpSessionEpoch();
    },

    addDistributionPanel: (parentPanelId) => {
        const state = get();
        if (readOnlyMode) {
            return null;
        }
        const parent = state.graph.nodes.find(
            (node) => node.id === parentPanelId && node.kind === 'panel',
        );
        if (parent === undefined) {
            set({ statusKey: 'panel.invalidParent' });
            return null;
        }
        const nextSlot = state.graph.nodes.reduce(
            (max, node) => Math.max(max, node.panelSlot ?? 0),
            0,
        ) + 1;
        const panelId = crypto.randomUUID();
        const panel = GraphNodeSchema.parse({
            id: panelId,
            kind: 'panel',
            label: `ЩР-${nextSlot}`,
            planPosition: parent.planPosition === null ? null : { ...parent.planPosition },
            panelSlot: nextSlot,
            roomId: null,
            catalogDeviceId: null,
            parentPanelId,
            panelRole: 'sub_shr',
            specs: {
                ratedPower: 0,
                ratedCurrent: parent.specs.ratedCurrent,
                crossSection: parent.specs.crossSection,
                mountingHeight: parent.specs.mountingHeight,
            },
        });
        const feeder = GraphEdgeSchema.parse({
            id: crypto.randomUUID(),
            from: parentPanelId,
            to: panelId,
            cableSpecs: {
                crossSection: parent.specs.crossSection,
                conductorCount: 5,
                material: 'cu',
                length: 0,
            },
            waypointsM: [
                parent.planPosition ?? { x: 0, y: 0 },
                parent.planPosition ?? { x: 0, y: 0 },
            ],
            edgeType: 'feeder_line',
            cableBrand: 'ВВГнг(А)-LS',
        });
        set({
            ...commitGraph(state, ProjectGraphSchema.parse({
                ...state.graph,
                nodes: [...state.graph.nodes, panel],
                edges: [...state.graph.edges, feeder],
            })),
            selectedNodeId: panelId,
            statusKey: 'status.panelAdded',
        });
        return panelId;
    },

    addLightingFixtures: (roomId, positions, lumen) => {
        const state = get();
        if (readOnlyMode) {
            return 0;
        }
        const room = state.graph.rooms.find((item) => item.id === roomId);
        if (room === undefined || positions.length === 0) {
            set({ statusKey: 'lighting.failed' });
            return 0;
        }
        const ceiling = state.graph.floorPlan.ceilingHeightM;
        const fixtures = positions.map((position) => GraphNodeSchema.parse({
            id: crypto.randomUUID(),
            kind: 'light_fixture',
            label: `Светильник ${lumen} лм`,
            planPosition: { x: position.x, y: position.y },
            panelSlot: null,
            roomId,
            catalogDeviceId: null,
            specs: {
                ratedPower: Math.max(0, Math.round(lumen / 100)),
                ratedCurrent: 6,
                crossSection: 1.5,
                mountingHeight: Math.max(0, ceiling - 0.1),
            },
        }));
        set({
            ...commitGraph(state, ProjectGraphSchema.parse({
                ...state.graph,
                nodes: [...state.graph.nodes, ...fixtures],
            })),
            selectedRoomId: roomId,
            selectedNodeId: null,
            selectedEdgeId: null,
            statusKey: 'lighting.placed',
        });
        return fixtures.length;
    },

    setTool: (tool) => set({ tool, statusKey: 'status.ready' }),
    setArmedDeviceKind: (armedDeviceKind) => set({ armedDeviceKind, tool: 'device' }),
    setRoomDraftKind: (roomDraftKind) => set({ roomDraftKind }),
    setViewport: (viewport) => set({ viewport }),

    fitView: (containerWidth, containerHeight) => {
        const background = get().graph.floorPlan.background;
        const width = background?.widthPx ?? 1000;
        const height = background?.heightPx ?? 700;
        const scale = Math.min((containerWidth - 48) / width, (containerHeight - 48) / height, 1);
        const safeScale = scale > 0 ? scale : DEFAULT_SCALE_METERS_PER_PX;
        set({
            viewport: {
                scale: safeScale,
                x: (containerWidth - width * safeScale) / 2,
                y: (containerHeight - height * safeScale) / 2,
            },
        });
    },

    calibrateScale: (lengthPx, realLengthMm) => {
        if (readOnlyMode) {
            return false;
        }
        if (!Number.isFinite(lengthPx) || !Number.isFinite(realLengthMm)) {
            return false;
        }
        if (lengthPx <= 0 || realLengthMm <= 0) {
            return false;
        }
        const scaleMetersPerPx = realLengthMm / 1000 / lengthPx;
        set((state) => ({
            ...commitGraph(state, ProjectGraphSchema.parse({
                ...state.graph,
                floorPlan: { ...state.graph.floorPlan, scaleMetersPerPx },
            })),
            scaleDraft: null,
            statusKey: 'status.scaleSaved',
        }));
        return true;
    },

    setScaleDraft: (scaleDraft) => set({ scaleDraft }),

    addRoomVertex: (point) => set((state) => ({ roomDraft: [...state.roomDraft, point] })),

    popRoomVertex: () => set((state) => ({ roomDraft: state.roomDraft.slice(0, -1) })),

    clearRoomDraft: () => set({ roomDraft: [] }),

    finishRoom: () => {
        if (readOnlyMode) {
            return false;
        }
        const state = get();
        if (!isValidPolygon(state.roomDraft)) {
            return false;
        }
        const scale = state.graph.floorPlan.scaleMetersPerPx;
        const room = RoomZoneSchema.parse({
            id: crypto.randomUUID(),
            name: `Помещение ${state.graph.rooms.length + 1}`,
            type: state.roomDraftKind,
            polygon: state.roomDraft.map((point) => pxToMeters(point, scale)),
        });
        set({
            ...commitGraph(state, ProjectGraphSchema.parse({ ...state.graph, rooms: [...state.graph.rooms, room] })),
            roomDraft: [],
            selectedRoomId: room.id,
            selectedNodeId: null,
            selectedEdgeId: null,
            statusKey: 'status.roomCreated',
        });
        return true;
    },

    addNode: (kind, point) => {
        const state = get();
        if (readOnlyMode) {
            return;
        }
        const scale = state.graph.floorPlan.scaleMetersPerPx;
        const defaults: Record<UiDeviceKind, {
            label: string;
            ratedPower: number;
            ratedCurrent: number;
            crossSection: number;
            mountingHeight: number;
        }> = {
            panel: { label: 'Щит НКУ', ratedPower: 0, ratedCurrent: 16, crossSection: 2.5, mountingHeight: 1.5 },
            socket: { label: 'Розетка', ratedPower: 0, ratedCurrent: 16, crossSection: 2.5, mountingHeight: 0.3 },
            switch: { label: 'Выключатель', ratedPower: 0, ratedCurrent: 6, crossSection: 1.5, mountingHeight: 1.2 },
            light_fixture: { label: 'Светильник', ratedPower: 60, ratedCurrent: 6, crossSection: 1.5, mountingHeight: 2.5 },
            appliance: { label: 'Прибор', ratedPower: 1000, ratedCurrent: 16, crossSection: 2.5, mountingHeight: 0 },
        };
        const snapped = snapToWalls(point, state.graph.walls, scale);
        const node = GraphNodeSchema.parse({
            id: crypto.randomUUID(),
            kind,
            label: defaults[kind].label,
            planPosition: pxToMeters(snapped, scale),
            panelSlot: null,
            roomId: null,
            specs: {
                ratedPower: defaults[kind].ratedPower,
                ratedCurrent: defaults[kind].ratedCurrent,
                crossSection: defaults[kind].crossSection,
                mountingHeight: defaults[kind].mountingHeight,
            },
        });
        set({
            ...commitGraph(state, ProjectGraphSchema.parse({ ...state.graph, nodes: [...state.graph.nodes, node] })),
            selectedNodeId: node.id,
            selectedRoomId: null,
            selectedEdgeId: null,
            statusKey: 'status.devicePlaced',
        });
    },

    moveNode: (id, point) => {
        const state = get();
        if (readOnlyMode) {
            return;
        }
        const scale = state.graph.floorPlan.scaleMetersPerPx;
        const planPosition = pxToMeters(snapToWalls(point, state.graph.walls, scale), scale);
        set((current) => ({
            ...commitGraph(current, ProjectGraphSchema.parse({
                ...current.graph,
                nodes: current.graph.nodes.map((node) =>
                    node.id === id ? GraphNodeSchema.parse({ ...node, planPosition }) : node,
                ),
            })),
        }));
    },

    updateNode: (id, patch) => set((state) => (readOnlyMode ? {} : {
        ...commitGraph(state, ProjectGraphSchema.parse({
            ...state.graph,
            nodes: state.graph.nodes.map((node) => {
                if (node.id !== id) {
                    return node;
                }
                const specs = {
                    ...node.specs,
                    ...(patch.ratedPower !== undefined ? { ratedPower: patch.ratedPower } : {}),
                    ...(patch.ratedCurrent !== undefined ? { ratedCurrent: patch.ratedCurrent } : {}),
                    ...(patch.mountingHeight !== undefined ? { mountingHeight: patch.mountingHeight } : {}),
                };
                return GraphNodeSchema.parse({
                    ...node,
                    ...(patch.label !== undefined ? { label: patch.label } : {}),
                    ...(patch.roomId !== undefined ? { roomId: patch.roomId } : {}),
                    specs,
                });
            }),
        })),
    })),

    updateRoom: (id, patch) => set((state) => (readOnlyMode ? {} : {
        ...commitGraph(state, ProjectGraphSchema.parse({
            ...state.graph,
            rooms: state.graph.rooms.map((room) =>
                room.id === id ? RoomZoneSchema.parse({ ...room, ...patch }) : room,
            ),
        })),
    })),

    updateEdge: (id, patch) => set((state) => (readOnlyMode ? {} : {
        ...commitGraph(state, ProjectGraphSchema.parse({
            ...state.graph,
            edges: state.graph.edges.map((edge) => {
                if (edge.id !== id) {
                    return edge;
                }
                const cableSpecs = {
                    ...edge.cableSpecs,
                    ...(patch.crossSection !== undefined ? { crossSection: patch.crossSection } : {}),
                    ...(patch.conductorCount !== undefined ? { conductorCount: patch.conductorCount } : {}),
                };
                return GraphEdgeSchema.parse({
                    ...edge,
                    cableSpecs,
                    ...(patch.cableBrand !== undefined ? { cableBrand: patch.cableBrand } : {}),
                });
            }),
        })),
    })),

    startCable: (sourceNodeId) => {
        if (readOnlyMode) {
            set({ statusKey: 'comments.readOnly' });
            return;
        }
        const node = get().graph.nodes.find((item) => item.id === sourceNodeId);
        if (node === undefined || !canSourceCable(node)) {
            set({ statusKey: 'cable.invalidSource' });
            return;
        }
        set({
            tool: 'cable',
            cableDraft: { sourceNodeId, waypointsPx: [] },
            statusKey: 'cable.waypointHint',
        });
    },

    addCableWaypoint: (point) => set((state) => {
        if (readOnlyMode) {
            return {};
        }
        if (state.cableDraft === null) {
            return {};
        }
        return {
            cableDraft: {
                ...state.cableDraft,
                waypointsPx: [...state.cableDraft.waypointsPx, { x: point.x, y: point.y }],
            },
        };
    }),

    finishCable: (targetNodeId) => {
        if (readOnlyMode) {
            return false;
        }
        const state = get();
        const draft = state.cableDraft;
        if (draft === null || draft.sourceNodeId === targetNodeId) {
            return false;
        }
        const target = state.graph.nodes.find((node) => node.id === targetNodeId);
        if (target === undefined || !canTargetCable(target)) {
            set({ statusKey: 'cable.invalidTarget' });
            return false;
        }
        const targetPx = target.planPosition === null
            ? (draft.waypointsPx[draft.waypointsPx.length - 1] ?? { x: 0, y: 0 })
            : metersToPx(target.planPosition, state.graph.floorPlan.scaleMetersPerPx);
        const source = state.graph.nodes.find((node) => node.id === draft.sourceNodeId);
        const sourcePx = source?.planPosition === null || source === undefined
            ? (draft.waypointsPx[0] ?? { x: 0, y: 0 })
            : metersToPx(source.planPosition, state.graph.floorPlan.scaleMetersPerPx);
        const waypointsPx = [
            { x: sourcePx.x, y: sourcePx.y },
            ...draft.waypointsPx.map((point) => ({ x: point.x, y: point.y })),
            { x: targetPx.x, y: targetPx.y },
        ];
        const scale = state.graph.floorPlan.scaleMetersPerPx;
        const edge = GraphEdgeSchema.parse({
            id: crypto.randomUUID(),
            from: draft.sourceNodeId,
            to: targetNodeId,
            cableSpecs: {
                crossSection: 1.5,
                conductorCount: 3,
                material: 'cu',
                length: 0,
            },
            waypointsPx,
            waypointsM: waypointsPx.map((point) => pxToMeters(point, scale)),
            edgeType: CABLE_LINE_EDGE_TYPE,
            cableBrand: 'ВВГнг(А)-LS',
        });
        set({
            ...commitGraph(state, ProjectGraphSchema.parse({ ...state.graph, edges: [...state.graph.edges, edge] })),
            cableDraft: null,
            selectedEdgeId: edge.id,
            selectedNodeId: null,
            selectedRoomId: null,
            statusKey: 'status.cableCreated',
        });
        return true;
    },

    cancelCable: () => set({ cableDraft: null }),

    selectNode: (id) => set({ selectedNodeId: id, selectedRoomId: null, selectedEdgeId: null }),
    selectRoom: (id) => set({ selectedRoomId: id, selectedNodeId: null, selectedEdgeId: null }),
    selectEdge: (id) => set({ selectedEdgeId: id, selectedNodeId: null, selectedRoomId: null }),

    deleteSelected: () => set((state) => {
        if (readOnlyMode) {
            return {};
        }
        if (state.selectedNodeId !== null) {
            const id = state.selectedNodeId;
            return {
                ...commitGraph(state, ProjectGraphSchema.parse({
                    ...state.graph,
                    nodes: state.graph.nodes.filter((node) => node.id !== id),
                    edges: state.graph.edges.filter((edge) => edge.from !== id && edge.to !== id),
                })),
                selectedNodeId: null,
            };
        }
        if (state.selectedRoomId !== null) {
            const id = state.selectedRoomId;
            return {
                ...commitGraph(state, ProjectGraphSchema.parse({
                    ...state.graph,
                    rooms: state.graph.rooms.filter((room) => room.id !== id),
                    nodes: state.graph.nodes.map((node) =>
                        node.roomId === id ? { ...node, roomId: null } : node,
                    ),
                })),
                selectedRoomId: null,
            };
        }
        if (state.selectedEdgeId !== null) {
            return {
                ...commitGraph(state, ProjectGraphSchema.parse({
                    ...state.graph,
                    edges: state.graph.edges.filter((edge) => edge.id !== state.selectedEdgeId),
                })),
                selectedEdgeId: null,
            };
        }
        return {};
    }),

    setProjectName: (name) => set((state) => (readOnlyMode ? {} : {
        ...commitGraph(state, ProjectGraphSchema.parse({ ...state.graph, name: name.length > 0 ? name : 'Проект' })),
    })),

    resetSession: () => {
        bumpSessionEpoch();
        set({
            graph: freezeGraph(createEmptyProjectGraph()),
            serverProjectId: null,
            activeProjectRole: null,
            activeProjectSource: null,
            tool: 'select',
            armedDeviceKind: null,
            roomDraftKind: 'living',
            roomDraft: [],
            scaleDraft: null,
            cableDraft: null,
            selectedNodeId: null,
            selectedRoomId: null,
            selectedEdgeId: null,
            viewport: INITIAL_VIEWPORT,
            backgroundImage: null,
            statusKey: 'status.ready',
            past: Object.freeze([]),
            future: Object.freeze([]),
        });
    },

    setStatus: (statusKey) => set({ statusKey }),
}));

/** Действия, доступные через публичный фасад. */
const ACTION_KEYS = [
    'undo', 'redo', 'clearHistory', 'loadDemoProject', 'applyProposedGraph',
    'addDistributionPanel', 'addLightingFixtures', 'setTool', 'setArmedDeviceKind',
    'setRoomDraftKind', 'setViewport', 'fitView',
    'calibrateScale', 'setScaleDraft', 'addRoomVertex', 'popRoomVertex', 'clearRoomDraft',
    'finishRoom', 'addNode', 'moveNode', 'updateNode', 'updateRoom', 'updateEdge',
    'startCable', 'addCableWaypoint', 'finishCable', 'cancelCable', 'selectNode',
    'selectRoom', 'selectEdge', 'deleteSelected', 'setProjectName',
    'resetSession', 'setStatus',
] as const satisfies readonly (keyof EditorState)[];

type PublicActionKey = typeof ACTION_KEYS[number];

/** Публичное состояние store: allowlist + не-graph поля + actions. */
export type PublicEditorStoreState = PublicEditorState & Pick<
    EditorState,
    | 'tool' | 'armedDeviceKind' | 'roomDraftKind' | 'roomDraft' | 'scaleDraft'
    | 'cableDraft' | 'viewport' | 'backgroundImage' | PublicActionKey
>;

/** Источник allowlist-полей для toPublicEditorState. */
export interface PublicEditorStateSource {
    readonly statusKey: TranslationKey;
    readonly past: readonly ProjectGraph[];
    readonly future: readonly ProjectGraph[];
    readonly serverProjectId: string | null;
    readonly activeProjectRole: UserRole | null;
    readonly activeProjectSource: ActiveProjectSource | null;
    readonly selectedNodeId: string | null;
    readonly selectedRoomId: string | null;
    readonly selectedEdgeId: string | null;
}

let cachedInternalState: EditorState | null = null;
let cachedPublicState: PublicEditorStoreState | null = null;

/**
 * Построить замороженное публичное состояние без graph/history.
 * Кэш по идентичности внутреннего state сохраняет стабильные ссылки.
 * @param state Внутреннее состояние.
 * @returns Публичное состояние.
 */
function getPublicState(state: EditorState): PublicEditorStoreState {
    if (cachedInternalState === state && cachedPublicState !== null) {
        return cachedPublicState;
    }
    const actions = Object.fromEntries(ACTION_KEYS.map((key) => [key, state[key]]));
    const publicState = Object.freeze({
        ...toPublicEditorState(state),
        tool: state.tool,
        armedDeviceKind: state.armedDeviceKind,
        roomDraftKind: state.roomDraftKind,
        roomDraft: deepFreeze(structuredClone(state.roomDraft)),
        scaleDraft: state.scaleDraft === null ? null : deepFreeze(structuredClone(state.scaleDraft)),
        cableDraft: state.cableDraft === null ? null : deepFreeze(structuredClone(state.cableDraft)),
        viewport: Object.freeze({ ...state.viewport }),
        backgroundImage: state.backgroundImage,
        ...actions,
    }) as PublicEditorStoreState;
    cachedInternalState = state;
    cachedPublicState = publicState;
    return publicState;
}

/** Тип публичного hook + безопасные методы store. */
export interface EditorStoreHook {
    <T>(selector: (state: PublicEditorStoreState) => T): T;
    getState: () => PublicEditorStoreState;
    subscribe: (listener: (state: PublicEditorStoreState) => void) => () => void;
    setState: (...args: unknown[]) => never;
}

const editorStoreHook = ((selector: (state: PublicEditorStoreState) => unknown) =>
    useStore(runtime, (state) => selector(getPublicState(state)))) as EditorStoreHook;

editorStoreHook.getState = () => getPublicState(runtime.getState());
editorStoreHook.subscribe = (listener) => runtime.subscribe((state) => listener(getPublicState(state)));
editorStoreHook.setState = () => {
    throw new Error('editorStore.setState is not public; use editor actions');
};

/** Публичный фасад редактора. Raw graph/history недоступны. */
export const useEditorStore: EditorStoreHook = editorStoreHook;

/**
 * Подписка на внутренние изменения (для useSyncExternalStore snapshot-хука).
 * @param listener Callback без аргументов.
 * @returns Отписка.
 */
export function subscribeEditorStore(listener: () => void): () => void {
    return runtime.subscribe(listener);
}

/** Подпись snapshot-полей (viewport намеренно не входит — R8-01). */
function snapshotSignature(state: EditorState): readonly unknown[] {
    return [
        state.graph,
        state.statusKey,
        state.past.length,
        state.future.length,
        state.serverProjectId,
        state.activeProjectRole,
        state.activeProjectSource,
        state.selectedNodeId,
        state.selectedRoomId,
        state.selectedEdgeId,
    ];
}

let snapshotRevision = 0;
let cachedSnapshot: EditorSnapshot | null = null;
let lastSignature: readonly unknown[] = snapshotSignature(runtime.getState());

runtime.subscribe((state) => {
    const next = snapshotSignature(state);
    const changed = next.length !== lastSignature.length
        || next.some((value, index) => value !== lastSignature[index]);
    if (changed) {
        lastSignature = next;
        snapshotRevision += 1;
        cachedSnapshot = null;
    }
});

/**
 * Публичное безопасное состояние без graph/history/internal refs.
 * @param state Внутреннее состояние.
 * @returns Allowlist primitives.
 */
export function toPublicEditorState(state: PublicEditorStateSource): PublicEditorState {
    return {
        statusKey: state.statusKey,
        canUndo: state.past.length > 0,
        canRedo: state.future.length > 0,
        serverProjectId: state.serverProjectId,
        activeProjectRole: state.activeProjectRole,
        activeProjectSource: state.activeProjectSource,
        selectedNodeId: state.selectedNodeId,
        selectedRoomId: state.selectedRoomId,
        selectedEdgeId: state.selectedEdgeId,
    };
}

/**
 * Получить deep-cloned + deep-frozen snapshot.
 * Идентичность стабильна, пока не изменилось snapshot-поле.
 * @returns Замороженный snapshot.
 */
export function getEditorSnapshot(): EditorSnapshot {
    if (cachedSnapshot !== null) {
        return cachedSnapshot;
    }
    const state = runtime.getState();
    const snapshot: EditorSnapshot = deepFreeze({
        ...toPublicEditorState(state),
        graph: cloneGraph(state.graph),
    });
    cachedSnapshot = snapshot;
    return snapshot;
}

/**
 * Текущая revision snapshot (для R8-01 тестов).
 * @returns Номер revision.
 */
export function getEditorSnapshotRevision(): number {
    return snapshotRevision;
}

/** Код результата открытия проекта. */
export type OpenProjectCode =
    | 'ok'
    | 'not-found'
    | 'forbidden'
    | 'deferred-server'
    | 'needs-content'
    | 'invalid'
    | 'stale-session';

/** Результат открытия проекта. */
export interface OpenProjectResult {
    readonly ok: boolean;
    readonly code: OpenProjectCode;
    readonly message: string;
    readonly ref?: {
        readonly kind: 'demo' | 'local';
        readonly id: string;
        readonly name: string;
        readonly source: 'demo' | 'local';
    };
    readonly needsContent?: boolean;
}

/** Эпоха сессии: инвалидируется logout/сменой пользователя. */
let sessionEpoch = 0;

/** Инвалидировать доверенный контекст. */
function bumpSessionEpoch(): void {
    sessionEpoch += 1;
}

/**
 * Guarded application API для результатов async-операций.
 * Guard создаётся ДО первого await; после logout/смены пользователя/проекта
 * `isCurrent` и все apply-методы возвращают false. Guard одноразовый.
 */
export interface SessionGuard {
    /** Актуален ли контекст (до consume и без смены epoch). */
    readonly isCurrent: () => boolean;
    /** Применить graph (serverProjectId = null). */
    readonly applyGraph: (graph: ProjectGraph, statusKey?: TranslationKey) => boolean;
    /** Атомарно применить graph + serverProjectId. */
    readonly applyProject: (
        graph: ProjectGraph,
        serverProjectId: string | null,
        statusKey?: TranslationKey,
    ) => boolean;
    /** Применить background к текущему graph. */
    readonly applyBackground: (background: Background, image: HTMLImageElement | HTMLCanvasElement) => boolean;
    /** Запомнить serverProjectId. */
    readonly applyServerProjectId: (id: string | null) => boolean;
    /** Применить растровое изображение подложки. */
    readonly applyBackgroundImage: (image: HTMLImageElement | HTMLCanvasElement | null) => boolean;
}

/**
 * Создать guard для async-операции. Вызывать до первого `await`.
 * @returns Одноразовый session guard.
 */
export function beginSessionGuard(): SessionGuard {
    const epoch = sessionEpoch;
    let consumed = false;
    const isCurrent = (): boolean => !consumed && epoch === sessionEpoch;
    const consume = (): boolean => {
        if (!isCurrent() || readOnlyMode) {
            return false;
        }
        consumed = true;
        return true;
    };
    const applyProject = (
        graph: ProjectGraph,
        serverProjectId: string | null,
        statusKey: TranslationKey = 'status.projectLoaded',
    ): boolean => {
        const parsed = ProjectGraphSchema.safeParse(graph);
        if (!parsed.success) {
            return false;
        }
        if (!consume()) {
            return false;
        }
        runtime.setState((state) => ({
            ...commitGraph(state, parsed.data),
            serverProjectId,
            activeProjectRole: null,
            activeProjectSource: serverProjectId === null ? null : 'server',
            backgroundImage: null,
            selectedNodeId: null,
            selectedRoomId: null,
            selectedEdgeId: null,
            roomDraft: [],
            scaleDraft: null,
            cableDraft: null,
            statusKey,
        }));
        bumpSessionEpoch();
        return true;
    };
    return {
        isCurrent,
        applyGraph: (graph, statusKey) => applyProject(graph, null, statusKey),
        applyProject,
        applyBackground: (background, image) => {
            const state = runtime.getState();
            const parsed = ProjectGraphSchema.safeParse({
                ...state.graph,
                floorPlan: { ...state.graph.floorPlan, background },
            });
            if (!parsed.success) {
                return false;
            }
            if (!consume()) {
                return false;
            }
            runtime.setState((current) => ({
                ...commitGraph(current, parsed.data),
                backgroundImage: image,
                roomDraft: [],
                scaleDraft: null,
            }));
            bumpSessionEpoch();
            return true;
        },
        applyServerProjectId: (id) => {
            if (!consume()) {
                return false;
            }
            runtime.setState({ serverProjectId: id });
            return true;
        },
        applyBackgroundImage: (image) => {
            if (!consume()) {
                return false;
            }
            runtime.setState({ backgroundImage: image });
            return true;
        },
    };
}

useAuthStore.subscribe((state, previous) => {
    if (state.user?.id !== previous.user?.id || state.user?.role !== previous.user?.role) {
        bumpSessionEpoch();
    }
});

/**
 * Применить доверенный граф. Не экспортируется как публичный API:
 * вызывается только openProject после проверки источника/роли/сессии.
 * @param graph Граф.
 * @param meta Проверенные роль/источник/имя.
 * @param epoch Эпоха сессии на момент начала операции.
 * @returns Результат.
 */
function applyLoadedGraph(
    graph: ProjectGraph,
    meta: { name?: string; role: UserRole | null; source: ActiveProjectSource },
    epoch: number,
): OpenProjectResult {
    const parsed = ProjectGraphSchema.safeParse(
        meta.name === undefined ? graph : { ...graph, name: meta.name },
    );
    if (!parsed.success) {
        return { ok: false, code: 'invalid', message: 'Некорректный граф проекта.' };
    }
    if (epoch !== sessionEpoch) {
        return { ok: false, code: 'stale-session', message: 'Сессия изменилась; загрузка отменена.' };
    }
    runtime.setState((state) => ({
        ...commitGraph(state, parsed.data),
        serverProjectId: null,
        activeProjectRole: meta.role,
        activeProjectSource: meta.source,
        backgroundImage: null,
        selectedNodeId: null,
        selectedRoomId: null,
        selectedEdgeId: null,
        roomDraft: [],
        scaleDraft: null,
        cableDraft: null,
        statusKey: 'status.projectLoaded',
    }));
    bumpSessionEpoch();
    return { ok: true, code: 'ok', message: 'Проект открыт.' };
}

/**
 * Единственный публичный путь доверенного открытия проекта (UI-05).
 * Роль/источник выводятся из auth/local repository, а не из аргументов UI.
 * @param selection Выбор проекта без graph/role/source.
 * @returns Результат.
 */
export function openProject(selection: ProjectSelection): OpenProjectResult {
    const catalog = selection.kind === 'demo'
        ? DEMO_PROJECTS.find((project) => (project.id as string) === selection.demoId)
        : undefined;
    const parsedSelection = parseProjectSelection(selection);
    if (parsedSelection === null && catalog === undefined) {
        return { ok: false, code: 'invalid', message: 'Некорректный выбор проекта.' };
    }
    const epoch = sessionEpoch;

    if (selection.kind === 'server') {
        return {
            ok: false,
            code: 'deferred-server',
            message: 'Серверные проекты отложены до отдельного решения PO (PRE-AUTH-01).',
        };
    }

    if (selection.kind === 'demo') {
        const demoId = selection.demoId;
        const graph = catalog === undefined
            ? createEmptyProjectGraph(`Demo ${demoId}`)
            : catalog.createGraph();
        const user = useAuthStore.getState().user;
        const applied = applyLoadedGraph(
            graph,
            { role: user?.role ?? null, source: 'demo' },
            epoch,
        );
        if (!applied.ok) {
            return applied;
        }
        return {
            ...applied,
            code: catalog === undefined ? 'needs-content' : 'ok',
            message: catalog === undefined
                ? 'Demo-проект без содержимого: добавьте элементы.'
                : 'Demo-проект открыт.',
            needsContent: catalog === undefined,
            ref: {
                kind: 'demo',
                id: selection.demoId,
                name: graph.name,
                source: 'demo',
            },
        };
    }

    const user = useAuthStore.getState().user;
    if (user === null) {
        return { ok: false, code: 'forbidden', message: 'Локальный проект доступен только владельцу.' };
    }
    if (user.role === 'client') {
        return { ok: false, code: 'forbidden', message: 'Роль client не может открывать локальный проект.' };
    }
    const record = findLocalProject(user.id, selection.localId);
    if (record === null) {
        return { ok: false, code: 'not-found', message: 'Локальный проект не найден.' };
    }
    const applied = applyLoadedGraph(
        record.graph,
        { name: record.name, role: record.role, source: 'local' },
        epoch,
    );
    if (!applied.ok) {
        return applied;
    }
    return {
        ...applied,
        message: 'Локальный проект открыт.',
        ref: {
            kind: 'local',
            id: selection.localId,
            name: record.name,
            source: 'local',
        },
    };
}

/**
 * Перевести точку из пикселей в метры через масштаб плана.
 * @param point Точка в пикселях.
 * @param scale Масштаб метры/пикс.
 * @returns Точка в метрах.
 */
export function toMeters(point: ScreenPoint, scale: number | null): Point {
    return pxToMeters(point, scale);
}

/**
 * Получить эффективный масштаб плана.
 * @param scale Масштаб из графа.
 * @returns Положительный масштаб.
 */
export function planScale(scale: number | null): number {
    return effectiveScale(scale);
}
