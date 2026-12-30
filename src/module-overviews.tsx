import {useEffect,useState} from 'react';
import {type Data,type Kind,localDate,names} from './model';
import {Icon} from './home';
import {buildId} from './pwa';
import {sleepMinutesForDay,sleepDurationText} from './sleep';
const intros:Record<Kind,string>={mood:'Ponle nombre a lo que estás sintiendo, si te apetece.',journal:'Un lugar para escribir lo que quieras, sin una forma correcta de hacerlo.',sleep:'Conoce tus patrones de descanso sin exigencias.',habit:'Elige qué te apetece registrar, sin rachas ni objetivos obligatorios.',crisis:'Puedes registrar lo ocurrido cuando te sientas con espacio para hacerlo.',cycle:'Tu ciclo, a tu ritmo.'};
export function ModuleOverview({data,kind}:{data:Data;kind:Kind}){
 const records=data.entries.filter(e=>e.kind===kind),today=records.filter(e=>e.date===localDate()),sleep=sleepMinutesForDay(data,localDate());
 return <article className="module-overview panel"><Icon name={kind}/><div><p>{intros[kind]}</p>{kind==='sleep'&&sleep!==null?<strong>{sleepDurationText(sleep)} de descanso anotado hoy</strong>:kind==='habit'?<strong>{today.filter(e=>e.kind==='habit'&&e.completed).length} actividades hechas hoy</strong>:kind!=='mood'&&<strong>{today.length?today.length+' anotaciones hoy':'Aún no has anotado nada hoy'}</strong>}</div></article>;
}
export function DataCenter({data,onSettings}:{data:Data;onSettings:()=>void}){
 const [persistent,setPersistent]=useState<boolean|null>(null);
 useEffect(()=>{void navigator.storage?.persisted?.().then(setPersistent).catch(()=>{});},[]);
 return <section><h1>Mis datos</h1><article className="panel"><h2>Tu espacio te pertenece</h2><p>No se envían registros a ningún servidor. Si borras los datos del sitio o cambias de dispositivo, necesitarás una copia externa.</p><p><strong>Última copia confirmada:</strong> {data.prefs.backupConfirmedOn??'Sin confirmar'}</p><p><strong>Almacenamiento:</strong> {persistent===null?'No se ha podido comprobar':persistent?'Persistente (no sustituye una copia externa)':'El navegador puede liberar espacio'}</p><button className="primary" onClick={onSettings}>Gestionar copias y exportaciones</button></article><article className="panel"><h2>Qué está guardado</h2><ul className="data-counts">{Object.entries(names).map(([k,label])=><li key={k}>{label}<strong>{data.entries.filter(e=>e.kind===k).length}</strong></li>)}<li>Periodos registrados<strong>{data.periods?.length??0}</strong></li><li>Contactos de confianza<strong>{data.contacts.length}</strong></li></ul></article><article className="panel"><h2>Cambiar de móvil o navegador</h2><ol><li>Exporta una copia cifrada en el dispositivo antiguo.</li><li>Guárdala fuera de Kodama y recuerda su contraseña.</li><li>En el nuevo dispositivo, abre Kodama y elige restaurar la copia.</li><li>Comprueba tus registros antes de retirar el dispositivo anterior.</li></ol><small>Compilación: {buildId}</small></article></section>;
}
