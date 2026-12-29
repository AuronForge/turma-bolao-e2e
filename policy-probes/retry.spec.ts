import {test,expect} from '@playwright/test';
test('controlled retry diagnostic',async({browserName},info)=>{expect(browserName).toBe('chromium');expect(info.retry).toBe(process.env.TB_GATE_PROBE==='flaky'?1:0);});
