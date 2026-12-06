import {defineConfig,devices} from '@playwright/test';
const baseURL=process.env.BASE_URL||'http://127.0.0.1:3100';
export default defineConfig({
 testDir:'./tests',testMatch:'**/*.spec.ts',fullyParallel:false,workers:1,
 timeout:45000,expect:{timeout:10000},retries:process.env.CI?1:0,
 reporter:[['list'],['html',{open:'never'}]],
 use:{baseURL,ignoreHTTPSErrors:process.env.VISUAL_HTTPS==='true',trace:'retain-on-failure',screenshot:'only-on-failure'},
 projects:[{name:'chromium',use:{...devices['Desktop Chrome']}}],
 webServer:process.env.BASE_URL?undefined:{
  command:'npm run dev -- --port 3100',url:baseURL,reuseExistingServer:!process.env.CI,timeout:120000,
  env:{DEMO_MODE:'true',NEXT_TELEMETRY_DISABLED:'1',DATA_DIR:'.local/e2e-data',APP_ORIGIN:baseURL},
 },
});
