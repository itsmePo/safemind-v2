import {test,expect,devices} from '@playwright/test';
import {defaultSetup,go} from './onboarding';

test('iPhone: instalación guiada, modo independiente, rotación y registros offline',async({browser})=>{
 test.setTimeout(90000);
 const {defaultBrowserType:_,...iphone}=devices['iPhone 13'];
 const context=await browser.newContext({...iphone,baseURL:'http://127.0.0.1:4173'});
 // Simulate the iOS standalone property. The OS installation itself needs a physical device.
 await context.addInitScript(()=>Object.defineProperty(navigator,'standalone',{get:()=>sessionStorage.getItem('test-installed')==='yes',configurable:true}));
 try{
  const page=await context.newPage();await page.goto('/');
  await page.evaluate(async()=>{await navigator.serviceWorker.ready;});await page.reload();
  await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
  await expect(page.locator('meta[name=apple-mobile-web-app-capable]')).toHaveAttribute('content','yes');
  await expect(page.locator('link[rel=apple-touch-icon]')).toHaveAttribute('href','./icon-maskable.png');
  const manifest=await page.evaluate(async()=>await (await fetch('./manifest.webmanifest')).json());
  expect(manifest.display).toBe('standalone');expect(manifest.id).toBe('./');expect(manifest.start_url).toBe('./');
  await defaultSetup(page,'frase pruebas iphone');await go(page,'Ajustes');await page.getByRole('button',{name:'Instalación y actualizaciones',exact:true}).click();
  const guide=page.getByRole('button',{name:'Instalar en iPhone o iPad'});
  await expect(guide).toBeVisible();await guide.click();
  await expect(page.getByText('Añadir a pantalla de inicio',{exact:true})).toBeVisible();
  await expect(page.getByText('Confirma la instalación',{exact:true})).toBeVisible();
  await expect(page.getByText(/espacio local distinto/)).toBeVisible();
  await page.getByRole('button',{name:'Ocultar instrucciones'}).click();await expect(page.locator('#apple-install-steps')).toHaveCount(0);
  await go(page,'Diario');await page.getByRole('button',{name:'Nuevo registro'}).click();
  await page.getByText('Detalles opcionales',{exact:true}).click();await page.getByLabel('Título',{exact:true}).fill('Registro local iOS');await page.getByRole('button',{name:'Guardar',exact:true}).click();
  await expect(page.getByText('Registro local iOS',{exact:true})).toBeVisible();
  await page.evaluate(()=>sessionStorage.setItem('test-installed','yes'));
  await context.setOffline(true);await page.reload();
  await page.getByLabel('Frase de acceso',{exact:true}).fill('frase pruebas iphone');await page.getByRole('button',{name:'Abrir',exact:true}).click();
  await go(page,'Historial');await expect(page.getByText('Registro local iOS',{exact:true})).toBeVisible();
  await go(page,'Ajustes');await page.getByRole('button',{name:'Instalación y actualizaciones',exact:true}).click();await expect(page.getByText('Abierta como aplicación instalada.')).toBeVisible();await expect(guide).toHaveCount(0);
  await expect(page.getByText('Recursos preparados para usar sin conexión.',{exact:true})).toBeVisible();
  await page.setViewportSize({width:844,height:390});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(844);
  await page.setViewportSize({width:390,height:844});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
 }finally{await context.close();}
});

test('Chrome iOS y iPadOS con identificación de escritorio muestran la guía correcta',async({browser})=>{
 test.setTimeout(90000);
 for(const chrome of [true,false]){
  const {defaultBrowserType:_,...device}=devices[chrome?'iPhone 13':'iPad Pro 11'];
  const context=await browser.newContext({...device,baseURL:'http://127.0.0.1:4173',userAgent:chrome?device.userAgent.replace('Version/26.0','CriOS/140.0').replace('Safari/','CriOS/140.0 Safari/'): 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15'});
  try{
   if(!chrome)await context.addInitScript(()=>{Object.defineProperty(navigator,'platform',{value:'MacIntel'});Object.defineProperty(navigator,'maxTouchPoints',{value:5});});
   const page=await context.newPage();await page.goto('/');await defaultSetup(page,'frase pruebas navegadores');
   await go(page,'Ajustes');await page.getByRole('button',{name:'Instalación y actualizaciones',exact:true}).click();await page.getByRole('button',{name:'Instalar en iPhone o iPad'}).click();
   await expect(page.getByText(chrome?/En Chrome, abre el menú Compartir/:/En Safari, abre el menú Compartir/)).toBeVisible();
  }finally{await context.close();}
 }
});
