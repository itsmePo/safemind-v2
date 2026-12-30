import {test,expect,devices} from '@playwright/test';
import {beginSetup,finishSetup,go} from './onboarding';

test('Atrás móvil: subpantallas, ventanas, borradores y salida solo desde Inicio',async({browser},info)=>{
 test.setTimeout(120000);
 const {defaultBrowserType:_,...mobile}=devices['Pixel 7'];
 const context=await browser.newContext({...mobile,baseURL:'http://127.0.0.1:4173'});
 try{
  const page=await context.newPage();await page.goto('/');await page.evaluate(async()=>{await navigator.serviceWorker.ready});await page.reload();
  const app=page.locator('.app'),modal=page.getByRole('dialog');
  const route=async(expected:string)=>{await expect(app).toHaveAttribute('data-page',expected)};
  const back=async()=>{await page.evaluate(()=>history.back());};
  const confirmBack=async(accept:boolean)=>{const handling=page.waitForEvent('dialog').then(async prompt=>{const message=prompt.message();await (accept?prompt.accept():prompt.dismiss());return message;});const [,message]=await Promise.all([back(),handling]);return message;};
  // Welcome steps also consume Back before the application can leave.
  await page.getByRole('button',{name:'Personalizar mi espacio'}).click();
  await expect(page.getByRole('heading',{name:'¿Quién te acompaña?'})).toBeVisible();
  await back();await expect(page.getByRole('button',{name:'Personalizar mi espacio'})).toBeVisible();
  await beginSetup(page,'Po');for(const n of ['Emociones','Diario','Ciclo menstrual','Crisis'])await page.getByRole('button',{name:n,exact:true}).click();
  const phrase='frase prueba navegación atrás';await finishSetup(page,phrase);
  await context.setOffline(true);
  await go(page,'Más');await route('more');
  const gap=await page.locator('.more-screen').evaluate(el=>{const a=el.querySelector('.more-list')!.getBoundingClientRect(),b=el.querySelector('.section-title')!.getBoundingClientRect();return b.top-a.bottom;});expect(gap).toBeGreaterThanOrEqual(20);
  await page.screenshot({path:info.outputPath('mas-separacion.png'),fullPage:true});
  await page.getByRole('button',{name:'Ajustes',exact:true}).click();await route('settings');
  await page.getByRole('button',{name:'Módulos y perfil',exact:true}).click();await page.getByLabel('Nombre o alias').fill('Borrador');
  expect(await confirmBack(false)).toContain('sin guardar');await expect(page.getByLabel('Nombre o alias')).toHaveValue('Borrador');
  expect(await confirmBack(true)).toContain('sin guardar');await expect(page.getByRole('heading',{name:'Ajustes',exact:true})).toBeVisible();
  await back();await route('more');await back();await route('home');
  await go(page,'Calendario');await page.locator('.calendar-surface [aria-current=date]').click();await expect(modal).toBeVisible();
  await modal.getByRole('button',{name:'Anotar algo',exact:true}).click();await expect(modal.getByRole('button',{name:'Diario',exact:true})).toBeVisible();
  await back();await expect(modal.getByRole('button',{name:'Anotar algo',exact:true})).toBeVisible();
  await back();await expect(modal).toHaveCount(0);await route('calendar');
  await page.getByRole('navigation').getByRole('button',{name:'Anotar',exact:true}).click();await modal.getByRole('button',{name:'Diario',exact:true}).click();
  await modal.getByLabel('Lo que quieras contar').fill('Texto sin guardar');
  expect(await confirmBack(false)).toContain('sin guardar');await expect(modal.getByLabel('Lo que quieras contar')).toHaveValue('Texto sin guardar');
  await modal.getByRole('button',{name:'Guardar',exact:true}).click();await expect(modal).toHaveCount(0);
  await back();await route('home');
  await go(page,'Calma');await page.getByRole('button',{name:/Respiración suave/}).click();await expect(page.getByRole('heading',{name:'Respiración suave'})).toBeVisible();
  await back();await expect(page.getByRole('button',{name:/Respiración suave/})).toBeVisible();await route('calm');
  await back();await route('home');
  await page.getByRole('button',{name:/Abrir ayuda/}).click();await expect(modal).toBeVisible();await back();await expect(modal).toHaveCount(0);
  expect(await confirmBack(false)).toContain('¿Quieres salir de Kodama?');await route('home');
  // A cancelled root exit re-arms Back. The saved diary survives offline reload.
  await go(page,'Más');await back();await route('home');await page.reload();await page.getByLabel('Frase de acceso',{exact:true}).fill(phrase);await page.getByRole('button',{name:'Abrir',exact:true}).click();await go(page,'Diario');await expect(page.getByText('Texto sin guardar')).toBeVisible();
  await expect(page.locator('.app')).toHaveAttribute('data-page','journal');await back();await route('more');await back();await route('home');
 }finally{await context.close();}
});
