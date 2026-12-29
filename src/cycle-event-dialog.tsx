import {useEffect,useRef,useState} from 'react';
import {type Data,localDate,removeEntry} from './model';
import {periodsOn} from './personalization';
import {EntryDetails} from './features';
import {cycleMark} from './cycle';
import {parseLabels} from './records';
import {eventGroups,initialDraft,hasDraft,saveCycleEvent,pillDay,type Draft,type GroupId,type CycleEntry,draftFromCycle,editCycleEvent,cycleEditGroups} from './cycle-events';
type Props={data:Data;day:string;start:'day'|'choose'|'pill';edit?:CycleEntry;busy:boolean;save:(d:Data)=>Promise<boolean>;close:()=>void};
const estimates={expected:'Próximo periodo estimado',ovulation:'Posible ovulación',fertile:'Posible ventana fértil',period:'Periodo registrado'};
export function CycleEventDialog({data,day:originalDay,start,edit,busy,save,close}:Props){
 const [editing,setEditing]=useState<CycleEntry|undefined>(edit),[day,setDay]=useState(originalDay),[editDate,setEditDate]=useState(!!edit&&originalDay>localDate()),[metaDirty,setMetaDirty]=useState(false);
 const firstGroup=edit?cycleEditGroups(edit)[0]:'flow';
 const ref=useRef<HTMLDialogElement>(null),pending=useRef(false),[step,setStep]=useState<'day'|'choose'|'detail'>(edit&&(start==='pill'||cycleEditGroups(edit).length===1)?'detail':start==='pill'?'detail':start),[group,setGroup]=useState<GroupId>(start==='pill'?'pill':firstGroup??'flow'),[draft,setDraft]=useState(()=>edit?draftFromCycle(edit):initialDraft()),[changed,setChanged]=useState<GroupId[]>([]),[error,setError]=useState('');
 const today=localDate(),future=day>today,current=eventGroups.find(g=>g.id===group)!,entries=data.entries.filter((e):e is CycleEntry=>e.kind==='cycle'&&e.date===day),period=periodsOn(data,day),valid=editing?true:hasDraft(draft),recordedPill=pillDay(data,day).recorded,mark=cycleMark(data,day,today);
 const shownStep=future&&!editing?'day':step;
 function openEdit(e:CycleEntry){setEditing(e);setMetaDirty(false);setEditDate(e.date>today);setDraft(draftFromCycle(e));setChanged([]);const groups=cycleEditGroups(e);setGroup(groups[0]??'other');setStep(groups.length===1?'detail':'choose');setError('');}
 useEffect(()=>{const dialog=ref.current,origin=document.activeElement instanceof HTMLElement?document.activeElement:null;if(dialog&&!dialog.open)dialog.showModal();return()=>{if(dialog?.open)dialog.close();requestAnimationFrame(()=>{if(!document.querySelector('dialog[open]')){if(origin?.isConnected&&origin!==document.body)origin.focus();else document.querySelector<HTMLElement>('#primary-nav .nav-add')?.focus();}});};},[]);
 function patch(v:Partial<Draft>){setChanged(old=>old.includes(group)?old:[...old,group]);setDraft(d=>({...d,...v}));setError('');}
 function toggle(value:string){
  const old=draft.choices[group]??[];
  const values=!current.multi?(editing&&old.includes(value)?[]:[value]):old.includes(value)?old.filter(x=>x!==value):value==='Sin molestias'?['Sin molestias']:value.startsWith('Libido')?[...old.filter(x=>!x.startsWith('Libido')&&x!=='Sin molestias'),value]:[...old.filter(x=>x!=='Sin molestias'),value];
  patch({choices:{...draft.choices,[group]:values},...(group==='pill'&&value!=='Tomada'&&value!=='Fuera de horario'?{pillTime:''}:{})});
 }
 async function finish(next=draft){
  if(busy||pending.current||future)return;
  pending.current=true;setError('');
  try{if(await save(editing?editCycleEvent(data,editing,day,next,changed,today):saveCycleEvent(data,day,next,today)))close();else setError('No se pudo guardar. Vuelve a intentarlo; los datos seleccionados siguen aquí.');}
  catch(e){setError(e instanceof Error&&e.message.length<160?e.message:'Revisa los valores. No se ha guardado ningún cambio.');}
  finally{pending.current=false;}
 }
 function dismiss(){if(!busy&&!pending.current&&((editing?changed.length===0&&!metaDirty&&day===originalDay:!valid)||confirm('¿Salir sin guardar los datos seleccionados?')))close();}
 function choose(id:GroupId){
  if((future&&!editing)||busy)return;
  if(id==='period'){if(!period.length)void finish({...draft,choices:{...draft.choices,period:['Menstruación registrada']}});return;}
  setGroup(id);setStep('detail');setError('');
 }
 const taken=draft.choices.pill?.[0]==='Tomada'||draft.choices.pill?.[0]==='Fuera de horario';
 return <dialog ref={ref} className="cycle-dialog cycle-quick-dialog" aria-labelledby="cycle-dialog-heading" data-day={day} onCancel={e=>{e.preventDefault();dismiss();}}>
 <div className="cycle-dialog-head">{shownStep!=='day'&&<button type="button" aria-label="Volver al paso anterior" disabled={busy} onClick={()=>{if(shownStep==='detail')setStep('choose');else if(editing)dismiss();else setStep('day');}}>‹</button>}<h2 id="cycle-dialog-heading">{shownStep==='day'?'Tu día':shownStep==='choose'?(editing?'Editar registro':'Añadir evento'):current.title}</h2><button type="button" aria-label="Cerrar registro menstrual" disabled={busy} onClick={dismiss}>×</button></div>
 <p className="cycle-dialog-date">{new Date(day+'T12:00:00').toLocaleDateString('es-ES',{dateStyle:'long'})}</p>{editing&&<><button className="text-button" onClick={()=>setEditDate(v=>!v)}>{editDate?'Ocultar fecha':'Cambiar fecha'}</button>{editDate&&<label>Fecha<input type="date" max={today} value={day} onChange={e=>{if(e.target.value)setDay(e.target.value)}}/></label>}</>}
 {shownStep==='day'&&<><div className="cycle-day-list">{future&&<div className="cycle-future-note"><strong>{mark&&mark!=='period'?estimates[mark]:'Fecha futura'}</strong><p>Solo consulta. Podrás registrar lo que ocurra cuando llegue ese día.</p></div>}{period.length>0&&<article className="cycle-highlight">Menstruación registrada</article>}{entries.map(e=><button className="cycle-logged-event cycle-edit-row" key={e.id} onClick={()=>openEdit(e)}><span><strong>{e.title}</strong><EntryDetails entry={e}/></span><span aria-hidden="true">›</span></button>)}{!future&&!entries.length&&!period.length&&<p>No has anotado nada para este día.</p>}</div>
 {!future&&<div className="cycle-dialog-actions">{!period.length&&<button disabled={busy} onClick={()=>choose('period')}>Marcar menstruación</button>}<button className="primary cycle-full" disabled={busy} onClick={()=>setStep('choose')}>Añadir evento</button>{recordedPill&&<button disabled={busy} className="text-button" onClick={()=>openEdit(recordedPill)}>Corregir toma</button>}</div>}</>}
 {shownStep==='choose'&&<><div className="cycle-event-grid">{eventGroups.filter(g=>!editing||g.id!=='period').map(g=><button type="button" key={g.id} disabled={busy||g.id==='period'&&period.length>0} onClick={()=>choose(g.id)} aria-label={g.id==='period'?(period.length?'Menstruación registrada':'Marcar menstruación'):g.title}><span aria-hidden="true">{g.icon}</span><small>{g.id==='period'?(period.length?'Menstruación registrada':'Marcar menstruación'):g.title}</small>{draft.choices[g.id]?.length?<span className="cycle-check" aria-label="Con datos">✓</span>:null}</button>)}</div>{valid&&<button className="primary cycle-full" disabled={busy||future} onClick={()=>void finish()}>Guardar registro</button>}</>}
 {shownStep==='detail'&&<>{group==='pill'&&recordedPill&&!editing&&<p className="cycle-existing">Registrado: <strong>{recordedPill.pillStatus}</strong>{recordedPill.pillTime?' · '+recordedPill.pillTime:''}</p>}
 <div className="cycle-option-grid">{[...new Set([...current.options,...(draft.choices[group]??[])])].map(value=><button type="button" key={value} aria-pressed={draft.choices[group]?.includes(value)??false} onClick={()=>toggle(value)}>{value}</button>)}</div>
 {editing&&group!=='other'&&<button className="text-button" onClick={()=>patch({choices:{...draft.choices,[group]:[]},...(group==='flow'?{clots:false}:group==='pill'?{pillTime:''}:group==='symptoms'?{pain:''}:{})})}>Quitar este dato</button>}{group==='flow'&&<label className="check"><input type="checkbox" checked={draft.clots} onChange={e=>patch({clots:e.target.checked})}/>Coágulos</label>}
 {group==='symptoms'&&<details><summary>Intensidad del dolor</summary><label>Dolor (0–10)<input type="number" min="0" max="10" value={draft.pain} onChange={e=>patch({pain:e.target.value})}/></label></details>}
 {group==='pill'&&taken&&<details><summary>Añadir hora de toma</summary><label>Hora real de toma<input type="time" value={draft.pillTime} onChange={e=>patch({pillTime:e.target.value})}/></label></details>}
 {group==='other'&&<><label>Temperatura basal (°C)<input type="number" min="30" max="45" step=".01" value={draft.temperature} onChange={e=>patch({temperature:e.target.value})}/></label><label>Medicación o tratamiento<input maxLength={120} value={draft.medication} onChange={e=>patch({medication:e.target.value})}/></label><label>Observaciones<textarea maxLength={8000} value={draft.notes} onChange={e=>patch({notes:e.target.value})}/></label></>}
 <div className="cycle-dialog-actions"><button className="primary" disabled={busy||!valid||future} onClick={()=>void finish()}>Guardar registro</button><button disabled={busy} onClick={()=>setStep('choose')}>{editing?'Editar otro dato':'Añadir otro dato'}</button></div></>}
 {editing&&<details><summary>Detalles del registro</summary><label>Título<input maxLength={120} value={editing.title} onChange={e=>{setMetaDirty(true);setEditing({...editing,title:e.target.value||'Registro menstrual'});}}/></label>{editing.pillStatus&&<label>Nombre del anticonceptivo<input maxLength={120} value={editing.pillName??''} onChange={e=>{setMetaDirty(true);setEditing({...editing,pillName:e.target.value||undefined});}}/></label>}{(['tags','triggers','strategies'] as const).map(f=><label key={f}>{{tags:'Etiquetas',triggers:'Desencadenantes',strategies:'Estrategias'}[f]}<input maxLength={1000} defaultValue={editing[f]?.join(', ')} onBlur={e=>{const values=parseLabels(e.target.value);if(JSON.stringify(values)!==JSON.stringify(editing[f]??[])){setMetaDirty(true);setEditing({...editing,[f]:values});}}}/></label>)}</details>}{editing&&<button className="text-button delete-record" disabled={busy} onClick={async()=>{if(confirm('¿Eliminar este registro completo?')){if(await save(removeEntry(data,editing.id)))close();else setError('No se pudo eliminar el registro.');}}}>Eliminar registro</button>}{error&&<p className="cycle-save-error" role="alert">{error}</p>}</dialog>;
}
