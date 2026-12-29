import {test,expect} from '@playwright/test';
// Only these two GETs run in production. Public pool reads can expire pools and are excluded.
test('production smoke uses only health and static frontend GETs',async({request})=>{
 const health=await request.get('/api/v1/health',{maxRedirects:0});expect(health.status()).toBe(200);expect(await health.json()).toEqual({status:'ready'});
 const frontend=await request.get('/',{maxRedirects:0});expect(frontend.status()).toBe(200);expect(frontend.headers()['content-type']).toContain('text/html');expect(await frontend.text()).toContain('<div id="root">');
});
