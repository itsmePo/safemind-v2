import {type Data,localDate} from './model';
import {cycleHistory,periodWindow,periodsOn} from './personalization';
export const cycleSymptoms=[['🌧️','Cólicos'],['💧','Hinchazón'],['🌙','Cansancio'],['🤕','Dolor de cabeza'],['🌿','Sensibilidad'],['💭','Cambios de ánimo'],['🫧','Náuseas'],['🩹','Dolor lumbar']] as const;
export function shiftDay(day:string,n:number){const d=new Date(day+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
export function dayDifference(a:string,b:string){return Math.round((Date.parse(b+'T12:00:00Z')-Date.parse(a+'T12:00:00Z'))/86400000);}
export function cycleOverview(data:Data,today=localDate()){
 const history=cycleHistory(data),last=history[0]?.period,range=(data.prefs.cycleMode&&data.prefs.cycleMode!=='regular'||data.prefs.pillPlan?.enabled)?null:periodWindow(data,today);
 const lengths=history.flatMap(h=>h.cycleDays===null?[]:[h.cycleDays]),bleeding=history.flatMap(h=>h.bleedingDays===null?[]:[h.bleedingDays]);
 const avg=(ns:number[])=>ns.length?Math.round(ns.reduce((a,b)=>a+b,0)/ns.length*10)/10:null;
 const predicted=range&&today<=range.end?range:null;
 const ovulation=predicted?{start:shiftDay(predicted.start,-16),end:shiftDay(predicted.end,-12)}:null;
 const fertile=ovulation?{start:shiftDay(ovulation.start,-7),end:shiftDay(ovulation.end,1)}:null;
 const late=range&&today>range.end?dayDifference(range.end,today):0;
 return {history,last,range,predicted,ovulation,fertile,late,active:periodsOn(data,today,today).length>0,cycleDay:last&&last.start<=today?dayDifference(last.start,today)+1:null,average:avg(lengths),bleedingAverage:avg(bleeding),min:lengths.length?Math.min(...lengths):null,max:lengths.length?Math.max(...lengths):null,count:lengths.length};
}
export function cycleAlert(data:Data,today=localDate()){
 if(!data.prefs.cycleReminder||!data.prefs.modules.includes('cycle'))return null;
 const c=cycleOverview(data,today);if(c.active||!c.range)return null;
 if(c.late)return 'Tu periodo está fuera del intervalo habitual registrado.';
 if(today>=shiftDay(c.range.start,-(data.prefs.cycleLead??3)))return 'Tu periodo podría acercarse.';
 return null;
}
export function cycleMark(data:Data,day:string,today=localDate(),overview=cycleOverview(data,today)){
 if(periodsOn(data,day,today).length)return 'period';
 if(!data.prefs.cycleReminder)return null;
 const inRange=(r:{start:string;end:string}|null)=>!!r&&day>=r.start&&day<=r.end;
 if(inRange(overview.predicted))return 'expected';
 if(data.prefs.cycleFertility&&inRange(overview.ovulation))return 'ovulation';
 if(data.prefs.cycleFertility&&inRange(overview.fertile))return 'fertile';
 return null;
}
export function cycleAssociations(data:Data,today=localDate()){
 const period=(day:string)=>periodsOn(data,day,today).length>0;
 const known=data.entries.filter(e=>e.date<=today&&(data.periods??[]).some(p=>p.start<=e.date));
 return [true,false].map(during=>{
  const rows=known.filter(e=>period(e.date)===during);
  const mood=rows.flatMap(e=>e.kind==='mood'&&e.rating!==undefined?[e.rating]:[]);
  const sleep=rows.flatMap(e=>e.kind==='sleep'&&e.minutes!==undefined?[e.minutes]:[]);
  const avg=(ns:number[])=>ns.length?Math.round(ns.reduce((a,b)=>a+b,0)/ns.length*10)/10:null;
  return {during,mood:avg(mood),moodCount:mood.length,sleep:avg(sleep),sleepCount:sleep.length,crises:rows.filter(e=>e.kind==='crisis').length,days:new Set(rows.map(e=>e.date)).size};
 });
}
