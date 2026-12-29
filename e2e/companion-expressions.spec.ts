import {test,expect} from '@playwright/test';
import {defaultSetup,go} from './onboarding';
test('las láminas de expresión de los nueve companions están disponibles offline',async({page,context})=>{
 await page.goto('./');await page.evaluate(async()=>{await navigator.serviceWorker.ready});await page.reload();await context.setOffline(true);
 await defaultSetup(page,'companion expresión prueba');
 await go(page,'Ajustes');
 await page.locator('input[name=companion][value=momo]').check();
 await page.getByLabel('Mensajes del companion').selectOption('contextual');
 await page.getByRole('button',{name:'Guardar ajustes'}).click();
 await expect(page.locator('.help .expression-sprite')).toBeVisible();
 await page.getByRole('button',{name:'Abrir ayuda — Momo'}).click();
 await page.getByRole('button',{name:'Dar cariño a Momo (opcional)'}).click();
 await expect(page.locator('.companion-moment .avatar')).toHaveAttribute('data-expression','affection');
 const sizes=await page.evaluate(async()=>Promise.all(['glade','grove','forest'].map(async name=>{const r=await fetch('./expressions/'+name+'.webp');const bmp=await createImageBitmap(await r.blob());return {width:bmp.width,height:bmp.height};})));
 expect(sizes.every(s=>s.width===1400&&s.height===600)).toBe(true);
});
