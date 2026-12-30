import {test,expect} from '@playwright/test';
import {beginSetup,finishSetup,go} from './onboarding';
import AxeBuilder from '@axe-core/playwright';
test.use({viewport:{width:360,height:740},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
test('T33: módulos omitidos en bienvenida se pueden activar, ocultar y recuperar sin perder registros',async({page,context})=>{
 test.setTimeout(90000);
 await page.setViewportSize({width:360,height:740});await page.goto('/');await page.evaluate(async()=>{await navigator.serviceWorker.ready});await page.reload();await context.setOffline(true);
 await beginSetup(page,'Po');await page.getByRole('button',{name:'Emociones',exact:true}).click();await finishSetup(page,'prueba módulos kodama');
 const modules=async()=>{await go(page,'Ajustes');await page.getByRole('button',{name:'Módulos y perfil',exact:true}).click()};
 await go(page,'Ajustes');await page.getByRole('button',{name:'Inicio y accesos',exact:true}).click();await page.getByRole('button',{name:'Gestionar módulos',exact:true}).click();
 const cycle=page.getByRole('switch',{name:'Ciclo menstrual',exact:true});
 await expect(cycle).toHaveAttribute('aria-checked','false');await cycle.tap();await expect(cycle).toHaveAttribute('aria-checked','true');
 await page.getByRole('switch',{name:'Diario',exact:true}).click();await expect(page.getByRole('switch',{name:'Diario',exact:true})).toHaveAttribute('aria-checked','true');
 await expect(page.getByRole('switch',{name:'Diario',exact:true})).toBeEnabled();
 for(const name of ['Crisis','Descanso','Hábitos']){const toggle=page.getByRole('switch',{name,exact:true});await expect(toggle).toHaveAttribute('aria-checked','false');await toggle.tap();await expect(toggle).toHaveAttribute('aria-checked','true');await expect(toggle).toBeEnabled();}
 const audit=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();expect(audit.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
 await go(page,'Más');await expect(page.getByRole('button',{name:'Ciclo menstrual',exact:true})).toBeVisible();await expect(page.getByRole('button',{name:'Diario',exact:true})).toBeVisible();
 await go(page,'Anotar');await page.getByRole('dialog').getByRole('button',{name:'Diario',exact:true}).click();await page.getByLabel('Lo que quieras contar').fill('Registro local de prueba');await page.getByRole('button',{name:'Guardar',exact:true}).click();await expect(page.getByRole('dialog')).toHaveCount(0);
 await modules();await page.getByRole('switch',{name:'Diario',exact:true}).click();await expect(page.getByRole('switch',{name:'Diario',exact:true})).toHaveAttribute('aria-checked','false');await expect(page.getByRole('switch',{name:'Diario',exact:true})).toBeEnabled();
 await go(page,'Más');await expect(page.getByRole('button',{name:'Diario',exact:true})).toHaveCount(0);
 await modules();await page.getByRole('switch',{name:'Diario',exact:true}).click();await expect(page.getByRole('switch',{name:'Diario',exact:true})).toHaveAttribute('aria-checked','true');await expect(page.getByRole('switch',{name:'Diario',exact:true})).toBeEnabled();
 await page.getByLabel('Nombre o alias').fill('Po actualizado');await page.getByRole('switch',{name:'Ciclo menstrual',exact:true}).click();await expect(cycle).toHaveAttribute('aria-checked','false');await expect(page.getByLabel('Nombre o alias')).toHaveValue('Po actualizado');await cycle.click();await expect(cycle).toHaveAttribute('aria-checked','true');await page.getByRole('button',{name:'Guardar ajustes',exact:true}).click();await expect(page.getByText('Ajustes guardados.',{exact:true})).toBeVisible();
 await page.reload();await page.getByLabel('Frase de acceso',{exact:true}).fill('prueba módulos kodama');await page.getByRole('button',{name:'Abrir',exact:true}).click();await expect(page.getByRole('heading',{name:'Hola, Po actualizado'})).toBeVisible();await go(page,'Diario');await expect(page.getByText('Registro local de prueba',{exact:false}).first()).toBeVisible();
});
