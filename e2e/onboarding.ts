import {expect,type Page} from '@playwright/test';
export async function beginSetup(page:Page){
 await page.getByRole('button',{name:'Personalizar mi espacio'}).click();
 await expect(page.getByRole('heading',{name:'Crea tu ambiente'})).toBeVisible();
}
export async function modulesStep(page:Page){
 await page.getByRole('button',{name:'Continuar',exact:true}).click();
 await expect(page.getByRole('heading',{name:'¿Qué te gustaría utilizar?'})).toBeVisible();
}
export async function finishSetup(page:Page,phrase:string){
 await page.getByRole('button',{name:'Continuar',exact:true}).click();
 await expect(page.getByRole('heading',{name:'¿Quién te acompaña?'})).toBeVisible();
 await page.getByRole('button',{name:'Continuar',exact:true}).click();
 await page.getByRole('button',{name:'Contraseña personal',exact:false}).click();
 await page.getByLabel('Frase de acceso',{exact:true}).fill(phrase);
 await page.getByLabel('Repetir frase de acceso').fill(phrase);
 await page.getByRole('button',{name:'Continuar',exact:true}).click();
 await page.getByRole('button',{name:'Entrar en mi espacio'}).click();
 await expect(page.locator('.app')).toHaveAttribute('data-nav','true');
}
export async function defaultSetup(page:Page,phrase:string){
 await beginSetup(page);await modulesStep(page);
 for(const name of ['Emociones','Crisis','Diario'])await page.getByRole('button',{name,exact:true}).click();
 await finishSetup(page,phrase);
}
export async function go(page:Page,name:string){
 const nav=page.getByRole('navigation',{name:'Navegación principal'});
 await expect(nav.or(page.getByRole('button',{name,exact:true})).first()).toBeVisible();
 if(await nav.isVisible()&&!(await page.getByRole('dialog').isVisible())){
  if(['Inicio','Calendario','Registrar','Calma','Más'].includes(name)){await nav.getByRole('button',{name,exact:true}).click();return;}
  if(['Historial','Resumen','Ajustes','Mi apoyo'].includes(name)){await nav.getByRole('button',{name:'Más',exact:true}).click();}
  else if(['Emociones','Crisis','Diario','Ciclo menstrual','Descanso','Hábitos'].includes(name)){await nav.getByRole('button',{name:'Registrar',exact:true}).click();}
 }
 await page.getByRole('button',{name,exact:true}).click();
}
