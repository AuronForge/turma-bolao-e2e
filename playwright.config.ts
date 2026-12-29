import {defineConfig,devices} from '@playwright/test';
import {shared} from './config/shared.ts';
import {testTarget} from './config/target.ts';
export default defineConfig({...shared(testTarget()),projects:[{name:'chromium',use:{...devices['Desktop Chrome']}}]});
