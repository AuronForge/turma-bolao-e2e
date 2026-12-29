import assert from 'node:assert/strict';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const execute=promisify(execFile);
export type ReceiptImageData={id:string;issuedAt:string;issuedPaymentStatus:string;participant:{name:string;email:string;whatsApp:string};games:{numbers:number[]}[];totalCents:string;poolSnapshot:{modality:'MEGA_SENA'|'LOTOFACIL'|'QUINA';contestNumber:number;nickname?:string;drawAt:string;pricePerGameCents:string;sharingRule:'EQUAL_PER_PERSON'|'PROPORTIONAL_TO_PAID_GAMES';pixKey:string;pixBeneficiary:string;paymentDeadline:string;submissionDeadline:string;instructions?:string}};
export type OcrText={text:string;identifiers:string};
const readable=(s:string)=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[·•]/g,'-').replace(/\s/g,'');
const date=(s:string)=>new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',dateStyle:'short',timeStyle:'medium'}).format(new Date(s));
const money=(s:string)=>{const n=BigInt(s);return 'R$ '+(n/100n).toLocaleString('pt-BR')+','+String(n%100n).padStart(2,'0');};
const labels={MEGA_SENA:'Mega-Sena',LOTOFACIL:'Lotofácil',QUINA:'Quina'};

/** Compare visible OCR to independently reloaded receipt data, never to renderer markup or PNG metadata. */
export function compareReceiptText(ocr:OcrText,r:ReceiptImageData){
 const p=r.poolSnapshot,text=readable(ocr.text),checked:string[]=[];
 const field=(name:string,actual:string|undefined,expected:string)=>{assert.equal(actual,readable(expected),'PNG OCR differs at '+name);checked.push(name);};
 const between=(start:string,end:string)=>{const a=text.indexOf(readable(start)),b=text.indexOf(readable(end),a+readable(start).length);assert.ok(a>=0&&b>a,'Missing PNG field boundaries: '+start);return text.slice(a+readable(start).length,b);};
 const instant=(label:string)=>text.match(new RegExp(readable(label)+'(\\d{2}/\\d{2}/\\d{4},\\d{2}:\\d{2}:\\d{2})(?![\\d/:,])'))?.[1];
 assert.equal(r.issuedPaymentStatus,'PENDING','Unexpected issued status');
 field('issuedPaymentStatus',between('Comprovante de participação','Identificador:'),'Aguardando confirmação de pagamento');
 // A restricted recognition alphabet resolves OCR's 0/O and 1/l ambiguity for a hexadecimal UUID.
 // No fuzzy comparison or replacement of one legal hexadecimal value with another is allowed.
 const ids=ocr.identifiers.match(/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}/g)??[];
 assert.deepEqual(ids,[r.id.toLowerCase()],'PNG identifier differs from persisted receipt');checked.push('id');
 field('issuedAt',instant('Emitido em:'),date(r.issuedAt));assert.ok(text.includes('horarios:america/sao_paulo'),'Missing image timezone');checked.push('timezone');
 const modality=readable(labels[p.modality]),contest=text.match(new RegExp('horarios:america/sao_paulo(.*?)'+modality+'[-:]?concurso(\\d+)(?!\\d)'));
 field('nickname',contest?.[1],p.nickname||'Bolão da turma');field('modality/contestNumber',contest?.[2],String(p.contestNumber));field('drawAt',instant('Sorteio:'),date(p.drawAt));
 field('participant',between('Participante','Jogos registrados'),r.participant.name.trim()+' '+r.participant.email.trim()+' '+r.participant.whatsApp);
 const gameText=between('Jogos registrados','Preço por jogo:'),matches=[...gameText.matchAll(/jogo(\d+):(\d+)/g)];assert.equal(matches.map(m=>m[0]).join(''),gameText,'Unrecognized content in PNG games');
 const games=matches.map(m=>({position:Number(m[1]),digits:m[2]}));
 assert.deepEqual(games,r.games.map((g,i)=>({position:i+1,digits:g.numbers.map(n=>String(n).padStart(2,'0')).join('')})),'PNG game count, order or numbers differ');checked.push('games');
 field('pricePerGameCents',between('Preço por jogo:','Total:'),money(p.pricePerGameCents));field('totalCents',between('Total:','Rateio:'),money(r.totalCents));
 field('sharingRule',between('Rateio:','Pagamento via Pix'),p.sharingRule==='EQUAL_PER_PERSON'?'Igual por pessoa confirmada':'Proporcional aos jogos pagos');
 field('pixKey',between('Chave:','Favorecido:'),p.pixKey);field('pixBeneficiary',between('Favorecido:','Prazo de pagamento:'),p.pixBeneficiary);
 field('paymentDeadline',instant('Prazo de pagamento:'),date(p.paymentDeadline));field('submissionDeadline',instant('Prazo de envio:'),date(p.submissionDeadline));
 if(p.instructions)field('instructions',text.match(/instru[^:]{0,20}depagamento(.*?)encaminheestaimagemaoorganizadorjuntoaocomprovantede/)?.[1],p.instructions);
 return checked;
}

export async function inspectReceiptPng(path:string,r:ReceiptImageData){
 const options={timeout:30000,maxBuffer:2*1024*1024,env:{...process.env,OMP_THREAD_LIMIT:'1'}};
 const args=[path,'stdout','-l','eng','--psm','6'];
 const {stdout:text}=await execute('tesseract',args,options);
 const {stdout:identifiers}=await execute('tesseract',[...args,'-c','tessedit_char_whitelist=0123456789abcdef-'],options);
 const checked=compareReceiptText({text,identifiers},r);
 const version=(await execute('tesseract',['--version'],options)).stdout.split('\n')[0];
 return {text,proof:{source:'persisted-private-receipt',receiptId:r.id,pngSha256:createHash('sha256').update(await readFile(path)).digest('hex'),engine:version,language:'eng',pageSegmentationMode:6,identifierAlphabet:'0123456789abcdef-',normalization:'case, accents, whitespace; middle-dot/hyphen/colon modality separator; tolerant instruction heading only',checked,gameCount:r.games.length}};
}
