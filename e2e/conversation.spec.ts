import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
test('T27 bienvenida personal: companion primero, ayuda real, nombre y decisiones opcionales',async({page,context},info)=>{
 test.setTimeout(90000);await page.setViewportSize({width:393,height:740});await page.goto('/');await page.evaluate(async()=>{await navigator.serviceWorker.ready});await page.reload();await context.setOffline(true);await page.reload();
 const fit=async()=>{expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);};
 const audit=async()=>{const r=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();expect(r.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);};
 const shot=async(name:string)=>{await fit();await page.screenshot({path:info.outputPath(name+'.png'),fullPage:true});};
 await shot('01-Bienvenida');await audit();await page.getByRole('button',{name:'Personalizar mi espacio'}).click();
 await expect(page.getByRole('heading',{name:'¿Quién te acompaña?'})).toBeVisible();await page.getByRole('button',{name:'Momo Panda'}).click();await shot('02-Companions');await audit();
 await page.getByRole('button',{name:'Continuar',exact:true}).click();await page.getByRole('button',{name:'Izquierda'}).click();await expect(page.locator('.app')).toHaveAttribute('data-position','left');await shot('03-Ayuda');
 await page.getByRole('button',{name:'Probar la ayuda'}).click();await expect(page.getByRole('dialog')).toBeVisible();await page.getByRole('button',{name:'Cerrar ayuda'}).click();
 await page.getByRole('button',{name:'Continuar',exact:true}).click();await page.getByLabel('Nombre o alias (opcional)').fill('Po');await shot('04-Nombre');
 await page.getByRole('button',{name:'Continuar',exact:true}).click();await expect(page.getByRole('heading',{name:'¿Qué te vendría bien, Po?'})).toBeVisible();await page.getByRole('button',{name:'Emociones',exact:true}).click();await shot('05-Herramientas');
 await page.getByRole('button',{name:'Continuar',exact:true}).click();await shot('06-Colores');
 await page.getByRole('button',{name:'Omitir',exact:true}).click();await page.getByRole('button',{name:'Omitir',exact:true}).click();await shot('07-Listo');
 await page.getByRole('button',{name:'Entrar en mi espacio'}).click();await expect(page.getByRole('heading',{name:'Hola, Po'})).toBeVisible();await expect(page.locator('.app')).toHaveAttribute('data-position','left');await shot('08-Inicio');await page.reload();await expect(page.getByRole('heading',{name:'Hola, Po'})).toBeVisible();
});
