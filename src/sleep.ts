import {localDate,type Data} from './model';
import {shiftDate} from './records';
export type SleepInterval={start:string;end:string};
const time=/^(?:[01]\d|2[0-3]):[0-5]\d$/;
/** The record belongs to the date of awakening; overnight start is the previous day. */
export function sleepInterval(day:string,start:string,end:string,now=new Date()){
 if(!time.test(start)||!time.test(end))throw Error('Indica las dos horas.');
 if(start===end)throw Error('Las horas de inicio y fin no pueden ser iguales.');
 const startDay=start>end?shiftDate(day,-1):day;
 const began=new Date(startDay+'T'+start+':00'),finished=new Date(day+'T'+end+':00');
 const asTime=(d:Date)=>String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
 if(!Number.isFinite(began.getTime())||!Number.isFinite(finished.getTime())||localDate(began)!==startDay||asTime(began)!==start||localDate(finished)!==day||asTime(finished)!==end)throw Error('Revisa las horas: ese horario no existe en la fecha indicada.');
 if(finished>now)throw Error('La hora de despertar aún no ha llegado.');
 const minutes=Math.round((finished.getTime()-began.getTime())/60000);
 if(minutes<=0||minutes>1440)throw Error('Revisa el intervalo de descanso (hasta 24 horas).');
 return {minutes,startDay,overnight:startDay!==day};
}
export function sleepMinutesForDay(data:Data,day:string):number|null{
 const values=data.entries.flatMap(e=>e.kind==='sleep'&&e.date===day&&e.minutes!==undefined?[e.minutes]:[]);
 return values.length?values.reduce((sum,n)=>sum+n,0):null;
}
export function sleepDurationText(minutes:number){
 const h=Math.floor(minutes/60),m=minutes%60;
 return h?h+' h'+(m?' '+m+' min':''):m+' min';
}
