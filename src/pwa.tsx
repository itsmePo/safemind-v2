import {useEffect,useState} from 'react';
import {version} from '../package.json';
declare const __KODAMA_BUILD__: string;
export const buildId=__KODAMA_BUILD__;
type InstallEvent=Event & {prompt:()=>Promise<void>;userChoice:Promise<{outcome:string}>};
let promptEvent:InstallEvent|null=null;
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();promptEvent=event as InstallEvent;window.dispatchEvent(new Event('safemind-install'));});
window.addEventListener('appinstalled',()=>{promptEvent=null;window.dispatchEvent(new Event('safemind-install'));});
// iPadOS desktop Safari identifies itself as a Mac.
export const isAppleMobile=()=>/iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const appleBrowser=()=>/CriOS/i.test(navigator.userAgent)?'Chrome':/FxiOS/i.test(navigator.userAgent)?'Firefox':/EdgiOS/i.test(navigator.userAgent)?'Edge':'Safari';
const standalone=()=>window.matchMedia('(display-mode: standalone)').matches||!!(navigator as Navigator&{standalone?:boolean}).standalone;
function AppleInstallGuide(){
 const browser=appleBrowser(),[open,setOpen]=useState(false);
 return <div className="apple-install">
  <button type="button" className="primary" aria-expanded={open} aria-controls="apple-install-steps" onClick={()=>setOpen(!open)}>{open?'Ocultar instrucciones':'Instalar en iPhone o iPad'}</button>
  {open&&<div id="apple-install-steps">
   <p>Instala Kodama gratis, sin App Store. iOS solicita tu confirmación desde el navegador.</p>
   <ol className="install-steps">
    <li><span className="install-step-icon" aria-hidden="true">↥</span><div><strong>Compartir</strong><small>En {browser}, abre el menú Compartir. Si estás dentro de otra aplicación, abre Kodama directamente en Safari.</small></div></li>
    <li><span className="install-step-icon" aria-hidden="true">＋</span><div><strong>Añadir a pantalla de inicio</strong><small>En Safari, si no aparece, baja hasta Editar acciones. Si {browser!=='Safari'?browser:'tu navegador'} no ofrece esta opción, abre el enlace en Safari.</small></div></li>
    <li><span className="install-step-icon" aria-hidden="true">✓</span><div><strong>Confirma la instalación</strong><small>Activa «Abrir como app web» si aparece, pulsa Añadir y abre el icono de Kodama.</small></div></li>
   </ol>
   <p className="privacy-note">Abre Kodama con conexión la primera vez en su icono y espera a que sus recursos estén preparados. Si ya tienes registros en el navegador, guarda una copia cifrada antes: iOS puede usar un espacio local distinto para la app instalada. Restáurala solo si no aparecen tus registros.</p>
  </div>}
 </div>;
}
export function PwaControls(){
 const [canInstall,setCanInstall]=useState(!!promptEvent),[installed,setInstalled]=useState(standalone),[waiting,setWaiting]=useState(false),[prepared,setPrepared]=useState(false),[offline,setOffline]=useState(!navigator.onLine),[checking,setChecking]=useState(false),[installing,setInstalling]=useState(false),[status,setStatus]=useState('');
 useEffect(()=>{
  let active=true;let reg:ServiceWorkerRegistration|undefined;let worker:ServiceWorker|null=null;
  const mode=window.matchMedia('(display-mode: standalone)');
  const update=()=>{if(active){setWaiting(!!reg?.waiting);setPrepared(!!reg?.active);}};
  const found=()=>{worker?.removeEventListener('statechange',update);worker=reg?.installing??null;worker?.addEventListener('statechange',update);update();};
  const attach=(r:ServiceWorkerRegistration|undefined)=>{if(!active||!r)return;if(reg===r){update();return;}reg?.removeEventListener('updatefound',found);reg=r;reg.addEventListener('updatefound',found);found();};
  const installedChanged=()=>{setCanInstall(!!promptEvent);setInstalled(standalone());};
  const connectionChanged=()=>setOffline(!navigator.onLine);
  window.addEventListener('safemind-install',installedChanged);mode.addEventListener('change',installedChanged);
  window.addEventListener('online',connectionChanged);window.addEventListener('offline',connectionChanged);
  if('serviceWorker' in navigator){void navigator.serviceWorker.getRegistration().then(attach).catch(()=>{});void navigator.serviceWorker.ready.then(attach).catch(()=>{});}
  return()=>{active=false;window.removeEventListener('safemind-install',installedChanged);mode.removeEventListener('change',installedChanged);window.removeEventListener('online',connectionChanged);window.removeEventListener('offline',connectionChanged);reg?.removeEventListener('updatefound',found);worker?.removeEventListener('statechange',update);};
 },[]);
 async function install(){
  const p=promptEvent;if(!p||installing)return;setInstalling(true);setStatus('');
  try{await p.prompt();const choice=await p.userChoice;if(choice.outcome==='dismissed')setStatus('No se ha instalado. Puedes seguir utilizando Kodama en el navegador.');}
  catch{setStatus('No se pudo abrir la instalación. Usa el menú del navegador.');}
  finally{promptEvent=null;setCanInstall(false);setInstalling(false);}
 }
 async function check(){
  if(offline){setStatus('La búsqueda de actualizaciones necesita conexión. Puedes seguir utilizando la versión actual.');return;}
  setChecking(true);setStatus('');
  try{const r=await navigator.serviceWorker?.getRegistration();if(!r)throw Error();await r.update();setWaiting(!!r.waiting);setStatus('Comprobación solicitada. Si hay una versión nueva, se descargará antes de instalarse.');}
  catch{setStatus('No se pudo comprobar. Puedes seguir utilizando la versión actual sin conexión.');}
  finally{setChecking(false);}
 }
 return <article className="panel"><h2>Instalación y actualizaciones</h2><p><strong>Kodama {version}</strong> <small>· {buildId}</small></p><p>{prepared?'Recursos preparados para usar sin conexión.':'Preparando recursos offline. La primera visita debe completarse con conexión.'}</p>
 {installed?<p>Abierta como aplicación instalada.</p>:isAppleMobile()?<AppleInstallGuide/>:<>{canInstall&&<button className="primary" disabled={installing} onClick={install}>{installing?'Abriendo instalación…':'Instalar aplicación'}</button>}<details><summary>Cómo instalar en mi dispositivo</summary><p>Android: abre el menú del navegador y busca Instalar aplicación o Añadir a pantalla de inicio.</p><p>iPhone/iPad: desde Safari, Compartir → Añadir a pantalla de inicio. Activa «Abrir como app web» si aparece.</p><p>Ordenador: busca el icono de instalación en la barra de direcciones o el menú de Chrome o Edge. Si no está disponible, utiliza la web.</p><p>Instalar no es obligatorio y no crea una cuenta. Conserva una copia cifrada: cada navegador o perfil puede tener un espacio local distinto.</p></details></>}
 <button disabled={checking} onClick={check}>{checking?'Comprobando…':'Buscar actualizaciones'}</button>
 {waiting&&<p role="status">Actualización descargada. Guarda los cambios, bloquea y cierra todas las pestañas y ventanas de Kodama. Vuelve a abrirla para actualizar. No se borrarán los registros.</p>}{status&&<p role="status">{status}</p>}</article>;
}

// Never clear storage or unregister the worker to update.
export function registerKodamaWorker(){
 if(!import.meta.env.PROD||!('serviceWorker' in navigator))return;
 let last=0;
 const registration=navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'});
 const check=()=>{if(!navigator.onLine||document.visibilityState==='hidden'||Date.now()-last<30000)return;last=Date.now();void registration.then(r=>r.update()).catch(()=>{});};
 void registration.then(check).catch(()=>{});
 window.addEventListener('online',check);window.addEventListener('focus',check);document.addEventListener('visibilitychange',check);
}
export function WelcomeUpdate({busy}:{busy:boolean}){
 const [waiting,setWaiting]=useState(false),[status,setStatus]=useState('');
 useEffect(()=>{
  if(!('serviceWorker' in navigator))return;
  let live=true;let reg:ServiceWorkerRegistration|undefined;let worker:ServiceWorker|null=null;
  const refresh=()=>{if(live)setWaiting(!!reg?.waiting)};
  const found=()=>{worker?.removeEventListener('statechange',refresh);worker=reg?.installing??null;worker?.addEventListener('statechange',refresh);refresh()};
  void navigator.serviceWorker.getRegistration().then(r=>{if(!live||!r)return;reg=r;reg.addEventListener('updatefound',found);found()}).catch(()=>{});
  return()=>{live=false;reg?.removeEventListener('updatefound',found);worker?.removeEventListener('statechange',refresh)};
 },[]);
 async function apply(){
  if(busy)return;
  try{const r=await navigator.serviceWorker.getRegistration();if(!r?.waiting){setStatus('Cierra y vuelve a abrir Kodama para terminar la actualización.');return;}
   const worker=r.waiting;const channel=new MessageChannel();let timer=window.setTimeout(()=>{channel.port1.close();setStatus('Cierra todas las ventanas de Kodama y vuelve a abrirla.');},5000);
   channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();if(e.data==='activating'){setStatus('Actualizando…');if(worker.state==='activated')location.reload();else worker.addEventListener('statechange',()=>{if(worker.state==='activated')location.reload()});}else setStatus('Cierra las otras ventanas de Kodama antes de volver a intentarlo.');};
   worker.postMessage({type:'KODAMA_ACTIVATE'},[channel.port2]);
  }catch{setStatus('Cierra Kodama y vuelve a abrirla con conexión.');}
 }
 return waiting?<div className="welcome-update"><button disabled={busy} onClick={()=>void apply()}>Actualizar Kodama</button><small>La actualización conserva tus registros.</small>{status&&<p role="status">{status}</p>}</div>:null;
}
