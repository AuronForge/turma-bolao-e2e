import type {Browser,BrowserContextOptions} from '@playwright/test';
import {testTarget} from '../../config/target.ts';
export function newTestContext(browser:Browser,options:BrowserContextOptions){const t=testTarget();if(options.baseURL!==t.baseURL)throw Error('O contexto adicional deve usar a mesma origem validada.');return browser.newContext({...options,ignoreHTTPSErrors:t.ignoreHTTPSErrors,extraHTTPHeaders:t.extraHTTPHeaders});}
