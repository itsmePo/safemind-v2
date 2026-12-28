import {test,expect} from '@playwright/test';
import {demoData,demoPhrase} from '../tests/fixtures/demo';
import {createVault} from '../src/vault';
import {readFileSync} from 'node:fs';
const {version}=JSON.parse(readFileSync('package.json','utf8'));
test('beta: recursos gráficos correctos, ayuda antes de terminar el inicio y ejemplos aislados',async({page,context,browser})=>{
 test.setTimeout(90000);page.setDefaultTimeout(10000);
 await page.goto('/');await page.evaluate(async()=>{await navigator.serviceWorker.ready;});await page.reload();await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
 await context.setOffline(true);await page.reload();
 const alpha=await page.evaluate(async()=>{
  async function sample(src:string,points:number[][]){const img=new Image();img.src=src;await img.decode();const canvas=document.createElement('canvas');canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;const ctx=canvas.getContext('2d')!;ctx.drawImage(img,0,0);return points.map(([x,y])=>ctx.getImageData(x!,y!,1,1).data[3]);}
  return {momo:await sample('./companions/momo.webp',[[0,0],[120,55],[120,85],[130,60]]),boo:await sample('./companions/boo.webp',[[0,0],[120,55],[120,85],[130,60]]),logo192:await sample('./icon-192.png',[[0,0],[191,0],[0,191],[191,191],[96,96]]),logo512:await sample('./icon-512.png',[[0,0],[511,0],[0,511],[511,511],[256,256]]),brand:await sample('./brand.webp',[[0,0],[95,0],[0,95],[95,95],[48,48]]),maskable:await sample('./icon-maskable.png',[[0,0],[511,511],[256,256]])};
 });
 expect(alpha.momo).toEqual([0,255,255,255]);expect(alpha.boo).toEqual([0,255,255,255]);
 for(const key of ['logo192','logo512','brand'] as const)expect(alpha[key]).toEqual([0,0,0,0,255]);expect(alpha.maskable).toEqual([255,255,255]);
 const phrase='espacio distinto pruebas beta';await page.getByLabel('Frase de acceso',{exact:true}).first().fill(phrase);await page.getByLabel('Repetir frase de acceso').fill(phrase);await page.getByRole('button',{name:'Crear espacio'}).click();await page.getByRole('button',{name:'Abrir ayuda'}).click();await page.getByRole('button',{name:'Mis contactos y plan personal'}).click();await expect(page.getByRole('heading',{name:'Mi apoyo'})).toBeVisible();await page.getByRole('button',{name:'Volver al inicio'}).click();await expect(page.getByRole('heading',{name:'¿Qué te gustaría utilizar?'})).toBeVisible();
 await page.getByRole('button',{name:'Explorar por mi cuenta'}).click();await page.getByRole('button',{name:'Diario',exact:true}).click();await page.getByRole('button',{name:'Nuevo registro'}).click();await page.getByLabel('Título',{exact:true}).fill('Registro de otro espacio');await page.getByRole('button',{name:'Guardar',exact:true}).click();await expect(page.getByText('Registro de otro espacio',{exact:true})).toBeVisible();
 const demo=await browser.newContext();try{
  const sample=await demo.newPage();await sample.goto('http://127.0.0.1:4173/');await sample.evaluate(async()=>{await navigator.serviceWorker.ready;});await sample.reload();await expect.poll(()=>sample.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);await demo.setOffline(true);await sample.reload();
  const {envelope}=await createVault(demoData(),demoPhrase);
  await sample.getByLabel('Archivo de copia').setInputFiles({name:'ejemplo-cifrado.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(envelope))});
  await sample.getByLabel('Frase de acceso de la copia').fill('incorrecta');await sample.getByRole('button',{name:'Restaurar',exact:true}).click();await expect(sample.getByRole('alert')).toContainText('No se han sustituido datos');await sample.getByRole('button',{name:'Cerrar aviso'}).click();
  await sample.getByLabel('Frase de acceso de la copia').fill(demoPhrase);await sample.getByRole('button',{name:'Restaurar',exact:true}).click();await expect(sample.getByRole('heading',{name:'Hola, Datos de ejemplo'})).toBeVisible();
  await sample.getByRole('button',{name:'Historial',exact:true}).click();for(const title of ['Emoción','Momento difícil','Diario','Ciclo','Descanso','Hábito'])await expect(sample.getByText('Ejemplo: '+title,{exact:true})).toBeVisible();await expect(sample.getByText('Registro de otro espacio')).toHaveCount(0);
  await sample.getByRole('button',{name:'Ajustes',exact:true}).click();await expect(sample.getByText('Kodama '+version,{exact:true})).toBeVisible();await sample.getByRole('button',{name:'Buscar actualizaciones'}).click();await expect(sample.getByText('La búsqueda de actualizaciones necesita conexión.',{exact:false})).toBeVisible();
  await sample.getByRole('button',{name:'Bloquear'}).click();await sample.reload();await sample.getByLabel('Frase de acceso',{exact:true}).fill(demoPhrase);await sample.getByRole('button',{name:'Abrir',exact:true}).click();await expect(sample.getByRole('heading',{name:'Hola, Datos de ejemplo'})).toBeVisible();
 }finally{await demo.close();}
 await page.getByRole('button',{name:'Historial',exact:true}).click();await expect(page.getByText('Registro de otro espacio',{exact:true})).toBeVisible();await expect(page.getByText('Ejemplo: Diario',{exact:true})).toHaveCount(0);
});
