import {type Data,type Entry,type Kind,names,localDate} from './model';
import {selectEntries} from './records';
export type ReportOptions={start:string;end:string;modules:Kind[];includeNotes:boolean;includeDetails:boolean};
export const reportHeaders=['Fecha','Módulo','Título','Medición','Etiquetas','Síntomas','Desencadenantes','Estrategias','Notas'];
export function measurement(entry:Entry):string {
  switch(entry.kind){
    case 'mood':return entry.rating===undefined?'':`Estado: ${entry.rating}/5`;
    case 'crisis':return [entry.intensity===undefined?'':`Intensidad: ${entry.intensity}/10`,entry.durationSeconds!==undefined?`Duración: ${entry.durationSeconds} s`:entry.duration!==undefined?`Duración: ${entry.duration} min`:''].filter(Boolean).join(' · ');
    case 'cycle':return entry.flow??'';
    case 'sleep':return entry.minutes===undefined?'':`${entry.minutes} min`+(entry.sleepInterval?' · '+entry.sleepInterval.start+' – '+entry.sleepInterval.end:'');
    case 'habit':return entry.completed?'Hecho':'Sin completar';
    default:return '';
  }
}
export function reportRows(data:Data,options:ReportOptions):string[][] {
  const rows=selectEntries(data,options.start,options.end,options.modules).map(entry=>[
    entry.date,names[entry.kind],entry.title,measurement(entry),
    ...(options.includeDetails?[entry.tags,entry.symptoms,entry.triggers,entry.strategies].map(items=>items?.join('; ')??''):['','','','']),
    [options.includeNotes?entry.notes:'',options.includeDetails&&entry.kind==='cycle'?[entry.bleedingAbsent?'Sin sangrado':'',entry.coagulos?'Coágulos':'',entry.discharge?'Flujo vaginal: '+entry.discharge:'',entry.cycleMood?.length?'Emociones: '+entry.cycleMood.join(', '):'',entry.pain!==undefined?'Dolor: '+entry.pain+'/10':'',entry.libido?'Libido: '+entry.libido:'',entry.pillStatus?'Anticonceptivo: '+entry.pillStatus+(entry.pillTime?' '+entry.pillTime:'')+(entry.pillName?' '+entry.pillName:''):'',entry.temperature!==undefined?'Temperatura: '+entry.temperature+' °C':'',entry.ovulationTest&&entry.ovulationTest!=='Sin registrar'?'Prueba de ovulación: '+entry.ovulationTest:'',entry.sexualActivity&&entry.sexualActivity!=='Sin registrar'?'Actividad sexual: '+entry.sexualActivity:'',entry.contraception?'Anticoncepción: '+entry.contraception:''].filter(Boolean).join(' · '):''].filter(Boolean).join(' · ')
  ]);
  if(options.modules.includes('cycle'))for(const p of data.periods??[]){const end=p.end??localDate();if(p.start<=options.end&&end>=options.start){const from=p.start<options.start?options.start:p.start,to=end>options.end?options.end:end;rows.push([from,names.cycle,'Periodo registrado','Tramo seleccionado: '+from+' — '+to+(p.end?'':' (sin fecha final)'),'','','','',options.includeNotes?p.notes:'']);}}
  return rows.sort((a,b)=>a[0]!.localeCompare(b[0]!));
}
export function escapeCsv(value:string):string {
  // Neutraliza fórmulas en lectores de hojas de cálculo. El prefijo se añade solo a valores de riesgo.
  const safe=/^[\s\uFEFF]*[=+\-@]|^[\t\r\n]/u.test(value)?"'"+value:value;
  return '"'+safe.replace(/"/g,'""')+'"';
}
export function reportCsv(rows:string[][]):string {
  return '\uFEFF'+[reportHeaders,...rows].map(row=>row.map(escapeCsv).join(',')).join('\r\n');
}
