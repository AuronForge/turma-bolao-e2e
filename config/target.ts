export type Target={mode:'isolated'|'homologation';baseURL:string;ignoreHTTPSErrors:boolean;extraHTTPHeaders:Record<string,string>};
type Env=Record<string,string|undefined>;
export function origin(value:string|undefined,name:string){
 let url:URL;try{url=new URL(value??'');}catch{throw Error('Configure '+name+' como uma origem HTTPS.');}
 if(url.protocol!=='https:'||url.origin!==value||url.username||url.password)throw Error(name+' deve ser somente a origem HTTPS, sem caminho, credenciais, query ou fragmento.');return url.origin;
}
const loopback=(s:string)=>['localhost','127.0.0.1','[::1]'].includes(new URL(s).hostname);
export function testTarget(env:Env=process.env):Target{
 const mode=env.TB_E2E_TARGET??'isolated';
 if(mode!=='isolated'&&mode!=='homologation')throw Error('As suítes que alteram dados aceitam somente isolated ou homologation. Use a configuração separada para produção.');
 if(mode==='isolated'){
  const baseURL=origin(env.BASE_URL??'https://localhost:8443','BASE_URL');if(!loopback(baseURL))throw Error('isolated exige HTTPS em loopback. Um destino remoto não é aceito.');
  return {mode,baseURL,ignoreHTTPSErrors:true,extraHTTPHeaders:{}};
 }
 const baseURL=origin(env.HOMOLOGATION_ORIGIN,'HOMOLOGATION_ORIGIN');
 if(loopback(baseURL)||env.BASE_URL&&origin(env.BASE_URL,'BASE_URL')!==baseURL||env.PRODUCTION_ORIGIN&&origin(env.PRODUCTION_ORIGIN,'PRODUCTION_ORIGIN')===baseURL)throw Error('A origem de homologação deve ser remota, explícita e distinta da produção.');
 if(!env.CF_ACCESS_CLIENT_ID||!env.CF_ACCESS_CLIENT_SECRET)throw Error('Configure a credencial técnica do Cloudflare Access para homologação.');
 return {mode,baseURL,ignoreHTTPSErrors:false,extraHTTPHeaders:{'CF-Access-Client-Id':env.CF_ACCESS_CLIENT_ID,'CF-Access-Client-Secret':env.CF_ACCESS_CLIENT_SECRET}};
}
export function productionTarget(env:Env=process.env){
 if(env.CONFIRM_PRODUCTION_SMOKE!=='true')throw Error('O smoke de produção exige CONFIRM_PRODUCTION_SMOKE=true.');
 const baseURL=origin(env.PRODUCTION_ORIGIN,'PRODUCTION_ORIGIN');
 if(loopback(baseURL)||env.BASE_URL&&origin(env.BASE_URL,'BASE_URL')!==baseURL||env.HOMOLOGATION_ORIGIN&&origin(env.HOMOLOGATION_ORIGIN,'HOMOLOGATION_ORIGIN')===baseURL)throw Error('A origem de produção deve ser remota, explícita e distinta da homologação.');
 return baseURL;
}
export function mailLink(text:string,baseURL:string,path:string){
 for(const candidate of text.match(/https:\/\/[^\s<>]+/g)??[]){try{const u=new URL(candidate);if(u.origin===baseURL&&u.pathname===path&&!u.search&&!u.username&&!u.password&&/^#token=[A-Za-z0-9_-]{43}$/.test(u.hash))return candidate;}catch{/* Ignore unrelated malformed links. */}}
 return '';
}
export function assertHomologationMarker(status:number,marker:string|undefined){if(status!==200||marker!=='homologation')throw Error('Homologação não comprovada: o gateway deve responder /healthz com 200 e X-TurmaBolao-Environment: homologation antes de permitir testes com escrita.');}
