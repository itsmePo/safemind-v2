import {pillDue} from './cycle-events';
import {cycleAlert} from './cycle';
import {useState} from 'react';
import {type Data,type Entry,type Kind,localDate,names,emojis,saveEntry,removeEntry} from './model';
import {companionContext,dialogue,expressionFor} from './companion-dialogue';
import {Avatar,characters} from './companions';
import {favoriteModules,homeModules} from './personalization';
import {sleepDurationText} from './sleep';
export const ratings=['Muy mal','Mal','Regular','Bien','Muy bien'];
export const moodGroups=[['😢|Triste','😰|Ansiedad','😞|Agotamiento','😔|Desánimo'],['😟|Preocupación','😠|Enfado','😣|Frustración','😴|Cansancio'],['😐|Indiferencia','😶|Desconexión','🤔|Inquietud','😌|Neutral'],['🙂|Bienestar','😊|Alegría','😌|Calma','😴|Descanso'],['😄|Felicidad','🤩|Ilusión','🥰|Gratitud','😁|Energía']];
export function Icon({name,size=24}:{name:string;size?:number}){
 const paths:Record<string,string>={lock:'M6 10h12v11H6z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3',leaf:'M20 3C10 3 4 8 4 15a5 5 0 0 0 5 5c7 0 12-6 11-17zM3 21 15 9',air:'M3 8h13a3 3 0 1 0-3-3M3 12h17a2.5 2.5 0 1 1-2.5 2.5M3 16h10a3 3 0 1 1-3 3',grounding:'M12 3v18M3 12h18 M5.5 5.5l13 13 M18.5 5.5l-13 13',moon:'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11z',home:'M3 10 12 3l9 7v11h-7v-7h-4v7H3z',calendar:'M4 5h16v16H4z M8 3v4m8-4v4M4 10h16',register:'M12 5v14M5 12h14',calm:'M12 21S2 15 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 7-10 13-10 13z',more:'M5 12h.01M12 12h.01M19 12h.01',mood:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM8 9h.01M16 9h.01M8 15q4 4 8 0',journal:'M5 3h12l2 2v16H5z M8 8h8M8 12h8M8 16h5',crisis:'M12 3v18M3 12h18',cycle:'M12 3s-7 8-7 12a7 7 0 0 0 14 0c0-4-7-12-7-12z',sleep:'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11z',habit:'M4 12l5 5L20 6',settings:'M4 7h16M4 12h16M4 17h16',history:'M12 3a9 9 0 1 1-9 9M3 4v8h8M12 7v5l4 2',stats:'M4 20V4M4 20h16M8 16v-4M13 16V8M18 16V5',support:'M12 21S2 15 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 7-10 13-10 13z'};
 return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]??paths.more}/></svg>;
}
export function MoodFace({rating}:{rating:number}){
 const mouths=['M7 17q5-7 10 0','M8 16q4-4 8 0','M8 15h8','M7 13q5 7 10 0','M7 12h10q0 7-5 7t-5-7z'];
 return <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="#394a3b" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="8" cy="8" r="1" fill="#394a3b"/><circle cx="16" cy="8" r="1" fill="#394a3b"/><path d={mouths[rating-1]}/>{rating===1&&<path d="M5 10 3 14q2 2 4 0z" fill="#6ba6c6" stroke="none"/>}</svg>
}
export function DailyMood({data,busy,save,showCurrent=true}:{data:Data;busy:boolean;save:(d:Data)=>Promise<boolean>;showCurrent?:boolean}){
 const today=localDate(), current=data.entries.filter(e=>e.kind==='mood'&&e.date===today).sort((a,b)=>b.createdAt.localeCompare(a.createdAt))[0];
 const [rating,setRating]=useState(0),[custom,setCustom]=useState(false),[name,setName]=useState(''),[undo,setUndo]=useState<string|null>(null),[status,setStatus]=useState('');
 const selected=rating||0;
 async function record(title:string,addCustom=false){if(!selected||busy||!title.trim())return;const id=crypto.randomUUID();const entry:Entry={id,kind:'mood',date:today,createdAt:new Date().toISOString(),title:title.trim(),notes:'',rating:selected};
 let next=saveEntry(data,entry);
 if(addCustom){const moods=data.prefs.customMoods??{};const values=moods[String(selected)]??[];if(!values.includes(title.trim()))next={...next,prefs:{...next.prefs,customMoods:{...moods,[String(selected)]:[...values,title.trim()].slice(0,40)}}};}
 if(await save(next)){setRating(0);setCustom(false);setName('');setUndo(id);setStatus('Ánimo anotado');}}
 return <section className="daily-mood"><h2>¿Cómo estás hoy?</h2>{showCurrent&&current&&<p className="mood-current">Hoy: <strong>{current.title}</strong></p>}<div className="mood-scale" role="group" aria-label="Estado de ánimo">{ratings.map((label,i)=><button type="button" key={label} className="mood-button" data-rating={i+1} aria-pressed={selected===i+1} onClick={()=>{setRating(i+1);setCustom(false);setStatus('')}}><span className="mood-face" aria-hidden="true"><MoodFace rating={i+1}/></span><small>{label}</small></button>)}</div>
 {selected>0&&<div className="mood-detail"><div className="section-title"><h3>{ratings[selected-1]}</h3><button onClick={()=>{setRating(0);setCustom(false)}} data-kodama-back aria-label="Cerrar emociones">×</button></div><div className="emotion-grid">{[...(moodGroups[selected-1]??[]),...(data.prefs.customMoods?.[String(selected)]??[]).map(t=>'✦|'+t)].map(item=>{const [emoji,label]=item.split('|');return <button disabled={busy} key={item} onClick={()=>record(label!)}><span aria-hidden="true">{emoji}</span><small>{label}</small></button>})}<button disabled={busy} onClick={()=>setCustom(v=>!v)}><span aria-hidden="true">＋</span><small>Crear emoción</small></button></div>{custom&&<form onSubmit={e=>{e.preventDefault();void record(name,true)}}><label>Mi emoción<input value={name} onChange={e=>setName(e.target.value.replace(/\|/g,''))} maxLength={40} required/></label><button className="primary" disabled={busy||!name.trim()}>Crear y anotar</button></form>}<button disabled={busy} onClick={()=>record(ratings[selected-1]!)}>Guardar emoción</button></div>}
 {status&&<div className="save-notice" aria-live="polite">{status}{undo&&<button disabled={busy} onClick={async()=>{if(await save(removeEntry(data,undo))){setUndo(null);setStatus('Anotación deshecha')}}}>Deshacer</button>}</div>}</section>;
}
export function Home({data,now,busy,save,navigate,openEntry}:{data:Data;now:Date;busy:boolean;save:(d:Data)=>Promise<boolean>;navigate:(k:string)=>void;openEntry:(e:Entry)=>void}){
 const prefs=data.prefs,today=localDate(now),privateHome=prefs.privateHome,low=prefs.lowStim,companion=!low&&!privateHome&&prefs.companion!=='none'?prefs.companion:null;
 const entries=data.entries.filter(e=>e.date===today&&prefs.modules.includes(e.kind)).sort((a,b)=>a.createdAt.localeCompare(b.createdAt));
 const [touch,setTouch]=useState(0);
 const context=companionContext(data,now,false,touch>0);
 const protective=context==='distress'||context==='low'||context==='calm';
 const greeting=companion?(touch>0?dialogue(companion,context,now,touch):prefs.companionTalk&&prefs.companionTalk!=='manual'?dialogue(companion,context,now):characters[companion].greeting):'';
 const expression=touch>0&&!protective?(['affection','curious','happy','soft'] as const)[(touch-1)%4]:expressionFor(context);
 const favorites=favoriteModules(prefs);const tools=homeModules(prefs);const cycleNotice=cycleAlert(data,today);
 return <div className="home-flow">
 <div className="home-greeting">{!low&&!privateHome&&<span className="home-bamboo" aria-hidden="true"><i/><i/><i/><i/><i/><i/></span>}<div className="greeting-copy"><h1>{!privateHome&&prefs.name?'Hola, '+prefs.name:'Tu espacio'}</h1><p className="today-date">{new Intl.DateTimeFormat('es-ES',{weekday:'long',day:'numeric',month:'long'}).format(now)}</p><p className="home-companion-message" aria-live="polite">{companion?greeting:prefs.profile?.needs.includes('Pausas breves')?'Si quieres, puedes hacer una pequeña pausa.':prefs.profile?.language==='feminine'?'Bienvenida, a tu ritmo.':prefs.profile?.language==='masculine'?'Bienvenido, a tu ritmo.':'A tu ritmo, sin prisas.'}</p></div>{companion&&<button className="hero-companion" onClick={()=>setTouch(v=>v+1)} aria-label={'Saludar a '+characters[companion].name}><Avatar key={touch} id={companion} expression={touch>0||prefs.companionTalk&&prefs.companionTalk!=='manual'?expression:'rest'} motion={touch>0&&!protective&&!!prefs.companionMotion}/></button>}</div>
 {!privateHome&&prefs.quickMood!==false&&prefs.modules.includes('mood')&&<DailyMood data={data} busy={busy} save={save}/>}
 {data.activeCrisis&&<button className="primary" onClick={()=>navigate('crisis')}>{privateHome?'Continuar actividad':'Continuar cronómetro de crisis'}</button>}

 {!privateHome&&<section className="day-section"><div className="section-title"><h2><Icon name="leaf" size={23}/> Tu día</h2><button className="text-button" aria-label="Abrir calendario de hoy" onClick={()=>navigate('calendar')}>Calendario <span aria-hidden="true">›</span></button></div>{entries.length?<div className="day-timeline">{entries.slice(-5).reverse().map(e=><button key={e.id} onClick={()=>openEntry(e)}><span className="timeline-icon" data-kind={e.kind}><Icon name={e.kind}/></span><span><strong>{e.kind==='sleep'&&e.minutes!==undefined?'Dormí '+sleepDurationText(e.minutes):e.title}</strong><small>{names[e.kind]}{localDate(new Date(e.createdAt))===e.date?' · '+new Intl.DateTimeFormat('es-ES',{hour:'2-digit',minute:'2-digit'}).format(new Date(e.createdAt)):''}</small></span><span aria-hidden="true">›</span></button>)}</div>:<div className="day-empty"><span className="timeline-icon" aria-hidden="true"><Icon name="calendar" size={20}/></span><p className="quiet-note">Aún no has anotado nada hoy.</p><button className="text-button" onClick={()=>navigate('register')}>Añadir</button></div>}</section>}
 {!privateHome&&!prefs.lowStim&&pillDue(data,now)&&<button className="pause-action" onClick={()=>navigate('cycle')}>Tienes un recordatorio de toma ›</button>}
 {!privateHome&&!prefs.lowStim&&cycleNotice&&<button className="pause-action" onClick={()=>navigate("cycle")}><Icon name="cycle"/> {cycleNotice} <span aria-hidden="true">›</span></button>}
 <button className="pause-action" onClick={()=>navigate('calm')}><Icon name="calm"/> Necesito una pausa <span aria-hidden="true">›</span></button>
 {!privateHome&&tools.length===0&&<button className="text-button" onClick={()=>navigate('settings:modules')}>Elegir mis herramientas</button>}
 {!privateHome&&tools.length>0&&<section className="home-tools"><h2>{prefs.homeLayout==='favorites'&&!low&&favorites.length?'Mis favoritos':'Mis herramientas'}</h2><div className={prefs.homeLayout==='list'||low?'home-tools-list':'home-tools-grid'}>{tools.map(k=><button key={k} className="home-tool" onClick={()=>navigate(k)}>{!low&&<span className="home-tool-icon" data-kind={k}><Icon name={k} size={22}/></span>}<strong>{names[k]}</strong><span className="home-tool-arrow" aria-hidden="true">›</span></button>)}</div></section>}
 </div>;
}
