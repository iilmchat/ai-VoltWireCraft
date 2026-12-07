// © 2026 RuChating (iilmchat) · VoltWireCraft v0.9.1
/**
 * UI-06 slate-gate: shell-файлы не должны содержать hardcoded `slate-*`.
 * Ограничение — утверждённый scope UI Wave 1 (shell/shared primitives).
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/** Файлы, входящие в UI-06 scope. */
const FILES = [
    'apps/web/src/App.tsx',
    'apps/web/src/components/Header.tsx',
    'apps/web/src/components/Palette.tsx',
    'apps/web/src/components/InspectorPanel.tsx',
    'apps/web/src/components/AiAssistantDrawer.tsx',
    'apps/web/src/components/CommentsDrawer.tsx',
    'apps/web/src/components/Panel3DView.tsx',
    'apps/web/src/components/AuthModal.tsx',
    'apps/web/src/components/ProjectsDashboard.tsx',
    'apps/web/src/components/PanelSelector.tsx',
    'apps/web/src/index.css',
    'apps/web/src/styles/theme-m3.css',
];

const TOKEN = /slate-/;
let failures = 0;

for (const file of FILES) {
    const lines = readFileSync(resolve(file), 'utf8').split(/\r?\n/);
    lines.forEach((line, index) => {
        if (TOKEN.test(line)) {
            console.error(`${file}:${index + 1}: forbidden slate-* token`);
            failures += 1;
        }
    });
}

if (failures > 0) {
    console.error(`UI theme gate FAILED: ${failures} hardcoded slate-* token(s).`);
    process.exit(1);
}

console.log(`UI theme gate PASSED: ${FILES.length} shell files, 0 slate-* tokens.`);
