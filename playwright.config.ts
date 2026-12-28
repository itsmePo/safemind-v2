import {defineConfig} from '@playwright/test';
export default defineConfig({
 testDir:'./e2e',timeout:45000,
 use:{baseURL:'http://127.0.0.1:4173',browserName:process.env.KODAMA_WEBKIT==='1'?'webkit':'chromium',launchOptions:process.env.KODAMA_WEBKIT!=='1'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}},
 webServer:{command:'npm run preview -- --port 4173 --strictPort',url:'http://127.0.0.1:4173',reuseExistingServer:false}
});
