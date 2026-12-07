// © 2026 RuChating (iilmchat) · VoltWireCraft v0.9.1
/** UI-17: общая настройка jsdom-тестов. */
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => {
    cleanup();
});
