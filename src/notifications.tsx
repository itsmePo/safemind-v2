import {pillDue} from './cycle-events';
import {useEffect,useRef,useState} from 'react';
import {type Data,localDate} from './model';
import {backupDue,downloadLocal} from './backup-tools';
import {calendarReminder} from './calendar-reminder';
import {cycleAlert} from './cycle';
import {reminderDue} from './local-tools';
export function useLocalNotifications(data:Data|undefined,now:Date){
 const pending=useRef(false);
 useEffect(()=>{
  if(!data?.prefs.systemNotifications||data.prefs.lowStim||data.prefs.privateHome||typeof Notification==='undefined'||Notification.permission!=='granted'||!document.hasFocus()||pending.current)return;
  if(!reminderDue(data,now)&&!backupDue(data,localDate(now))&&!cycleAlert(data,localDate(now))&&!pillDue(data,now))return;
  const key='kodama-notification-day',today=localDate(now);
  try{if(localStorage.getItem(key)===today)return;}catch{return;}
  pending.current=true;
  void (async()=>{try{const registration=await navigator.serviceWorker?.getRegistration();if(!registration||!data.prefs.systemNotifications||document.visibilityState!=='visible')return;
    await registration.showNotification('Kodama',{body:'Tienes un recordatorio personal.',tag:'kodama-reminder',icon:'./icon-192.png'});
    localStorage.setItem(key,today);
  }catch{/* In-app reminders remain available. */}finally{pending.current=false;}})();
 },[data,now]);
}
export function NotificationsSettings({data,save,busy}:{data:Data;save:(d:Data)=>Promise<boolean>;busy:boolean}){
 const [status,setStatus]=useState(''),[time,setTime]=useState(data.reminder?.time??'18:00');
 async function activate(){
  try{if(typeof Notification==='undefined'||!navigator.serviceWorker){setStatus('Este navegador no ofrece avisos del sistema. Los avisos en Inicio siguen disponibles.');return;}
   const permission=await Notification.requestPermission();
   if(permission!=='granted'){setStatus('Permiso no concedido. Puedes cambiarlo en los ajustes del dispositivo.');return;}
   if(await save({...data,prefs:{...data.prefs,systemNotifications:true}}))setStatus('Avisos activados cuando Kodama está abierto.');
  }catch{setStatus('No se pudieron activar. Puedes seguir utilizando los avisos dentro de Kodama.');}
 }
 return <article className="panel"><h3>Notificaciones del dispositivo</h3><p>Opcionales y discretas: nunca muestran datos de salud en la pantalla de bloqueo. Solo pueden emitirse mientras Kodama está abierto y desbloqueado; no hay avisos programados con la aplicación cerrada.</p>{data.prefs.systemNotifications?<button disabled={busy} onClick={()=>void save({...data,prefs:{...data.prefs,systemNotifications:false}})}>Desactivar avisos del dispositivo</button>:<button disabled={busy} onClick={()=>void activate()}>Activar avisos del dispositivo</button>}<details><summary>Recordatorio diario en mi calendario</summary><p>Si quieres un aviso incluso con Kodama cerrado, puedes descargar un evento genérico para importarlo voluntariamente en tu calendario. El calendario puede sincronizar la hora con su proveedor; no incluye registros ni motivos de salud. La entrega del aviso depende del calendario y sus permisos.</p><label>Hora del aviso externo<input type="time" value={time} onChange={e=>setTime(e.target.value)}/></label><button disabled={!time} onClick={()=>{try{downloadLocal(new File([calendarReminder(localDate(),time,crypto.randomUUID(),new Date())],'kodama-recordatorio.ics',{type:'text/calendar'}));setStatus('Archivo preparado. Ábrelo en tu calendario y confirma el aviso. Puedes eliminarlo allí cuando quieras.');}catch{setStatus('No se pudo preparar el archivo.');}}}>Descargar recordatorio de calendario</button></details>{status&&<p role="status">{status}</p>}</article>;
}
