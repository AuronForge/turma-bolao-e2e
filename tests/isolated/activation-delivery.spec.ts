import {test,expect,type APIRequestContext} from '@playwright/test';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {randomUUID} from 'node:crypto';
import {mailLink,testTarget} from '../../config/target.ts';
const execute=promisify(execFile);
type Snapshot={accounts:{id:string;name:string;status:string;generation:number;createdAt:string}[];deliveries:{generation:number;state:string}[]};
async function fault(action:'stop'|'restore'|'snapshot',email?:string){
 const {stdout}=await execute('python3',['scripts/mail-fault.py',action,...email?['--email',email]:[]],{timeout:35000});
 return JSON.parse(stdout);
}
async function messages(request:APIRequestContext,email:string){
 const r=await request.get('/mailpit/api/v1/messages');expect(r.status()).toBe(200);
 return (await r.json()).messages.filter((m:{To:{Address:string}[]})=>m.To.some(t=>t.Address===email)) as {ID:string}[];
}
test.use({trace:'off'});
test('@smoke @smtp-failure falha real de SMTP preserva a conta e o reenvio pela tela ativa a mesma identidade',async({page,request,baseURL},info)=>{
 test.setTimeout(150000);
 expect(testTarget().mode).toBe('isolated');
 const email='smtp-fault-'+randomUUID()+'@example.test',password='Synthetic1!',name='Conta preservada após falha SMTP';
 let first:Snapshot;
 try{
  expect(await fault('stop')).toEqual({mailpitRunning:false});
  await page.goto('/cadastro');await page.getByLabel('Seu nome').fill(name);await page.getByLabel('E-mail',{exact:true}).fill(email);await page.getByLabel('Senha',{exact:true}).fill(password);await page.getByLabel('Confirme a senha').fill(password);
  const response=page.waitForResponse(r=>r.request().method()==='POST'&&new URL(r.url()).pathname==='/api/v1/auth/registrations');
  await page.getByRole('button',{name:'Criar minha conta',exact:true}).click();
  const registration=await response;expect(registration.status()).toBe(202);const body=await registration.json();expect(Object.keys(body).sort()).toEqual(['message','requestId']);expect(body.message).toBe('Se a solicitação puder ser atendida, enviaremos as instruções ao e-mail informado.');
  await expect(page.getByRole('heading',{name:'Confira seu e-mail',exact:true})).toBeVisible();await expect(page.getByRole('alert')).toHaveCount(0);
  await expect.poll(async()=>((await fault('snapshot',email)) as Snapshot).deliveries,{timeout:15000}).toEqual([{generation:1,state:'FAILED'}]);
  first=await fault('snapshot',email) as Snapshot;expect(first.accounts).toHaveLength(1);expect(first.accounts[0]).toMatchObject({name,status:'PENDING_ACTIVATION',generation:1});
  const login=await request.post('/api/v1/auth/session',{headers:{Origin:baseURL!},data:{email,password}});expect(login.status()).toBe(401);
 }finally{
  expect(await fault('restore')).toEqual({mailpitRunning:true});
 }
 await expect.poll(async()=>{try{return (await request.get('/mailpit/api/v1/messages')).status();}catch{return 0;}},{timeout:15000}).toBe(200);
 expect(await messages(request,email)).toHaveLength(0);
 // Respect the real server's 60-second interval; no clock or database timestamps are changed.
 const resend=page.getByRole('button',{name:'Reenviar ativação',exact:true});await expect(resend).toBeEnabled({timeout:75000});
 const resent=page.waitForResponse(r=>r.request().method()==='POST'&&new URL(r.url()).pathname==='/api/v1/auth/activation-requests');
 await resend.click();const reply=await resent;expect(reply.status()).toBe(202);expect(Object.keys(await reply.json()).sort()).toEqual(['message','requestId']);
 await expect.poll(async()=>(await messages(request,email)).length,{timeout:15000}).toBe(1);
 const message=(await messages(request,email))[0],detail=await (await request.get('/mailpit/api/v1/message/'+message.ID)).json();const link=mailLink(detail.Text,baseURL!,'/ativar');expect(link).not.toBe('');
 await expect.poll(async()=>((await fault('snapshot',email)) as Snapshot).deliveries,{timeout:15000}).toEqual([{generation:1,state:'FAILED'},{generation:2,state:'ACCEPTED_BY_PROVIDER'}]);
 const before=await fault('snapshot',email) as Snapshot;expect(before.accounts).toEqual([{...first!.accounts[0],generation:2}]);
 await page.goto(link);await expect(page).toHaveURL(baseURL+'/ativar');await page.getByRole('button',{name:'Confirmar meu e-mail',exact:true}).click();await expect(page.getByRole('heading',{name:'E-mail confirmado!',exact:true})).toBeVisible();
 await page.goto('/entrar');await page.getByLabel('E-mail',{exact:true}).fill(email);await page.getByLabel('Senha',{exact:true}).fill(password);await page.getByRole('button',{name:'Entrar',exact:true}).click();await expect(page.getByRole('heading',{name:'Sua conta',exact:true})).toBeVisible();
 const after=await fault('snapshot',email) as Snapshot;expect(after.accounts).toEqual([{...before.accounts[0],status:'ACTIVE'}]);expect(after.deliveries).toEqual(before.deliveries);
 await info.attach('smtp-recovery-proof',{body:JSON.stringify({failedAttemptPersisted:true,sameAccountPreserved:true,resendAccepted:true,activationAndOriginalPasswordLoginPassed:true}),contentType:'application/json'});
});
