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
/** Remove only the selected day; split a confirmed range without inventing days or duplicating notes. */
export function unmarkMenstrualDay(data:Data,day:string,today=localDate()):Data{
 if(day>today)throw Error('No puedes modificar una fecha futura.');
 const p=periodsOn(data,day,today)[0];if(!p)return data;
 const next=(data.periods??[]).filter(x=>x.id!==p.id);
 const before=p.start<day,after=(p.end??today)>day;
 if(before)next.push({...p,end:shiftDay(day,-1)});
 if(after)next.push({...p,id:before?crypto.randomUUID():p.id,start:shiftDay(day,1),notes:before?'':p.notes});
 return dataSchema.parse({...data,periods:next});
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

// The existing visual categories are also the editor. Only explicitly changed
// categories are replaced; imported/older fields and other categories survive.
export function draftFromCycle(e:CycleEntry):Draft{
 const choices:Draft['choices']={};
 if(e.bleedingAbsent)choices.flow=['Sin sangrado'];else if(e.flow&&e.flow!=='Sin especificar')choices.flow=[e.flow];
 if(e.symptoms?.length)choices.symptoms=e.symptoms;
 if(e.cycleMood?.length)choices.mood=e.cycleMood;
 if(e.discharge)choices.discharge=[e.discharge];
 if(e.pillStatus)choices.pill=[e.pillStatus];
 if(e.ovulationTest&&e.ovulationTest!=='Sin registrar')choices.ovulation=[e.ovulationTest];
 const intimacy=[...(e.sexualActivity==='Sí'?['Actividad sexual']:[]),...(e.libido==='Alta'?['Libido alta']:e.libido==='Baja'?['Libido baja']:[])];if(intimacy.length)choices.intimacy=intimacy;
 return {choices,notes:e.notes,temperature:e.temperature===undefined?'':String(e.temperature),pain:e.pain===undefined?'':String(e.pain),pillTime:e.pillTime??'',medication:e.contraception??'',clots:!!e.coagulos};
}
export function editCycleEvent(data:Data,entry:CycleEntry,day:string,draft:Draft,changed:readonly GroupId[],today=localDate()):Data{
 const e={...entry,date:day},first=(k:GroupId)=>draft.choices[k]?.[0],includes=(k:GroupId,v:string)=>draft.choices[k]?.includes(v);
 for(const group of changed)switch(group){
 case 'flow':e.flow=first('flow')==='Sin sangrado'?undefined:first('flow') as CycleEntry['flow'];e.bleedingAbsent=first('flow')==='Sin sangrado'||undefined;e.coagulos=draft.clots||undefined;break;
 case 'mood':e.cycleMood=draft.choices.mood;break;
 case 'symptoms':e.symptoms=draft.choices.symptoms;e.pain=draft.pain===''?undefined:Number(draft.pain);break;
 case 'discharge':e.discharge=first('discharge') as CycleEntry['discharge'];break;
 case 'pill':e.pillStatus=first('pill') as CycleEntry['pillStatus'];e.pillTime=(e.pillStatus==='Tomada'||e.pillStatus==='Fuera de horario')?draft.pillTime||undefined:undefined;break;
 case 'intimacy':e.sexualActivity=includes('intimacy','Actividad sexual')?'Sí':entry.sexualActivity==='No'?'No':undefined;e.libido=includes('intimacy','Libido alta')?'Alta':includes('intimacy','Libido baja')?'Baja':undefined;break;
 case 'ovulation':e.ovulationTest=first('ovulation') as CycleEntry['ovulationTest'];break;
 case 'other':e.notes=draft.notes;e.temperature=draft.temperature===''?undefined:Number(draft.temperature);e.contraception=draft.medication.trim()||undefined;break;
 }
 if(e.pillStatus&&data.entries.some(other=>other.id!==e.id&&other.kind==='cycle'&&other.date===day&&other.pillStatus))throw Error('Ya hay una toma registrada ese día. Corrige esa toma sin duplicarla.');
 return saveEntry(data,e,today);
}
export function cycleEditGroups(e:CycleEntry):GroupId[]{
 const d=draftFromCycle(e);const groups=Object.keys(d.choices) as GroupId[];
 if((d.clots||e.flow==='Sin especificar')&&!groups.includes('flow'))groups.push('flow');
 if(d.pain&&!groups.includes('symptoms'))groups.push('symptoms');
 if(d.notes||d.temperature||d.medication||!groups.length)groups.push('other');
 return groups;
}
