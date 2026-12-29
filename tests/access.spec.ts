import {mailLink as validatedMailLink,testTarget} from '../config/target.ts';
import {newTestContext} from './support/context.ts';
import {test,expect,type APIRequestContext,type Page} from '@playwright/test';
import {randomUUID} from 'node:crypto';
const password='Synthetic1!';
async function mailLink(request:APIRequestContext,email:string,path:string){
  let link='';
  await expect.poll(async()=>{
    const list=await (await request.get('/mailpit/api/v1/messages')).json();
    for(const message of list.messages??[]){
      if(!message.To.some((t:{Address:string})=>t.Address===email))continue;
      const detail=await (await request.get('/mailpit/api/v1/message/'+message.ID)).json();
      const candidate=validatedMailLink(detail.Text,testTarget().baseURL,path);
      if(candidate&&new URL(candidate).pathname===path){link=candidate;return true;}
    }
    return false;
  },{timeout:10000}).toBe(true);return link;
}
async function active(request:APIRequestContext,origin:string){
  const email='access-'+randomUUID()+'@example.test';
  expect((await request.post('/api/v1/auth/registrations',{headers:{Origin:origin},data:{name:'Pessoa de teste',email,password,passwordConfirmation:password}})).status()).toBe(202);
  const link=await mailLink(request,email,'/ativar'),token=new URLSearchParams(new URL(link).hash.slice(1)).get('token');
  expect((await request.post('/api/v1/auth/activations',{headers:{Origin:origin},data:{token}})).status()).toBe(204);return email;
}
async function enter(page:Page,email:string,secret=password){await page.goto('/entrar');await page.getByLabel('E-mail',{exact:true}).fill(email);await page.getByLabel('Senha',{exact:true}).fill(secret);await page.getByRole('button',{name:'Entrar',exact:true}).click();}
test('@smoke login, cookie seguro, restauração sem atividade e logout',async({page,request,baseURL})=>{
  const email=await active(request,baseURL!);await page.setViewportSize({width:390,height:844});await enter(page,email);await expect(page.getByRole('heading',{name:'Sua conta',exact:true})).toBeVisible();
  const cookie=(await page.context().cookies()).find(c=>c.name==='__Host-tb_session');expect(cookie).toMatchObject({httpOnly:true,secure:true,sameSite:'Lax',path:'/'});expect(cookie!.value).toMatch(/^[A-Za-z0-9_-]{43}$/);
  expect(await page.evaluate(()=>document.cookie)).not.toContain('__Host-tb_session');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  const api=page.context().request,before=await (await api.get('/api/v1/auth/session')).json();await page.reload();await expect(page.getByRole('heading',{name:'Sua conta',exact:true})).toBeVisible();const restored=await (await api.get('/api/v1/auth/session')).json();expect(restored.idleExpiresAt).toBe(before.idleExpiresAt);
  expect((await api.post('/api/v1/auth/session/activity',{headers:{Origin:baseURL!}})).status()).toBe(403);
  const touch=await api.post('/api/v1/auth/session/activity',{headers:{Origin:baseURL!,'X-CSRF-Token':restored.csrfToken}});expect(touch.status()).toBe(200);expect((await touch.json()).expiresAt).toBe(before.expiresAt);
  await page.getByRole('button',{name:'Sair da conta'}).click();await expect(page.getByRole('heading',{name:'Entre na sua conta'})).toBeVisible();expect((await api.get('/api/v1/auth/session')).status()).toBe(401);
  expect((await api.delete('/api/v1/auth/session',{headers:{Origin:baseURL!}})).status()).toBe(403);
  expect((await api.delete('/api/v1/auth/session',{headers:{Origin:baseURL!,'X-CSRF-Token':restored.csrfToken}})).status()).toBe(204);
});
test('@smoke recuperação por e-mail redefine uma vez e revoga todas as sessões',async({page,request,browser,baseURL})=>{
  const email=await active(request,baseURL!);await enter(page,email);await expect(page.getByRole('heading',{name:'Sua conta',exact:true})).toBeVisible();
  const other=await newTestContext(browser,{baseURL,ignoreHTTPSErrors:true});
  try{
    expect((await other.request.post('/api/v1/auth/session',{headers:{Origin:baseURL!},data:{email,password}})).status()).toBe(200);
    await page.goto('/recuperar');await page.getByLabel('E-mail de recuperação').fill(email);await page.getByRole('button',{name:'Enviar instruções'}).click();await expect(page.getByRole('heading',{name:'Confira seu e-mail'})).toBeVisible();
    const link=await mailLink(request,email,'/redefinir');await page.goto(link);await expect(page).toHaveURL(baseURL+'/redefinir');expect((await page.context().request.get('/api/v1/auth/session')).status()).toBe(200);
    await page.getByLabel('Nova senha',{exact:true}).fill('Changed1!');await page.getByLabel('Confirme a nova senha').fill('Changed1!');await page.getByRole('button',{name:'Salvar nova senha'}).click();await expect(page.getByRole('heading',{name:'Senha atualizada!'})).toBeVisible();
    expect((await other.request.get('/api/v1/auth/session')).status()).toBe(401);expect((await page.context().request.get('/api/v1/auth/session')).status()).toBe(401);
    const token=new URLSearchParams(new URL(link).hash.slice(1)).get('token');expect((await request.post('/api/v1/auth/password-resets',{headers:{Origin:baseURL!},data:{token,password:'Changed1!',passwordConfirmation:'Changed1!'}})).status()).toBe(400);
    expect((await request.post('/api/v1/auth/session',{headers:{Origin:baseURL!},data:{email,password}})).status()).toBe(401);
    await enter(page,email,'Changed1!');await expect(page.getByRole('heading',{name:'Sua conta',exact:true})).toBeVisible();
  }finally{await other.close();}
});
test('@smoke quinta falha de login inicia pausa e a interface respeita Retry-After',async({page,request,baseURL})=>{
  const email='unknown-login-'+randomUUID()+'@example.test';
  for(let i=0;i<4;i++)expect((await request.post('/api/v1/auth/session',{headers:{Origin:baseURL!},data:{email,password}})).status()).toBe(401);
  await enter(page,email);await expect(page.getByRole('alert')).toContainText('Aguarde');await expect(page.getByRole('button',{name:/Tente em \d+s/})).toBeDisabled();
  const blocked=await request.post('/api/v1/auth/session',{headers:{Origin:baseURL!},data:{email,password}});expect(blocked.status()).toBe(429);expect(Number(blocked.headers()['retry-after'])).toBeGreaterThan(0);
});
