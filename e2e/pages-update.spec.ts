import {go,beginSetup,modulesStep,finishSetup,defaultSetup} from './onboarding';
import {test,expect} from '@playwright/test';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {createHash} from 'node:crypto';
test('subruta Pages, actualización segura sin borrar caché ni datos, y arranque sin red',async({browser})=>{
 test.setTimeout(90000);
 const prefix='/safemind-v2/',root=resolve('dist');let version=1;
 const index=await readFile(resolve(root,'index.html'),'utf8'),updatedIndex=index.replace('</body>','<span hidden id="updated-build">v2</span></body>');
 const updatedHash=createHash('sha256').update(updatedIndex).digest('hex');
 const server=createServer(async(req,res)=>{
  const path=new URL(req.url??'/', 'http://localhost').pathname;
  if(!path.startsWith(prefix)){res.writeHead(404).end();return;}
  const rel=path.slice(prefix.length)||'index.html';const file=resolve(root,rel);if(!file.startsWith(root+'/')){res.writeHead(404).end();return;}
  try{let data=await readFile(file);if(rel==='sw.js'&&version>1)data=Buffer.from(data.toString().replace(/safemind-v2-[a-f0-9]{16}/,'safemind-v2-update-test-'+version).replace(/const INDEX_HASH = "[a-f0-9]{64}"/,'const INDEX_HASH = "'+updatedHash+'"')+'\n// update test '+version);if(rel==='index.html'&&version===3)data=Buffer.from(updatedIndex);
   const mime:Record<string,string>={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml','.ttf':'font/ttf'};res.writeHead(200,{'Content-Type':mime[extname(file)]??'application/octet-stream','Cache-Control':'no-cache'}).end(data);
  }catch{res.writeHead(404).end();}
 });
 await new Promise<void>(r=>server.listen(0,'127.0.0.1',r));const address=server.address();if(!address||typeof address==='string')throw Error('server');
 const url='http://127.0.0.1:'+address.port+prefix;const context=await browser.newContext();
 try{let page=await context.newPage();await page.goto(url);await page.evaluate(async()=>{await navigator.serviceWorker.ready;});await page.reload();await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
 const phrase='frase actualización persistente';await defaultSetup(page,phrase);await go(page,'Diario');await page.getByRole('button',{name:'Anotar algo'}).click();await page.getByText('Detalles opcionales',{exact:true}).click();await page.getByLabel('Título').fill('Dato antes de actualizar');await page.getByRole('button',{name:'Guardar',exact:true}).click();await expect(page.getByText('Dato antes de actualizar')).toBeVisible();
 // CDN briefly returns the previous shell with a newer worker. Reject that release.
 await page.evaluate(async()=>{await caches.open('unrelated-app-cache');});
 version=2;await page.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r!.update();const w=r!.installing;if(w)await new Promise<void>(resolve=>{if(w.state==='redundant'||w.state==='installed')resolve();else w.addEventListener('statechange',()=>{if(w.state==='redundant'||w.state==='installed')resolve()});});});
 expect(await page.evaluate(async()=>!!(await navigator.serviceWorker.getRegistration())?.waiting)).toBe(false);
 await expect(page.getByText('Dato antes de actualizar')).toBeVisible();
 // The full release is now available. Update from Settings without clearing data.
 version=3;await go(page,'Ajustes');await page.getByRole('button',{name:'Instalación y actualizaciones',exact:true}).click();
 await page.getByRole('button',{name:'Buscar actualizaciones'}).click();
 const button=page.getByRole('button',{name:'Actualizar Kodama',exact:true});
 await expect(button).toBeVisible();await expect(page.locator('#updated-build')).toHaveCount(0);
 // Confirm that cancelling and other open tabs never force a reload.
 page.once('dialog',d=>d.dismiss());await button.click();await expect(button).toBeVisible();
 const other=await context.newPage();await other.goto(url);await expect(other.locator('#updated-build')).toHaveCount(0);
 page.once('dialog',d=>d.accept());await button.click();await expect(page.getByText('Cierra las otras pestañas o ventanas de Kodama',{exact:false})).toBeVisible();
 await other.close();page.once('dialog',d=>d.accept());await button.click();
 await expect(page.locator('#updated-build')).toHaveCount(1);await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
 expect(await page.evaluate(async()=>await caches.has('unrelated-app-cache'))).toBe(true);
 await context.setOffline(true);await page.reload();await page.getByLabel('Frase de acceso',{exact:true}).fill(phrase);await page.getByRole('button',{name:'Abrir',exact:true}).click();await go(page,'Anotaciones');await expect(page.getByText('Dato antes de actualizar')).toBeVisible();
 }finally{await context.close();await new Promise<void>(r=>server.close(()=>r()));}
});
