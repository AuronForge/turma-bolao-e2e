import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,copyFile,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {recognizeReceiptIdentifiers} from '../tests/support/receipt-ocr.ts';
const cases=JSON.parse(await readFile(new URL('./fixtures/identifier-regressions.json',import.meta.url),'utf8')) as {file:string;sha256:string;receiptId:string}[];
for(const fixture of cases)test('reads exact persisted identifier from regression PNG '+fixture.file,async()=>{
 const directory=await mkdtemp(join(tmpdir(),'tb-identifier-'));
 try{
  const source=new URL('./fixtures/'+fixture.file,import.meta.url),path=join(directory,'receipt.png');
  const bytes=await readFile(source);assert.equal(createHash('sha256').update(bytes).digest('hex'),fixture.sha256);
  await copyFile(source,path);
  const {identifiers}=await recognizeReceiptIdentifiers(path);
  const id=identifiers.toLowerCase().replace(/\s/g,'');
  assert.match(id,/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/);
  assert.equal(id,fixture.receiptId);
 }finally{await rm(directory,{recursive:true,force:true});}
});
