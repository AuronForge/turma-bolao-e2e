import {defineConfig} from '@playwright/test';
export default defineConfig({testDir:'./tests',workers:1,retries:1,timeout:30000,use:{baseURL:process.env.BASE_URL??'https://localhost:8443',ignoreHTTPSErrors:true,trace:'retain-on-failure',screenshot:'only-on-failure'},reporter:[['list'],['html',{open:'never'}]],projects:[{name:'chromium',use:{browserName:'chromium'}}]});
