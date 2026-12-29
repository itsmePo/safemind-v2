import {test,expect} from '@playwright/test';
import {beginSetup,themeStep,go} from './onboarding';
test('T26 móvil: PIN de cuatro cifras, módulos visibles, calendario compacto, calma y ayuda sin superposición',async({page,context},info)=>{
 test.setTimeout(120000);
 await page.setViewportSize({width:393,height:740});
 await page.goto('/');await page.evaluate(async()=>{await navigator.serviceWorker.ready});await page.reload();await context.setOffline(true);
 await beginSetup(page,'Po','Momo Panda');
 for(const name of ['Emociones','Crisis','Diario','Ciclo menstrual','Descanso','Hábitos'])await page.getByRole('button',{name,exact:true}).click();
 await themeStep(page);
 await page.getByRole('button',{name:'Nocturno',exact:true}).click();
 await page.getByRole('combobox',{name:'Paleta',exact:true}).selectOption('2');
 await page.getByRole('button',{name:'Continuar',exact:true}).click();
 await page.getByRole('button',{name:'Código PIN',exact:false}).click();
 await expect(page.getByRole('group',{name:/Teclado de/})).toHaveCount(0);
 await expect(page.getByLabel('PIN de acceso',{exact:true})).toHaveAttribute('inputmode','numeric');
 await page.getByLabel('PIN de acceso',{exact:true}).fill('2468');
 await page.getByLabel('Repetir PIN',{exact:true}).fill('2469');
 await expect(page.getByRole('button',{name:'Continuar',exact:true})).toBeDisabled();
 await page.getByLabel('Repetir PIN',{exact:true}).fill('2468');
 await page.screenshot({path:info.outputPath('T26-PIN.png')});
 await page.getByRole('button',{name:'Continuar',exact:true}).click();
 await page.getByRole('button',{name:'Entrar en mi espacio'}).click();
 const geometry=async()=>{
  const shell=await page.evaluate(()=>{const h=document.querySelector('header')!.getBoundingClientRect(),m=document.querySelector('main')!.getBoundingClientRect(),n=document.querySelector('.main-nav')!.getBoundingClientRect(),a=document.querySelector('.help')!.getBoundingClientRect();return {headerBottom:h.bottom,mainTop:m.top,mainBottom:m.bottom,navTop:n.top,helpBottom:a.bottom,navBottom:n.bottom,height:innerHeight,fit:document.querySelector('main')!.scrollWidth<=document.querySelector('main')!.clientWidth+1}});
  expect(shell.headerBottom).toBeLessThanOrEqual(shell.mainTop+1);expect(shell.mainBottom).toBeLessThanOrEqual(shell.navTop+1);expect(shell.helpBottom).toBeLessThanOrEqual(shell.mainTop+1);expect(shell.navBottom).toBeLessThanOrEqual(shell.height+1);expect(shell.fit).toBe(true);
 };
 await expect(page.getByRole('heading',{name:'Hola, Po'})).toBeVisible();
 await expect(page.locator('.home-tool')).toHaveCount(6);
 await expect(page.locator('.hero-companion')).toBeVisible();await expect(page.locator('header .help .avatar')).toHaveCount(0);
 const greeting=await page.locator('.home-companion-message').innerText();await page.getByRole('button',{name:'Saludar a Momo'}).click();await expect(page.locator('.home-companion-message')).not.toHaveText(greeting);await expect(page.getByRole('dialog')).toHaveCount(0);
 await expect(page.locator('.hero-companion .avatar')).toHaveAttribute('data-expression','affection');await page.getByRole('button',{name:'Abrir ayuda — Momo'}).click();await expect(page.getByRole('dialog',{name:'¿Qué necesitas ahora?'})).toBeVisible();await page.getByRole('button',{name:'Cerrar ayuda'}).click();
 for(const width of [320,360,393,430]){
  await page.setViewportSize({width,height:width===320?640:740});
  for(const name of ['Inicio','Calendario','Calma']){
   await go(page,name);await geometry();
   if(name==='Calendario'){await expect(page.locator('.calendar-surface')).toBeVisible();expect(await page.locator('.calendar-day').count()).toBeGreaterThanOrEqual(28);}
   if(name==='Calma'){await expect(page.locator('.calm-tool')).toHaveCount(3);await expect(page.locator('.calm-tool').first()).toBeVisible();}
   if(width===393)await page.screenshot({path:info.outputPath('T26-'+name+'.png')});
  }
 }
 await go(page,'Calma');await page.locator('.calm-tool').first().click();await expect(page.getByRole('heading',{name:'Respiración suave'})).toBeVisible();await page.getByRole('button',{name:/Volver a ejercicios/}).click();await expect(page.locator('.calm-tool')).toHaveCount(3);
 await page.getByRole('button',{name:'Bloquear'}).click();await page.reload();await page.getByLabel('PIN de acceso',{exact:true}).fill('2468');await page.getByRole('button',{name:'Abrir',exact:true}).click();await expect(page.getByRole('heading',{name:'Hola, Po'})).toBeVisible();
});
