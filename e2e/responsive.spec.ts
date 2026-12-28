import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
test('beta responsive: móvil, tablet, escritorio y navegación sin desbordamientos offline',async({page,context})=>{
 test.setTimeout(120000);page.setDefaultTimeout(10000);await page.setViewportSize({width:320,height:740});
 await page.goto('/');await page.evaluate(async()=>{await navigator.serviceWorker.ready;});await page.reload();await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
 await context.setOffline(true);await page.reload();
 const hosted=await page.locator('.app').getAttribute('data-public-beta')==='true';if(hosted)await expect(page.getByText('Beta pública · En pruebas',{exact:true})).toBeVisible();
 const phrase='frase ejemplo responsive no real';await page.getByLabel('Frase de acceso',{exact:true}).first().fill(phrase);await page.getByLabel('Repetir frase de acceso').fill(phrase);await page.getByRole('button',{name:'Crear espacio'}).click();
 for(const n of ['Emociones','Crisis','Diario','Ciclo menstrual','Descanso','Hábitos'])await page.getByRole('button',{name:n,exact:true}).click();
 await page.getByRole('button',{name:'Continuar',exact:true}).click();await expect(page.getByRole('heading',{name:'Tu espacio',exact:true})).toBeVisible();
 async function nav(name:string){const menu=page.getByRole('button',{name:'Menú',exact:true});if(await menu.isVisible()&&await menu.getAttribute('aria-expanded')==='false')await menu.click();await page.getByRole('navigation',{name:'Navegación principal'}).getByRole('button',{name,exact:true}).click();}
 async function fits(){expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);}
 async function audit(){const r=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();expect(r.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);await fits();}
 for(const width of [320,375,768,1024,1440]){
  await page.setViewportSize({width,height:width<701?740:900});await nav('Inicio');await expect(page.getByRole('heading',{name:'Tu espacio',exact:true})).toBeVisible();await audit();
  await nav('Calendario');await expect(page.getByRole('heading',{name:'Calendario',exact:true})).toBeVisible();await fits();
  await nav('Ajustes');await expect(page.getByRole('heading',{name:'Ajustes',exact:true})).toBeVisible();const feedback=page.getByRole('link',{name:'Enviar comentarios por correo'});await expect(feedback).toBeVisible();const mailto=await feedback.getAttribute('href');const message=new URL(mailto!);expect(message.pathname).toBe('borjaggdscode@gmail.com');expect(message.searchParams.get('body')).toContain('¿Qué falla');expect(message.searchParams.get('body')).toContain('¿Qué echas en falta');await fits();
  await page.getByRole('button',{name:'Abrir ayuda'}).click();const dialog=page.getByRole('dialog',{name:'¿Qué necesitas ahora?'});await expect(dialog).toBeVisible();const box=await dialog.boundingBox();expect(box!.x).toBeGreaterThanOrEqual(0);expect(box!.x+box!.width).toBeLessThanOrEqual(width+1);await fits();await page.keyboard.press('Escape');
  await nav('Calma');await expect(page.getByRole('heading',{name:'Espacio de calma',exact:true})).toBeVisible();await fits();
  console.log('Responsive offline '+width+' px');
 }
 await nav('Ajustes');await page.getByRole('combobox',{name:'Tamaño de texto',exact:true}).selectOption('xlarge');await page.getByLabel('Contraste alto',{exact:true}).check();await page.getByRole('button',{name:'Guardar ajustes',exact:true}).click();await expect(page.locator('.app')).toHaveAttribute('data-size','xlarge');await page.setViewportSize({width:768,height:900});await audit();
});
