import assert from 'node:assert/strict';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const execute=promisify(execFile);
const options={timeout:30000,maxBuffer:2*1024*1024,env:{...process.env,OMP_THREAD_LIMIT:'1'}};
const identifierAlphabets=['0123456789abcdefABCDEF-','0123456789ABCDEF-'] as const;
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
 const id=ocr.identifiers.toLowerCase().replace(/\s/g,'');
 assert.match(id,/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/,'PNG identifier must be one exact UUID');
 assert.equal(id,r.id.toLowerCase(),'PNG identifier differs from persisted receipt');checked.push('id');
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

export function identifierRegion(tsv:string){
 const lines=tsv.trimEnd().split('\n'),keys=lines.shift()!.split('\t');
 const rows=lines.map(line=>Object.fromEntries(line.split('\t').map((v,i)=>[keys[i],v])));
 const words=rows.filter(r=>r.level==='5'&&r.text),labels=words.filter(r=>r.text.toLowerCase().replace(/:$/,'')==='identificador');
 assert.equal(labels.length,1,'Expected one visible identifier label');
 const label=labels[0],values=words.filter(r=>r.block_num===label.block_num&&r.par_num===label.par_num&&r.line_num===label.line_num&&Number(r.left)>=Number(label.left)+Number(label.width));
 assert.ok(values.length,'Missing visible identifier region');
 const shapes=words.filter(r=>/^[a-z0-9]{8}-[a-z0-9]{4}-[a-z0-9]{4}-[a-z0-9]{4}-[a-z0-9]{12}$/i.test(r.text));
 assert.ok(shapes.length<=1&&shapes.every(r=>values.includes(r)),'Unexpected UUID-shaped words outside the identifier field');
 const page=rows.find(r=>r.level==='1')!;
 const left=Math.max(0,Math.min(...values.map(r=>Number(r.left)))-12),top=Math.max(0,Math.min(...values.map(r=>Number(r.top)))-12);
 const right=Math.min(Number(page.width),Math.max(...values.map(r=>Number(r.left)+Number(r.width)))+12),bottom=Math.min(Number(page.height),Math.max(...values.map(r=>Number(r.top)+Number(r.height)))+12);
 const region={left,top,width:right-left,height:bottom-top};assert.ok(Object.values(region).every(Number.isSafeInteger)&&region.width>0&&region.height>0,'Invalid identifier region');return region;
}
export function identifierGlyphs(pixels:Uint8Array,width:number,height:number){
 assert.ok(Number.isSafeInteger(width)&&Number.isSafeInteger(height)&&width>0&&height>0&&width*height<=2_000_000,'Invalid identifier raster dimensions');
 assert.equal(pixels.length,width*height*3,'Unexpected identifier raster size');
 // Segment actual connected ink, not occupied columns: neighbouring letters can
 // overlap horizontally without touching. No identifier or UUID positions are used.
 const ink=new Uint8Array(width*height),seen=new Uint8Array(ink.length),glyphs:{left:number;top:number;width:number;height:number}[]=[];
 for(let at=0;at<ink.length;at++)ink[at]=Math.min(pixels[at*3],pixels[at*3+1],pixels[at*3+2])<128?1:0;
 for(let start=0;start<ink.length;start++){
  if(!ink[start]||seen[start])continue;
  const queue=[start];seen[start]=1;let left=width,right=0,top=height,bottom=0;
  while(queue.length){
   const at=queue.pop()!,x=at%width,y=Math.floor(at/width);left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);
   for(let yy=Math.max(0,y-1);yy<=Math.min(height-1,y+1);yy++)for(let xx=Math.max(0,x-1);xx<=Math.min(width-1,x+1);xx++){
    const next=yy*width+xx;if(ink[next]&&!seen[next]){seen[next]=1;queue.push(next);}
   }
  }
  glyphs.push({left,top,width:right-left+1,height:bottom-top+1});
 }
 assert.ok(glyphs.length>0&&glyphs.length<=128,'Invalid visible identifier glyphs');
 return glyphs.sort((a,b)=>a.left-b.left||a.top-b.top);
}
export function readIdentifierPages(output:string,glyphCount:number){
 assert.ok(Number.isSafeInteger(glyphCount)&&glyphCount>0&&glyphCount<=128,'Invalid recognition page count');
 const pages=output.split('\f');if(pages.at(-1)?.trim()==='')pages.pop();
 assert.equal(pages.length,glyphCount,'Missing or duplicated identifier recognition pages');
 // A connected component can contain touching letters (for example ff). Keep
 // all recognized characters; never collapse repetitions or repair hexadecimal values.
 return pages.map(page=>{const glyph=page.replace(/\s/g,'');assert.match(glyph,/^[0-9a-fA-F-]+$/,'Every visible component must be recognized without unknown characters');return glyph;}).join('');
}
export function resolveIdentifierReadings(readings:readonly string[],glyphCount:number){
 const identifiers=new Set<string>();
 for(const reading of readings){
  try{const id=readIdentifierPages(reading,glyphCount).toLowerCase();if(/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(id))identifiers.add(id);}catch{/* An incomplete/invalid reading never contributes a candidate. */}
 }
 assert.equal(identifiers.size,1,'Identifier recognition must produce one unambiguous exact UUID');
 return [...identifiers][0];
}
export async function recognizeReceiptIdentifiers(path:string){
 // Fixed recognition, independent of the expected value. A single-character page
 // prevents the line model from deleting visible zeros in hexadecimal sequences.
 const {stdout:tsv}=await execute('tesseract',[path,'stdout','-l','eng','--psm','6','tsv'],options),region=identifierRegion(tsv);
 const cropPath=path+'.identifier.png';
 await execute('convert',[path,'-crop',`${region.width}x${region.height}+${region.left}+${region.top}`,'+repage','-bordercolor','white','-border','20',cropPath],options);
 const width=region.width+40,height=region.height+40;
 const {stdout:pixels}=await execute('convert',[cropPath,'-alpha','off','-depth','8','rgb:-'],{...options,encoding:'buffer'});
 const glyphs=identifierGlyphs(pixels,width,height),recognitionPath=cropPath+'.glyphs.tif',identifierPath=cropPath+'.glyphs.png',args=[cropPath];
 for(const g of glyphs)args.push('(','-clone','0','-gravity','NorthWest','-crop',`${g.width}x${g.height}+${g.left}+${g.top}`,'+repage','-bordercolor','white','-border','10',')');
 args.push('-delete','0',recognitionPath);await execute('convert',args,options);
 // Preserve a PNG contact sheet and the exact multi-page recognition input as evidence.
 await execute('convert',[recognitionPath,'-background','white','-gravity','Center','-append',identifierPath],options);
 // Always read both supported printed cases. Neither configuration nor selection
 // receives the persisted UUID. Conflicting valid UUIDs fail instead of choosing a match.
 const readings=await Promise.all(identifierAlphabets.map(async alphabet=>(await execute('tesseract',[recognitionPath,'stdout','-l','eng','--psm','10','-c','tessedit_char_whitelist='+alphabet,'-c','load_system_dawg=0','-c','load_freq_dawg=0'],options)).stdout));
 return {identifiers:resolveIdentifierReadings(readings,glyphs.length),identifierPath,recognitionPath,region,glyphCount:glyphs.length};
}
export async function inspectReceiptPng(path:string,r:ReceiptImageData){
 const args=[path,'stdout','-l','eng','--psm','6'];
 const {stdout:text}=await execute('tesseract',args,options);
 const {identifiers,identifierPath,recognitionPath,region,glyphCount}=await recognizeReceiptIdentifiers(path);
 const checked=compareReceiptText({text,identifiers},r);
 const version=(await execute('tesseract',['--version'],options)).stdout.split('\n')[0];
 return {text,proof:{source:'persisted-private-receipt',receiptId:r.id,pngSha256:createHash('sha256').update(await readFile(path)).digest('hex'),identifierPngSha256:createHash('sha256').update(await readFile(identifierPath)).digest('hex'),identifierRecognitionSha256:createHash('sha256').update(await readFile(recognitionPath)).digest('hex'),identifierRegion:region,identifierPreprocessing:'visible label region; 8-connected ink components at threshold 128; native component crops with 10px white border; one TIFF page per component; word dictionaries disabled',identifierComponentCount:glyphCount,identifierPageSegmentationMode:10,identifierAlphabets,identifierRecognitionPolicy:'two fixed case alphabets; valid UUID readings must agree; no expected value supplied',engine:version,language:'eng',pageSegmentationMode:6,identifierAlphabet:'0123456789abcdefABCDEF-',normalization:'case, accents, whitespace; middle-dot/hyphen/colon modality separator; tolerant instruction heading only',checked,gameCount:r.games.length}};
}

