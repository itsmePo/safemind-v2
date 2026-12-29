import {chromium,devices} from '@playwright/test';
import {readFileSync} from 'node:fs';
const {version}=JSON.parse(readFileSync('package.json','utf8'));
const url=process.env.PAGES_URL;
if(!url||!url.startsWith('https://'))throw Error('Se requiere una URL HTTPS de Pages.');
const base=new URL(url);
const browser=await chromium.launch();
let context=await browser.newContext({...devices['Pixel 7']});
try{
 let page=await context.newPage();const external=[];
 const watch=()=>page.on('request',req=>{const target=new URL(req.url());if(['http:','https:'].includes(target.protocol)&&target.origin!==base.origin)external.push(req.url());});watch();
 // CDN propagation may briefly serve an old deployment. Use a fresh context and bounded retries.
 for(let i=0;i<12;i++){
  try{const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:15000});if(response?.ok()){await page.getByRole('heading',{name:'Un pequeño refugio para ti.'}).waitFor({timeout:5000});if(process.env.GITHUB_SHA&&await page.locator('.app').getAttribute('data-build')!==process.env.GITHUB_SHA.slice(0,8))throw Error('Todavía no se sirve la compilación esperada');break;}}
  catch(e){if(i===11)throw e;}
  if(i===11)throw Error('La aplicación publicada no está disponible todavía');
  await context.close();context=await browser.newContext({...devices['Pixel 7']});page=await context.newPage();watch();await new Promise(resolve=>setTimeout(resolve,5000));
 }
 if(await page.locator('.app').getAttribute('data-hosted')!=='true')throw Error('No es la compilación publicada');
 if(/beta|fase de pruebas|2\.0\.0|instalar aplicación|instalar la aplicación/i.test(await page.locator('body').innerText()))throw Error('Texto antiguo o de instalación en la primera pantalla Android');
 if(await page.title()!=='Kodama')throw Error('Título incorrecto');
 const manifest=await page.evaluate(async()=>await (await fetch('./manifest.webmanifest')).json());
 if(manifest.name!=='Kodama'||/beta|fase de pruebas/i.test(manifest.description))throw Error('Identidad del manifest incorrecta');
 await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
 await page.reload();if(!await page.evaluate(()=>!!navigator.serviceWorker.controller))throw Error('Service worker sin control');
 await context.setOffline(true);await page.reload();
 await page.getByText('Sin conexión',{exact:true}).waitFor();
 const phrase='frase ficticia de prueba automatizada';
 await page.getByRole('button',{name:'Personalizar mi espacio'}).click();
 await page.getByRole('heading',{name:'¿Quién te acompaña?'}).waitFor();
 await page.getByRole('button',{name:'Momo Panda'}).click();
 await page.getByRole('button',{name:'Continuar',exact:true}).click();
 await page.getByRole('button',{name:'Izquierda'}).click();
 if(await page.locator('.app').getAttribute('data-position')!=='left')throw Error('No se aplica la posición de ayuda');
 await page.getByRole('button',{name:'Continuar',exact:true}).click();
 await page.getByRole('button',{name:'Continuar',exact:true}).click();
 await page.getByRole('button',{name:'Diario',exact:true}).click();
 await page.getByRole('button',{name:'Continuar',exact:true}).click();
 await page.getByRole('button',{name:'Continuar',exact:true}).click();
 await page.getByRole('button',{name:'Contraseña personal',exact:false}).click();await page.getByLabel('Frase de acceso',{exact:true}).fill(phrase);await page.getByLabel('Repetir frase de acceso').fill(phrase);await page.getByRole('button',{name:'Continuar',exact:true}).click();await page.getByRole('button',{name:'Entrar en mi espacio'}).click();
 await page.getByRole('heading',{name:'Tu espacio',exact:true}).waitFor();
 const before=await page.locator('.home-companion-message').innerText();await page.getByRole('button',{name:'Saludar a Momo'}).click();
 if(await page.locator('.home-companion-message').innerText()===before||await page.getByRole('dialog').count())throw Error('El saludo del companion no es independiente de la ayuda');
 await page.getByRole('button',{name:'Registrar',exact:true}).click();await page.getByRole('dialog').getByRole('button',{name:'Diario',exact:true}).click();await page.getByText('Detalles opcionales',{exact:true}).click();await page.getByLabel('Título',{exact:true}).fill('Registro sintético Pages');await page.getByRole('button',{name:'Guardar',exact:true}).click();await page.getByText('Registro sintético Pages',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Bloquear'}).click();await page.reload();await page.getByLabel('Frase de acceso',{exact:true}).fill(phrase);await page.getByRole('button',{name:'Abrir',exact:true}).click();await page.getByRole('button',{name:'Más',exact:true}).click();await page.getByRole('button',{name:'Diario',exact:true}).click();await page.getByText('Registro sintético Pages',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Más',exact:true}).click();await page.getByRole('button',{name:'Ajustes',exact:true}).click();await page.getByRole('button',{name:'Instalación y actualizaciones',exact:true}).click();await page.getByText('Kodama '+version,{exact:true}).waitFor();
 if(/beta pública|en esta beta|fase de pruebas/i.test(await page.locator('body').innerText()))throw Error('Hay texto de prelanzamiento visible');
 const dbNames=await page.evaluate(async()=> (await indexedDB.databases()).map(x=>x.name));
 if(!dbNames.includes('kodama-public-beta-vault')||dbNames.includes('safemind-v2-vault'))throw Error('La bóveda pública no está separada');
 if(external.length)throw Error('Solicitudes a otros orígenes: '+external.join(', '));
 console.log('URL HTTPS verificada: '+url+'; versión '+version+'; offline, registro y persistencia correctos; sin peticiones a otros orígenes.');
}finally{await context.close();await browser.close();}
