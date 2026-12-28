import {useState} from 'react';
import {type Data,localDate} from './model';
import {calendarDays,calendarNavigate} from './records';
import {cycleOverview,cycleMark,cycleAssociations,dayDifference} from './cycle';
import {reportRows,reportCsv} from './reports';
import {downloadLocal} from './backup-tools';
const labels={period:'Periodo registrado',expected:'Próximo periodo estimado',ovulation:'Posible ovulación',fertile:'Posible ventana fértil'};
const dateText=(day:string)=>new Date(day+'T12:00:00').toLocaleDateString('es-ES',{day:'numeric',month:'short'});
const rangeText=(r:{start:string;end:string})=>dateText(r.start)+(r.start===r.end?'':' – '+dateText(r.end));
export function CyclePanel({data,busy,save}:{data:Data;busy:boolean;save:(d:Data)=>Promise<boolean>}){
 const today=localDate(),[month,setMonth]=useState(today),[selected,setSelected]=useState(today),[status,setStatus]=useState(''),[exporting,setExporting]=useState(false);
 const c=cycleOverview(data,today),days=calendarDays(month,'month'),mark=cycleMark(data,selected,today,c);
 const associations=cycleAssociations(data,today),fertility=!!data.prefs.cycleFertility,enabled=!!data.prefs.cycleReminder;
 function preference(patch:Partial<Data['prefs']>){void save({...data,prefs:{...data.prefs,...patch}});}
 async function report(format:'pdf'|'csv'){
  if(!confirm('El informe menstrual contiene datos de salud sin cifrar. ¿Quieres guardarlo fuera de Kodama?'))return;
  setExporting(true);setStatus('');
  try{const first=[...(data.periods??[]).map(p=>p.start),...data.entries.filter(e=>e.kind==='cycle').map(e=>e.date),today].sort()[0]!;
    const options={start:first,end:today,modules:['cycle' as const],includeDetails:true,includeNotes:true},rows=reportRows(data,options);
    const blob=format==='pdf'?await (await import('./pdf-report')).makePdf(rows,options):new Blob([reportCsv(rows)],{type:'text/csv;charset=utf-8'});
    downloadLocal(new File([blob],'kodama-ciclo-'+today+'.'+format,{type:blob.type}));setStatus('Informe solicitado. Comprueba el archivo descargado.');
  }catch{setStatus('No se pudo preparar el informe.');}finally{setExporting(false);}
 }
 return <section className="panel cycle-panel"><h2>Tu ciclo</h2>
  {c.active?<p className="cycle-highlight">Periodo registrado en curso · Día {c.cycleDay}</p>:c.cycleDay&&<p>Día {c.cycleDay} desde el último inicio registrado.</p>}
  {enabled&&c.range&&!c.active&&<div className="cycle-highlight">{c.late>0?<><strong>{c.late} {c.late===1?'día':'días'} fuera del intervalo habitual</strong><small>La fecha es orientativa; no confirma ningún problema ni embarazo.</small></>:<><strong>{today<c.range.start?'Podría empezar en '+dayDifference(today,c.range.start)+' días':'Podría empezar en estos días'}</strong><small>{rangeText(c.range)}</small></>}</div>}
  {enabled&&!c.range&&!c.active&&<p>No hay suficientes ciclos comparables para estimar la próxima fecha. Puedes seguir registrando sin predicciones.</p>}
  <div className="toolbar"><button aria-label="Mes menstrual anterior" onClick={()=>setMonth(calendarNavigate(month,'month',-1))}>‹</button><strong>{new Date(month+'T12:00:00').toLocaleDateString('es-ES',{month:'long',year:'numeric'})}</strong><button aria-label="Mes menstrual siguiente" onClick={()=>setMonth(calendarNavigate(month,'month',1))}>›</button></div>
  <div className="calendar-grid" aria-label="Calendario menstrual">{['L','M','X','J','V','S','D'].map((d,i)=><span className="weekday" key={i}>{d}</span>)}{days.map(day=>{const type=cycleMark(data,day,today,c);return <button key={day} className={'calendar-day cycle-day '+(month.slice(0,7)!==day.slice(0,7)?'outside':'')} data-cycle={type??undefined} aria-pressed={day===selected} aria-label={dateText(day)+(type?' · '+labels[type]:'')} onClick={()=>setSelected(day)}>{Number(day.slice(-2))}{type&&<span className="cycle-mark" aria-hidden="true">{type==='period'?'●':type==='expected'?'◌':type==='ovulation'?'◇':'·'}</span>}</button>})}</div>
  <div className="cycle-legend">{Object.entries(labels).filter(([k])=>k==='period'||enabled&&(k==='expected'||fertility)).map(([k,v])=><span key={k}><i data-cycle={k}/>{v}</span>)}</div>
  <p>{dateText(selected)}: {mark?labels[mark]:'Sin marca de ciclo'}</p>
  <label className="check"><input type="checkbox" checked={enabled} disabled={busy} onChange={e=>preference({cycleReminder:e.target.checked})}/>Mostrar intervalo orientativo en mi espacio</label>
  {enabled&&<label>Antelación del aviso<select value={data.prefs.cycleLead??3} disabled={busy} onChange={e=>preference({cycleLead:Number(e.target.value)})}>{[0,1,2,3,5,7].map(n=><option key={n} value={n}>{n} días</option>)}</select></label>}
  {enabled&&<label className="check"><input type="checkbox" checked={fertility} disabled={busy} onChange={e=>preference({cycleFertility:e.target.checked})}/>Mostrar posibles fases y fertilidad (opcional)</label>}
  {enabled&&fertility&&<div><p><strong>Estimaciones de fase</strong></p>{c.ovulation&&c.fertile?<><p>Posible ovulación: {rangeText(c.ovulation)}. Posible ventana fértil: {rangeText(c.fertile)}.</p><p>{c.active?'Fase menstrual registrada.':c.last&&today<c.ovulation.start?'Antes de la posible ovulación (fase folicular orientativa).':today<=c.ovulation.end?'Intervalo de posible ovulación.':'Después de la posible ovulación (fase lútea orientativa).'}</p></>:<p>No se estima la fase ni la fertilidad sin fechas comparables.</p>}<small>El calendario no confirma ovulación, fertilidad ni días seguros. No lo utilices para evitar un embarazo ni para tomar decisiones médicas. Las estimaciones se ocultan si no hay suficiente regularidad.</small></div>}
  <details><summary>Estadísticas de mis ciclos</summary><p>{c.count} intervalos completos · Media: {c.average??'—'} días · Rango: {c.min??'—'}–{c.max??'—'} días.</p><p>Duración media de periodos cerrados: {c.bleedingAverage??'—'} días.</p></details>
  <details><summary>Mi ciclo y mi bienestar</summary>{associations.map(a=><div key={String(a.during)} className="panel"><strong>{a.during?'Durante periodos registrados':'Fuera de periodos registrados'}</strong><small>Ánimo medio: {a.mood??'—'}/5 ({a.moodCount} registros)</small><small>Sueño medio: {a.sleep??'—'} min ({a.sleepCount} registros)</small><small>Crisis registradas: {a.crises} · Días con registros: {a.days}</small></div>)}<p>Solo compara lo que has anotado, no mide causalidad. Los días sin registros o periodos no anotados pueden alterar la comparación.</p></details>
  <details><summary>Exportar informe menstrual</summary><p>Incluye los datos íntimos registrados; archivo sin cifrar.</p><div className="toolbar"><button disabled={busy||exporting} onClick={()=>void report('pdf')}>Informe menstrual PDF</button><button disabled={busy||exporting} onClick={()=>void report('csv')}>Informe menstrual CSV</button></div>{status&&<p role="status">{status}</p>}</details>
 </section>;
}
