import {test,expect} from '@playwright/test';
import {beginSetup,modulesStep,go} from './onboarding';
import AxeBuilder from '@axe-core/playwright';
test('rediseño mobile-first y emociones personalizadas offline',async({page,context},info)=>{
 test.setTimeout(120000);
 await page.setViewportSize({width:393,height:852});await page.goto('/');await page.evaluate(async()=>{await navigator.serviceWorker.ready});await page.reload();
 await context.setOffline(true);await page.reload();await beginSetup(page);await modulesStep(page);
 for(const name of ['Emociones','Diario','Crisis'])await page.getByRole('button',{name,exact:true}).click();
 await page.getByLabel('Nombre o alias (opcional)').fill('Po');await page.getByRole('button',{name:'Continuar',exact:true}).click();await page.getByRole('button',{name:'Momo Panda',exact:false}).click();await page.getByRole('button',{name:'Continuar',exact:true}).click();await page.getByRole('button',{name:'Continuar',exact:true}).click();await page.getByRole('button',{name:'Entrar en mi espacio'}).click();
 await expect(page.getByRole('heading',{name:'Hola, Po'})).toBeVisible();
 await page.screenshot({path:info.outputPath('kodama-inicio-movil.png'),fullPage:true});
 await page.getByRole('button',{name:'Mal',exact:true}).click();await page.screenshot({path:info.outputPath('kodama-emociones-movil.png'),fullPage:true});await page.getByRole('button',{name:'Crear emoción'}).click();await page.getByLabel('Mi emoción').fill('Abrumado');await page.getByRole('button',{name:'Crear y registrar'}).click();await expect(page.getByText('Ánimo registrado')).toBeVisible();
 await page.reload();await expect(page.getByRole('heading',{name:'Hola, Po'})).toBeVisible();await page.getByRole('button',{name:'Mal',exact:true}).click();await expect(page.getByRole('button',{name:'Abrumado',exact:true})).toBeVisible();await page.getByRole('button',{name:'Abrumado',exact:true}).click();await page.getByRole('button',{name:'Deshacer'}).click();await expect(page.getByText('Registro deshecho')).toBeVisible();
 await expect(page.locator('.global-feedback span')).toHaveCount(0);await page.screenshot({path:info.outputPath('kodama-inicio-registro.png'),fullPage:true});
 for(const width of [320,393,768,1440]){await page.setViewportSize({width,height:width<600?852:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);}
 await page.screenshot({path:info.outputPath('kodama-inicio-escritorio.png'),fullPage:true});
 await go(page,'Ajustes');await page.getByRole('combobox',{name:'Tema',exact:true}).selectOption('night');await page.getByRole('button',{name:'Guardar ajustes',exact:true}).click();await expect(page.locator('.app')).toHaveAttribute('data-theme','night');await go(page,'Inicio');await page.setViewportSize({width:393,height:852});await expect(page.locator('.global-feedback span')).toHaveCount(0);await page.mouse.move(0,0);await page.screenshot({path:info.outputPath('kodama-nocturno-movil.png'),fullPage:true});
 const audit=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();expect(audit.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
});
