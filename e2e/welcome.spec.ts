import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {go,beginSetup,themeStep} from './onboarding';
test('bienvenida adaptable, PIN, cambio a sin bloqueo y persistencia',async({page,context},info)=>{
 test.setTimeout(120000);
 await page.setViewportSize({width:1440,height:900});await page.goto('/');await page.evaluate(async()=>{await navigator.serviceWorker.ready});await page.reload();
 await context.setOffline(true);await page.reload();
 const fit=async()=>expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 await expect(page.getByRole('heading',{name:'Un pequeño refugio para ti.'})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Restaurar copia cifrada'})).toHaveCount(0);await expect(page.getByRole('heading',{name:'Instalación y actualizaciones'})).toHaveCount(0);
 await page.screenshot({path:info.outputPath('01-bienvenida-escritorio.png'),fullPage:true});await fit();
 await page.setViewportSize({width:393,height:852});await page.screenshot({path:info.outputPath('02-bienvenida-movil.png'),fullPage:true});await fit();
 await page.setViewportSize({width:1440,height:900});await beginSetup(page,'','Momo Panda');await go(page,'Diario');await themeStep(page);
 await page.getByRole('button',{name:'Nocturno',exact:true}).click();await expect(page.locator('.app')).toHaveAttribute('data-theme','night');
 await page.getByRole('combobox',{name:'Paleta',exact:true}).selectOption('2');await expect(page.locator('.app')).toHaveAttribute('data-palette','2');
 await page.getByRole('button',{name:'Orgánico',exact:true}).click();await expect(page.getByRole('button',{name:'Abrir ayuda — Momo'})).toBeVisible();
 await page.getByRole('button',{name:'Continuar',exact:true}).click();await page.getByRole('button',{name:'Código PIN',exact:false}).click();await page.getByLabel('PIN de acceso',{exact:true}).fill('123456');await page.getByLabel('Repetir PIN',{exact:true}).fill('123456');
 await page.getByRole('button',{name:'Continuar',exact:true}).click();await page.getByRole('button',{name:'Entrar en mi espacio'}).click();await expect(page.getByRole('heading',{name:'Tu espacio',exact:true})).toBeVisible();await page.screenshot({path:info.outputPath('03-inicio-escritorio.png'),fullPage:true});await fit();
 await go(page,'Diario');await page.getByRole('button',{name:'Nuevo registro'}).click();await page.getByText('Detalles opcionales',{exact:true}).click();await page.getByLabel('Título',{exact:true}).fill('Registro de prueba PIN');await page.getByRole('button',{name:'Guardar',exact:true}).click();await expect(page.getByText('Registro de prueba PIN')).toBeVisible();
 await page.getByRole('button',{name:'Bloquear'}).click();await page.reload();await page.getByLabel('PIN de acceso',{exact:true}).fill('654321');await page.getByRole('button',{name:'Abrir',exact:true}).click();await expect(page.getByRole('alert')).toContainText('incorrecta');await page.getByLabel('PIN de acceso',{exact:true}).fill('123456');await page.getByRole('button',{name:'Abrir',exact:true}).click();
 await go(page,'Ajustes');await page.getByRole('button',{name:'Privacidad y acceso',exact:true}).click();await page.getByText('Cambiar método de acceso',{exact:true}).click();await page.getByRole('button',{name:'Sin bloqueo',exact:false}).click();await page.getByLabel('Credencial actual').fill('123456');await page.getByRole('button',{name:'Guardar método de acceso'}).click();await expect(page.getByText('Actual: Sin bloqueo.')).toBeVisible();
 await page.reload();await expect(page.getByRole('heading',{name:'Tu espacio',exact:true})).toBeVisible();await expect(page.getByRole('button',{name:'Bloquear'})).toHaveCount(0);await go(page,'Diario');await expect(page.getByText('Registro de prueba PIN')).toBeVisible();
 const audit=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();expect(audit.violations.map(v=>v.id)).toEqual([]);
});
test('acceso directo sin contraseña no crea registros de ejemplo',async({page,context})=>{
 await page.goto('/');await page.evaluate(async()=>{await navigator.serviceWorker.ready});await page.reload();await context.setOffline(true);await page.reload();
 await page.getByRole('button',{name:'Empezar directamente'}).click();await expect(page.getByRole('heading',{name:'Tu espacio',exact:true})).toBeVisible();await page.reload();await expect(page.getByRole('heading',{name:'Tu espacio',exact:true})).toBeVisible();await go(page,'Diario');await expect(page.getByText('Aún no has anotado nada.')).toBeVisible();await expect(page.locator('.record-row')).toHaveCount(0);
});
