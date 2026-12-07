import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

/** UI-17: отдельный jsdom-прогон компонентных тестов (*.test.tsx). */
export default defineConfig({
    plugins: [react()],
    test: {
        environment: 'jsdom',
        include: ['src/**/*.test.tsx'],
        setupFiles: ['src/test/setup.ts'],
        css: false,
        restoreMocks: true,
    },
});
