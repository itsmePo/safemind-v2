import {CyclePanel} from './cycle-panel';
import {cycleOverview} from './cycle';
import {CalmLibrary} from './calm-library';
import {Icon} from './home';
import {RecordModal,confirmDiscard} from './record-dialog';
import {useEffect,useState} from 'react';
import {type Data,type Kind,type Period,type Shortcut,kinds,names,shortcutKinds,localDate,dataSchema} from './model';
import {cycleHistory,periodWindow,defaultCalm,favoriteModules,getCalm,moveModule,removePeriod,savePeriod,shortcutNames,visibleShortcuts} from './personalization';
type Save=(next:Data)=>Promise<boolean>;
const toolNames={breathing:'Respiración suave',grounding:'Anclaje sensorial',quiet:'Espacio tranquilo'};
const toolDescriptions={breathing:'Respira a tu ritmo, sin forzar.',grounding:'Vuelve poco a poco al presente.',quiet:'Un momento sin tareas ni obligaciones.'};
const toolIcons={breathing:'air',grounding:'grounding',quiet:'moon'};
const senses=[['Mirar','Si puedes, observa algún color u objeto a tu alrededor.'],['Sentir','Si te resulta cómodo, nota el apoyo de tus pies, manos o cuerpo.'],['Escuchar','Si puedes, identifica algún sonido cercano o lejano.'],['Oler','Si te apetece, observa algún olor familiar, o pasa al siguiente paso.'],['Saborear','Nota una sensación presente en tu boca, si te resulta cómodo.']];
export function Calm({data,save,busy,readOnly=false}:{data:Data;save:Save;busy:boolean;readOnly?:boolean}){
 const prefs=getCalm(data.prefs),[tool,setTool]=useState<'breathing'|'grounding'|'quiet'|null>(null),[running,setRunning]=useState(false),[phase,setPhase]=useState(0),[pace,setPace]=useState(4),[sense,setSense]=useState(0),[done,setDone]=useState(false),[libraryActive,setLibraryActive]=useState(false);
 const timed=prefs.timing&&!data.prefs.lowStim;
 useEffect(()=>{if(!running||!timed||tool!=='breathing')return;const id=window.setInterval(()=>setPhase(p=>1-p),pace*1000);return()=>window.clearInterval(id);},[running,timed,pace,tool]);
 useEffect(()=>{if(!timed)setRunning(false);},[timed]);
 useEffect(()=>{if(tool&&!prefs.tools.includes(tool)){setTool(null);setRunning(false);}},[tool,prefs.tools.join(',')]);
 function open(next:typeof tool){setTool(next);setRunning(false);setPhase(0);setSense(0);setDone(false);requestAnimationFrame(()=>{document.getElementById('main-content')?.scrollTo({top:0});document.querySelector<HTMLElement>(next?'.calm-practice h2':'.calm-screen h1')?.focus({preventScroll:true});});}
 return <section className="calm-screen"><h1 tabIndex={-1}>Espacio de calma</h1>{!tool&&!libraryActive&&<p className="calm-intro">Elige lo que te apetezca probar.</p>}
 {!tool&&!libraryActive&&prefs.message&&<article className="panel notes">{prefs.message}</article>}
 {!libraryActive&&prefs.tools.length===0&&<div className="empty-state"><p>No has elegido herramientas de calma. Puedes cambiarlo en las preferencias de este espacio.</p></div>}{!tool&&!libraryActive&&<div className="calm-tools">{prefs.tools.map(t=><button key={t} className="calm-tool" onClick={()=>open(t)}>{!data.prefs.lowStim&&<span className="calm-tool-icon" data-tool={t}><Icon name={toolIcons[t]} size={26}/></span>}<span><strong>{toolNames[t]}</strong><small>{toolDescriptions[t]}</small></span><span className="calm-arrow" aria-hidden="true">›</span></button>)}</div>}
 {tool&&<button data-kodama-back className="calm-back text-button" aria-label="Volver a ejercicios — Salir del ejercicio" onClick={()=>open(null)}>‹ Volver a ejercicios</button>}
 {tool==='quiet'&&<article className="calm-practice quiet-practice"><h2 tabIndex={-1}>Un momento para ti</h2><p>No tienes que hacer nada. Puedes permanecer aquí o salir cuando quieras.</p></article>}
 {tool==='breathing'&&<article className="calm-practice"><h2 tabIndex={-1}>Respiración suave</h2><details className="practice-guide"><summary>Cómo hacerlo</summary><p>Busca una postura que te resulte cómoda. Deja que el aire entre y salga con suavidad, sin forzar ni retener la respiración. Si prestar atención a tu respiración te incomoda o te marea, detente y respira con normalidad.</p></details>
 <div className="practice-instruction"><span className="practice-orb" aria-hidden="true"><Icon name="air" size={32}/></span><strong aria-live="polite">{phase===0?'Deja entrar el aire a tu ritmo':'Deja salir el aire a tu ritmo'}</strong></div><small>Sin forzar. Si te incomoda o te marea, detente y respira con normalidad.</small>
 {!running&&<button className="primary" onClick={()=>setPhase(p=>1-p)}>Siguiente indicación</button>}
 {timed&&<><label>Ritmo opcional de la indicación<select value={pace} onChange={e=>setPace(Number(e.target.value))} disabled={running}>{[3,4,5].map(s=><option key={s} value={s}>{s} segundos</option>)}</select></label><p>Las indicaciones son solo orientativas: no necesitas seguir ese ritmo.</p><button onClick={()=>{setPhase(0);setRunning(v=>!v);}}>{running?'Pausar indicaciones':'Iniciar indicaciones automáticas'}</button></>}
 </article>}
 {tool==='grounding'&&<article className="calm-practice"><h2 tabIndex={-1}>Anclaje sensorial</h2>{done?<p>Has terminado. Puedes repetirlo, descansar o salir.</p>:<><div className="practice-instruction"><small>Paso {sense+1} de {senses.length}</small><h3>{senses[sense]![0]}</h3><p>{senses[sense]![1]}</p></div><button className="primary" onClick={()=>sense===senses.length-1?setDone(true):setSense(s=>s+1)}>{sense===senses.length-1?'Finalizar':'Siguiente o saltar'}</button>{sense>0&&<button onClick={()=>setSense(s=>s-1)}>Anterior</button>}</>}</article>}
 
 {!readOnly&&!tool&&!libraryActive&&<details className="calm-customize"><summary>Personalizar espacio de calma</summary><form key={JSON.stringify(prefs)} onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);void save(dataSchema.parse({...data,prefs:{...data.prefs,calm:{tools:f.getAll('tools'),message:String(f.get('message')),timing:f.get('timing')==='on'}}}));}}>
 <fieldset><legend>Herramientas visibles</legend>{Object.entries(toolNames).map(([v,n])=><label className="check" key={v}><input type="checkbox" name="tools" value={v} defaultChecked={prefs.tools.includes(v as typeof prefs.tools[number])}/>{n}</label>)}</fieldset>
 <label>Mensaje personal (opcional)<textarea name="message" maxLength={500} defaultValue={prefs.message}/></label>
 <label className="check"><input type="checkbox" name="timing" defaultChecked={prefs.timing}/>Permitir indicaciones automáticas en respiración (nunca se inician solas)</label><button disabled={busy}>Guardar preferencias de calma</button></form></details>}
 {!tool&&<CalmLibrary data={data} save={save} busy={busy} readOnly={readOnly} onActive={setLibraryActive}/>}
 </section>
}
export function PeriodTracker({data,save,busy}:{data:Data;save:Save;busy:boolean}){
 const [edit,setEdit]=useState<Period|null>(null),[form,setForm]=useState(false),[error,setError]=useState(''),[formDirty,setFormDirty]=useState(false);
 const today=localDate(),history=cycleHistory(data),overview=cycleOverview(data,today),active=history.find(x=>x.period.start<=today&&(!x.period.end||x.period.end>=today));
 async function persist(p:Period){setError('');try{if(await save(savePeriod(data,p,today))){setForm(false);setEdit(null);setFormDirty(false);}else setError('No se pudo guardar el periodo. Vuelve a intentarlo.');}catch{setError('Revisa las fechas: no pueden estar en el futuro ni solaparse con otro periodo.');}}
 return <><CyclePanel data={data} busy={busy} save={save}/><section className="period-history-section"><h2>Mis periodos</h2>
 <details><summary>Ideas para acompañarte durante el ciclo</summary><p>{active?'Durante el periodo: algunas personas sienten molestias. Puedes anotar cómo te encuentras y, si te apetece, usar calor suave con una protección entre la piel y la fuente de calor.':overview.last?.end&&today<=new Date(Date.parse(overview.last.end+'T12:00:00Z')+3*86400000).toISOString().slice(0,10)?'Después del periodo: observa cómo te encuentras sin exigirte un cambio de ánimo. Puedes anotar descanso o molestias.':'Antes del periodo: si notas cambios de humor o cansancio, puedes hacer una pausa, descansar o registrar tus sensaciones. No todas las personas experimentan las mismas sensaciones.'}</p><p>Si el dolor es intenso, empeora o interfiere con tus actividades, consulta con profesionales sanitarios.</p><small>Información basada en NHS, Periods, Period pain y Missed or late periods (nhs.uk). Si el retraso te preocupa o hay cambios persistentes, consulta con profesionales sanitarios. No diagnostica ni sustituye atención médica.</small></details>
 <button className="text-button" disabled={busy} onClick={()=>{setEdit(null);setForm(true);setFormDirty(false);setError('');}}>Añadir intervalo anterior</button>{!form&&error&&<p role="alert">{error}</p>}
 {form&&<RecordModal title={edit?'Editar intervalo':'Añadir intervalo anterior'} busy={busy} close={()=>{if(!formDirty||confirmDiscard()){setForm(false);setEdit(null);setFormDirty(false);setError('');}}}><form key={edit?.id??'new'} onChange={()=>setFormDirty(true)} onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);void persist({id:edit?.id??crypto.randomUUID(),start:String(f.get('periodStart')),end:String(f.get('periodEnd'))||undefined,notes:String(f.get('periodNotes'))});}}>
 <p>Para añadir o corregir un intervalo completo de menstruación que ya ocurrió.</p><label>Inicio del periodo<input name="periodStart" type="date" required max={today} defaultValue={edit?.start??today}/></label><label>Fin del periodo (opcional)<input name="periodEnd" type="date" max={today} defaultValue={edit?.end??''}/></label><label>Notas del periodo (opcional)<textarea name="periodNotes" maxLength={8000} defaultValue={edit?.notes??''}/></label>{error&&<p role="alert">{error}</p>}<footer className="record-dialog-footer"><button className="primary" disabled={busy}>Guardar periodo</button></footer></form></RecordModal>}
 <details><summary>Historial de periodos</summary>{!history.length&&<div className="empty-state"><p>Todavía no hay periodos registrados. Si quieres, añade las fechas que recuerdes.</p></div>}{history.map(({period,bleedingDays,cycleDays})=><article className="panel" key={period.id}><strong>{period.start} — {period.end??'Sin fecha final'}</strong>{bleedingDays!==null&&<small>Duración registrada: {bleedingDays} {bleedingDays===1?'día':'días'}</small>}{cycleDays!==null&&<small>Intervalo hasta el siguiente inicio: {cycleDays} días</small>}{period.notes&&<p className="notes">{period.notes}</p>}
 {!period.end&&<button disabled={busy} onClick={()=>void persist({...period,end:today})}>Marcar final hoy</button>}<button onClick={()=>{setEdit(period);setForm(true);setFormDirty(false);setError('');}}>Editar periodo</button><button disabled={busy} onClick={()=>{if(confirm('¿Eliminar este periodo? Los registros diarios no se eliminan.'))void save(removePeriod(data,period.id));}}>Eliminar periodo</button></article>)}</details></section></>
}
export function Personalization({data,save,busy,onModules}:{data:Data;save:Save;busy:boolean;onModules:()=>void}){
 const prefs=data.prefs;
 function update(partial:Partial<Data['prefs']>){void save(dataSchema.parse({...data,prefs:{...prefs,...partial}}));}
 return <section className="panel"><h2>Tu pantalla y accesos rápidos</h2>
 <label>Diseño de inicio<select value={prefs.homeLayout??'tiles'} disabled={busy} onChange={e=>update({homeLayout:e.target.value as NonNullable<Data['prefs']['homeLayout']>})}><option value="tiles">Tarjetas</option><option value="list">Lista</option><option value="favorites">Solo favoritos</option></select></label>
 <div className="section-title"><h3>Orden de módulos y favoritos</h3><button className="text-button" onClick={onModules}>Gestionar módulos</button></div>
 {prefs.modules.length===0&&<p>Activa alguna herramienta para ordenarla.</p>}
 <ol className="module-order">{prefs.modules.map((kind,index)=><li className="panel" key={kind}><strong>{names[kind]}</strong><div className="toolbar"><button aria-label={'Subir '+names[kind]} disabled={busy||index===0} onClick={()=>update({modules:moveModule(prefs.modules,kind,-1)})}>↑</button><button aria-label={'Bajar '+names[kind]} disabled={busy||index===prefs.modules.length-1} onClick={()=>update({modules:moveModule(prefs.modules,kind,1)})}>↓</button><label className="check"><input type="checkbox" checked={favoriteModules(prefs).includes(kind)} disabled={busy} onChange={e=>update({favorites:e.target.checked?[...favoriteModules(prefs),kind]:favoriteModules(prefs).filter(k=>k!==kind)})}/>Favorito: {names[kind]}</label></div></li>)}</ol>
 <h3>Menú de ayuda y companion</h3><p>Los contactos y el modo de baja estimulación siempre están disponibles. Elige accesos adicionales. Para mostrar una herramienta oculta, activa primero su módulo.</p>
 {shortcutKinds.filter(s=>s==='calm'||s==='calendar'||prefs.modules.includes(s)).map(s=><label key={s} className="check"><input type="checkbox" disabled={busy} checked={visibleShortcuts(prefs).includes(s)} onChange={e=>update({shortcuts:e.target.checked?[...visibleShortcuts(prefs),s]:visibleShortcuts(prefs).filter(x=>x!==s)})}/>{shortcutNames[s]}</label>)}
 </section>
}
export function PhraseForm({busy,change}:{busy:boolean;change:(current:string,next:string)=>Promise<boolean>}){
 const [status,setStatus]=useState('');
 return <form className="panel" onSubmit={async e=>{e.preventDefault();const form=e.currentTarget,f=new FormData(form),current=String(f.get('current')),next=String(f.get('next'));
  setStatus('');if(next!==String(f.get('repeatNew'))){setStatus('Las nuevas frases no coinciden.');return;}
  if(await change(current,next)){form.reset();setStatus('Frase cambiada. Crea una copia cifrada nueva. Las copias anteriores conservan su frase antigua.');}
 }}>
 <h2>Cambiar frase de acceso</h2><p>Los datos se vuelven a cifrar de forma atómica. Las copias antiguas no se modifican.</p>
 <label>Frase actual<input name="current" type="password" autoComplete="current-password" required maxLength={512}/></label><label>Nueva frase<input name="next" type="password" autoComplete="new-password" required minLength={8} maxLength={512}/></label><label>Repetir nueva frase<input name="repeatNew" type="password" autoComplete="new-password" required minLength={8} maxLength={512}/></label><button disabled={busy}>Cambiar frase</button>{status&&<p role="status">{status}</p>}</form>
}
