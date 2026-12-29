import {defineConfig} from '@playwright/test';
import {productionTarget} from './config/target.ts';
export default defineConfig({testDir:'./production',testMatch:'**/*.spec.ts',workers:1,retries:1,failOnFlakyTests:true,forbidOnly:true,timeout:15000,use:{baseURL:productionTarget(),ignoreHTTPSErrors:false,trace:'off'},reporter:[['list'],['html',{open:'never'}],['json',{outputFile:'test-results/production-results.json'}]],projects:[{name:'production-readonly',use:{browserName:'chromium'}}]});
