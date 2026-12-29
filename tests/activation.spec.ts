import {mailLink as validatedMailLink,testTarget} from '../config/target.ts';
import {test,expect,type APIRequestContext} from '@playwright/test';
import {randomUUID} from 'node:crypto';
async function activationLink(request:APIRequestContext,email:string){
  let link='';
  await expect.poll(async()=>{
    const list=await (await request.get('/mailpit/api/v1/messages')).json();
    const message=(list.messages??[]).find((m:{To:{Address:string}[]})=>m.To.some(t=>t.Address===email));
    if(!message)return false;
    const detail=await (await request.get('/mailpit/api/v1/message/'+message.ID)).json();
    link=validatedMailLink(detail.Text,testTarget().baseURL,'/ativar')??'';
    return !!link;
  },{timeout:10000}).toBe(true);
  return link;
}
test('@smoke cadastro, e-mail, ativação explícita e link de uso único',async({page,request,baseURL})=>{
  const email='activation-'+randomUUID()+'@example.test';
  await page.goto('/');
  await page.getByLabel('Seu nome').fill('Pessoa de teste');
  await page.getByLabel('E-mail',{exact:true}).fill(email);
  await page.getByLabel('Senha',{exact:true}).fill('Synthetic1!');
  await page.getByLabel('Confirme a senha').fill('Synthetic1!');
  await page.getByRole('button',{name:'Criar minha conta'}).click();
  await expect(page.getByRole('heading',{name:'Confira seu e-mail'})).toBeVisible();
  const link=await activationLink(request,email);
  await page.goto(link);
  await expect(page).toHaveURL(baseURL+'/ativar');
  await expect(page.getByRole('button',{name:'Confirmar meu e-mail'})).toBeVisible();
  await page.getByRole('button',{name:'Confirmar meu e-mail'}).click();
  await expect(page.getByRole('heading',{name:'E-mail confirmado!'})).toBeVisible();
  const token=new URLSearchParams(new URL(link).hash.slice(1)).get('token');
  const replay=await request.post('/api/v1/auth/activations',{headers:{Origin:baseURL!},data:{token}});
  expect(replay.status()).toBe(400);
});
test('@smoke senha inválida não conclui cadastro e recebe erro de campo',async({page})=>{
  await page.goto('/cadastro');
  await page.getByLabel('Seu nome').fill('Pessoa de teste');
  await page.getByLabel('E-mail',{exact:true}).fill('invalid-'+randomUUID()+'@example.test');
  await page.getByLabel('Senha',{exact:true}).fill('abcdef12');
  await page.getByLabel('Confirme a senha').fill('abcdef12');
  await page.getByRole('button',{name:'Criar minha conta'}).click();
  await expect(page.getByRole('alert')).toContainText('Revise os campos');
});
test('@smoke reenvio desconhecido é genérico e respeita intervalo',async({request,baseURL})=>{
  const email='unknown-'+randomUUID()+'@example.test';
  const first=await request.post('/api/v1/auth/activation-requests',{headers:{Origin:baseURL!},data:{email}});
  expect(first.status()).toBe(202);
  const next=await request.post('/api/v1/auth/activation-requests',{headers:{Origin:baseURL!},data:{email}});
  expect(next.status()).toBe(429);expect(Number(next.headers()['retry-after'])).toBeGreaterThan(0);
});
