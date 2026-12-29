import {defineConfig} from '@playwright/test';
import {shared} from './config/shared.ts';
import {testTarget} from './config/target.ts';
if(!process.env.TB_GATE_OUTPUT)throw Error('The controlled probe requires its temporary output directory.');
export default defineConfig({...shared(testTarget()),globalSetup:undefined,testDir:'./policy-probes',outputDir:process.env.TB_GATE_OUTPUT+'/output',reporter:[['json',{outputFile:process.env.TB_GATE_OUTPUT+'/results.json'}]],projects:[{name:'gate-probe'}]});
