// © 2026 RuChating (iilmchat) · VoltWireCraft v0.9.1
/**
 * Иммутабельные графы для публичного состояния редактора (N-07).
 *
 * Внутренний store хранит только глубоко замороженные графы. Любая попытка
 * мутировать объект, полученный из публичного API, не меняет store.
 */
import type { ProjectGraph } from '@voltwirecraft/shared/graph.schema.js';

/**
 * Рекурсивно заморозить объект/массив.
 * @param value Значение.
 * @returns То же значение, глубоко замороженное.
 */
export function deepFreeze<T>(value: T): T {
    if (typeof value !== 'object' || value === null || Object.isFrozen(value)) {
        return value;
    }
    for (const key of Object.keys(value)) {
        const child = (value as Record<string, unknown>)[key];
        if (typeof child === 'object' && child !== null) {
            deepFreeze(child);
        }
    }
    return Object.freeze(value);
}

/**
 * Клонировать и глубоко заморозить граф.
 * @param graph Валидированный граф.
 * @returns Независимый замороженный граф.
 */
export function freezeGraph(graph: ProjectGraph): ProjectGraph {
    return deepFreeze(structuredClone(graph));
}

/**
 * Клонировать граф (публичный snapshot не должен делить ссылки с внутренним).
 * @param graph Граф.
 * @returns Изменяемая копия.
 */
export function cloneGraph(graph: ProjectGraph): ProjectGraph {
    return structuredClone(graph);
}
