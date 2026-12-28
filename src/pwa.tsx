import {useEffect,useState} from 'react';
import {version} from '../package.json';
type InstallEvent=Event & {prompt:()=>Promise<void>;userChoice:Promise<{outcome:string}>};
let promptEvent:InstallEvent|null=null;
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();promptEvent=event as InstallEvent;window.dispatchEvent(new Event('safemind-install'));});
window.addEventListener('appinstalled',()=>{promptEvent=null;window.dispatchEvent(new Event('safemind-install'));});
const standalone=()=>window.matchMedia('(display-mode: standalone)').matches||!!(navigator as Navigator&{standalone?:boolean}).standalone;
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
 return <article className="panel"><h2>Instalación y actualizaciones</h2><p><strong>Kodama {version}</strong></p><p>{prepared?'Recursos preparados para usar sin conexión.':'Preparando recursos offline. La primera visita debe completarse con conexión.'}</p>
 {installed?<p>Abierta como aplicación instalada.</p>:<>{canInstall&&<button className="primary" disabled={installing} onClick={install}>{installing?'Abriendo instalación…':'Instalar aplicación'}</button>}<details><summary>Cómo instalar en mi dispositivo</summary><p>Android: abre el menú del navegador y busca Instalar aplicación o Añadir a pantalla de inicio.</p><p>iPhone/iPad: desde Safari, Compartir → Añadir a pantalla de inicio.</p><p>Ordenador: busca el icono de instalación en la barra de direcciones o el menú de Chrome o Edge. Si no está disponible, utiliza la web.</p><p>Instalar no es obligatorio y no crea una cuenta. Conserva una copia cifrada: cada navegador o perfil puede tener un espacio local distinto.</p></details></>}
 <button disabled={checking} onClick={check}>{checking?'Comprobando…':'Buscar actualizaciones'}</button>
 {waiting&&<p role="status">Actualización descargada. Guarda los cambios, bloquea y cierra todas las pestañas y ventanas de Kodama. Vuelve a abrirla para actualizar. No se borrarán los registros.</p>}{status&&<p role="status">{status}</p>}</article>;
}
