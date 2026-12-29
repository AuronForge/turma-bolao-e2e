import {defineConfig,devices} from '@playwright/test';
import {shared} from './config/shared.ts';
import {testTarget} from './config/target.ts';
if(!process.env.TB_E2E_TARGET)throw Error('Defina TB_E2E_TARGET=isolated para qualificar os perfis no CI, ou homologation para a homologação autorizada.');
const participantFiles=['**/public-pools.spec.ts','**/participation.spec.ts'];
export default defineConfig({...shared(testTarget()),projects:[
 {name:'chromium',use:{...devices['Desktop Chrome']}},
 {name:'firefox',use:{...devices['Desktop Firefox']}},
 {name:'webkit',use:{...devices['Desktop Safari']}},
 {name:'mobile-chromium',testMatch:participantFiles,use:{...devices['Pixel 7']}},
 {name:'mobile-webkit',testMatch:participantFiles,use:{...devices['iPhone 13']}}
]});
