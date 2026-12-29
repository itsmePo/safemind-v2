import {type Data,type Entry,localDate,saveEntry,dataSchema} from './model';
import {savePeriod,periodsOn} from './personalization';
import {dayDifference,shiftDay} from './cycle';
export type CycleEntry=Extract<Entry,{kind:'cycle'}>;
export const eventGroups=[
 {id:'period',title:'Menstruación',icon:'🩸',options:['Menstruación registrada'],multi:false},
 {id:'flow',title:'Sangrado',icon:'💧',options:['Sin sangrado','Manchado','Ligero','Moderado','Abundante'],multi:false},
 {id:'mood',title:'Emociones',icon:'😊',options:['Feliz','Tranquilidad','Indiferencia','Tristeza','Ansiedad','Irritabilidad','Apatía','Energía'],multi:true},
 {id:'symptoms',title:'Síntomas',icon:'🌡️',options:['Cólicos','Dolor de cabeza','Hinchazón','Náuseas','Cansancio','Dolor lumbar','Sensibilidad','Sin molestias'],multi:true},
 {id:'discharge',title:'Flujo vaginal',icon:'🌿',options:['Seco','Acuoso','Cremoso','Elástico','Espeso','Otro'],multi:false},
 {id:'pill',title:'Anticonceptivo',icon:'💊',options:['Tomada','Fuera de horario','Olvidada','Descanso programado'],multi:false},
 {id:'intimacy',title:'Sexualidad',icon:'💗',options:['Actividad sexual','Libido alta','Libido baja'],multi:true},
 {id:'ovulation',title:'Prueba de ovulación',icon:'🌱',options:['Negativo','Positivo','Incierto'],multi:false},
 {id:'other',title:'Otros datos',icon:'📝',options:[],multi:true}
] as const;
export type GroupId=typeof eventGroups[number]['id'];
export type Draft={choices:Partial<Record<GroupId,string[]>>;notes:string;temperature:string;pain:string;pillTime:string;medication:string;clots:boolean};
export const initialDraft=():Draft=>({choices:{},notes:'',temperature:'',pain:'',pillTime:'',medication:'',clots:false});
export function hasDraft(d:Draft){return Object.values(d.choices).some(v=>v.length)||!!(d.notes.trim()||d.temperature||d.pain||d.medication.trim()||d.clots);}
// Mark only the chosen day. Adjacent confirmed days form one interval; gaps are never invented.
export function markMenstrualDay(data:Data,day:string,today=localDate()):Data{
 if(day>today)throw Error('No puedes registrar menstruación en una fecha futura.');
 if(periodsOn(data,day,today).length)return data;
 const periods=data.periods??[],before=periods.find(p=>p.end===shiftDay(day,-1)),after=periods.find(p=>p.start===shiftDay(day,1));
 const notes=[before?.notes,after?.notes].filter(Boolean).join('\n\n');
 if(notes.length>8000)throw Error('Los periodos vecinos tienen notas largas. Corrige el intervalo en el historial sin perder las notas.');
 const next={id:before?.id??after?.id??crypto.randomUUID(),start:before?.start??day,end:after?after.end:day,notes};
 return savePeriod({...data,periods:periods.filter(p=>p.id!==before?.id&&p.id!==after?.id)},next,today);
}
export function saveCycleEvent(data:Data,day:string,draft:Draft,today=localDate()):Data{
 if(day>today||!hasDraft(draft))throw Error('Selecciona una fecha registrada y al menos un dato.');
 const choices=draft.choices,selected=(id:GroupId)=>choices[id]?.[0],flow=selected('flow'),period=selected('period'),pill=selected('pill');
 let next=data;
 if(period==='Menstruación registrada'){
   next=markMenstrualDay(next,day,today);
 }else if(period==='Inicio del periodo'){
   if(periodsOn(data,day,today).length)throw Error('Ya hay un periodo registrado en esa fecha.');
   next=savePeriod(next,{id:crypto.randomUUID(),start:day,notes:''},today);
 }else if(period==='Fin del periodo'){
   const active=(data.periods??[]).find(p=>!p.end&&p.start<=day);
   if(!active)throw Error('No hay un periodo abierto para finalizar en esa fecha.');
   next=savePeriod(next,{...active,end:day},today);
 }
 const intimacy=choices.intimacy??[];
 const ordinary=Object.entries(choices).some(([k,v])=>k!=='period'&&k!=='pill'&&v.length)||draft.notes.trim()||draft.temperature||draft.pain||draft.medication.trim()||draft.clots;
 if(ordinary){
  const entry:CycleEntry={id:crypto.randomUUID(),kind:'cycle',date:day,title:'Registro menstrual',notes:draft.notes.trim(),createdAt:new Date().toISOString(),symptoms:choices.symptoms,cycleMood:choices.mood,flow:flow&&flow!=='Sin sangrado'?flow as CycleEntry['flow']:undefined,bleedingAbsent:flow==='Sin sangrado'||undefined,coagulos:draft.clots||undefined,discharge:selected('discharge') as CycleEntry['discharge'],ovulationTest:selected('ovulation') as CycleEntry['ovulationTest'],sexualActivity:intimacy.includes('Actividad sexual')?'Sí':undefined,libido:intimacy.includes('Libido alta')?'Alta':intimacy.includes('Libido baja')?'Baja':undefined,temperature:draft.temperature===''?undefined:Number(draft.temperature),pain:draft.pain===''?undefined:Number(draft.pain),contraception:draft.medication.trim()||undefined};
  next=saveEntry(next,entry,today);
 }
 if(pill){
  const prior=next.entries.filter((e):e is CycleEntry=>e.kind==='cycle'&&e.date===day&&!!e.pillStatus).sort((a,b)=>b.createdAt.localeCompare(a.createdAt))[0];
  const entry:CycleEntry={...(prior??{id:crypto.randomUUID(),kind:'cycle',date:day,title:'Anticonceptivo oral',notes:'',createdAt:new Date().toISOString()}),pillStatus:pill as CycleEntry['pillStatus'],pillTime:pill==='Tomada'||pill==='Fuera de horario'?(draft.pillTime||(prior?.pillStatus===pill?prior?.pillTime:undefined)):undefined,pillName:prior?.pillName??data.prefs.pillPlan?.name};
  next=saveEntry(next,entry,today);
 }
 return dataSchema.parse(next);
}
export function pillDay(data:Data,day=localDate()){
 const plan=data.prefs.pillPlan;
 const recorded=data.entries.filter((e):e is CycleEntry=>e.kind==='cycle'&&e.date===day&&!!e.pillStatus).sort((a,b)=>b.createdAt.localeCompare(a.createdAt))[0];
 const index=plan?.start&&plan.activeDays&&plan.restDays!==undefined&&day>=plan.start?dayDifference(plan.start,day)%(plan.activeDays+plan.restDays)+1:null;
 return {recorded,index,rest:index!==null&&index>(plan?.activeDays??0)};
}
export function pillDue(data:Data,now:Date){
 const plan=data.prefs.pillPlan;
 if(!data.prefs.modules.includes('cycle')||!plan?.enabled||!plan.reminder)return false;
 const day=pillDay(data,localDate(now));
 return !day.recorded&&!day.rest&&String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0')>=plan.time;
}
