import {test,expect,devices} from '@playwright/test';
test.use({...devices['Pixel 7']});
test('Android limpio: bienvenida sin versiones, módulo rápido y centro de datos offline',async({page,context})=>{
 await page.goto('./');await expect(page.getByRole('heading',{name:'Un pequeño refugio para ti.'})).toBeVisible();
 await expect(page.locator('body')).not.toContainText(/beta|fase de pruebas|2\.0\.0|instalar aplicación/i);
 await page.evaluate(async()=>{await navigator.serviceWorker.ready});await page.reload();
 await context.setOffline(true);
 await page.getByRole('button',{name:'Empezar directamente'}).click();
 await page.getByRole('button',{name:'Registrar',exact:true}).click();
 await page.getByRole('dialog').getByRole('button',{name:'Emociones',exact:true}).click();
 await expect(page.getByRole('dialog',{name:'¿Cómo te sentías?'})).toBeVisible();
 await page.getByRole('dialog').getByRole('button',{name:'Bien',exact:true}).click();
 await page.getByRole('dialog').getByRole('button',{name:'Alegría',exact:true}).click();
 await page.getByRole('dialog').getByRole('button',{name:'Guardar',exact:true}).click();await expect(page.getByRole('dialog')).toHaveCount(0);await expect(page.getByText('Alegría',{exact:true}).first()).toBeVisible();
 await page.getByRole('button',{name:'Más',exact:true}).click();
 await page.getByRole('button',{name:'Mis datos',exact:false}).click();
 await expect(page.getByRole('heading',{name:'Mis datos'})).toBeVisible();
 await expect(page.getByRole('button',{name:'Gestionar copias y exportaciones'})).toBeVisible();
});
