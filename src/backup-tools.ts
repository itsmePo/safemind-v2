import {type Data,localDate} from './model';
import {dayDifference} from './cycle';
export function backupDue(data:Data,today=localDate()){
 const cadence=data.prefs.backupReminder;
 if(!cadence||cadence==='off')return false;
 const last=data.prefs.backupConfirmedOn;
 return !last||dayDifference(last,today)>=Number(cadence);
}
export function downloadLocal(file:File){const url=URL.createObjectURL(file),a=document.createElement('a');a.href=url;a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}
export async function requestPersistence(){try{return await navigator.storage?.persisted?.()||await navigator.storage?.persist?.()||false;}catch{return false;}}
