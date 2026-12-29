import {request,type FullConfig} from '@playwright/test';
import {testTarget,assertHomologationMarker} from './target.ts';
export default async function setup(config:FullConfig){
 const t=testTarget();if(config.metadata.targetMode!==t.mode||config.metadata.targetOrigin!==t.baseURL)throw Error('O destino da configuração diverge do ambiente.');
 if(t.mode==='isolated')return;
 const client=await request.newContext({baseURL:t.baseURL,extraHTTPHeaders:t.extraHTTPHeaders,ignoreHTTPSErrors:false});
 try{const r=await client.get('/healthz',{maxRedirects:0});assertHomologationMarker(r.status(),r.headers()['x-turmabolao-environment']);}finally{await client.dispose();}
}
