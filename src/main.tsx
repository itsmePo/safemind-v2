import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { type Data, type Kind, type Entry, emptyData, kinds, names, emojis, localDate, saveEntry, removeEntry, dataSchema } from './model';
import { VaultDB, createVault, unlock, commit, parseEnvelope, changePassphrase, changeAccess, makeAccess, accessSecret, isValidPin, seal, type AccessConfig, type AccessMode, type Session } from './vault';
import {Calendar, CrisisTimer, DeleteData, EntryDetails, Reports, Stats} from './features';
import {RecordEditor,RecordModal,confirmDiscard} from './record-dialog';
import {CycleEventDialog} from './cycle-event-dialog';
import {Calm, PeriodTracker, Personalization, PhraseForm} from './wellbeing';
import {homeModules,shortcutNames,visibleShortcuts,updateModules} from './personalization';
import {Support} from './support';
import {PwaControls,UpdateNotice,registerKodamaWorker,buildId} from './pwa';
import {backupDue,downloadLocal,requestPersistence} from './backup-tools';
import {NotificationsSettings,useLocalNotifications} from './notifications';
import {FeedbackPanel} from './feedback';
import {Welcome, UnlockScreen, AccessOptions, PinInput, accessLabels} from './welcome';
import {reminderDue} from './local-tools';
import {Avatar,CompanionPreferences,CompanionMoment,companionName} from './companions';
import {appearanceStyle} from './appearance';
import {AppearanceControls} from './appearance-controls';
import {ProfileSettings} from './profile';
import {Home,Icon,DailyMood} from './home';
import {ModuleOverview,DataCenter} from './module-overviews';
import {companionContext,expressionFor} from './companion-dialogue';
import {useForestSecret} from './forest-secrets';
import {useBackNavigation,backWithinScreen} from './back-navigation';
import './style.css';

// Keep the existing hosted database identifier for backwards compatibility.
 // Database names and paths are not an origin security boundary.
 const hosted=import.meta.env.VITE_HOSTED==='1';
 const db=new VaultDB(hosted?'kodama-public-beta-vault':undefined);
const safeError=(err:unknown)=>err instanceof Error && (err.message.includes('pestaña')||err.message.includes('otro lugar')||err.message.includes('caracteres')||err.message.includes('credencial')||err.message.includes('PIN')||err.message.includes('frase de acceso actual')||err.message.includes('frase distinta'))?err.message:'No se pudo completar la operación. Comprueba los datos y vuelve a intentarlo.';

function App(){
 const [boot,setBoot]=useState(true),[exists,setExists]=useState(false),[session,setSession]=useState<Session|null>(null);
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[page,setPage]=useState('home'),[help,setHelp]=useState(false),[offline,setOffline]=useState(!navigator.onLine);
 const [now,setNow]=useState(()=>new Date()),[canRecover,setCanRecover]=useState(false),[recoveryMode,setRecoveryMode]=useState(false),[storageFailed,setStorageFailed]=useState(false);
 
 const [accessConfig,setAccessConfig]=useState<AccessConfig>({mode:'phrase'}),[draft,setDraft]=useState(()=>emptyData().prefs),[welcomeStep,setWelcomeStep]=useState(0);
 const [settingsSection,setSettingsSection]=useState(''),settingsDirty=useRef(false);
 const routeTrail=useRef<string[]>(['home']);
 const [saveFeedback,setSaveFeedback]=useState(false);const feedbackTimer=useRef<number|undefined>(undefined);
 const [ready,setReady]=useState(false),[quick,setQuick]=useState(false),[calendarDraft,setCalendarDraft]=useState<{day:string;kind:Kind;entry:Entry|null;timer?:boolean;fixed?:boolean}|null>(null);const pending=useRef(false);const helpRef=useRef<HTMLDialogElement>(null);const helpTrigger=useRef<HTMLButtonElement>(null);
 useEffect(()=>{const dialog=helpRef.current;if(!help||!dialog)return;if(!dialog.open)dialog.showModal();return()=>{if(dialog.open)dialog.close();helpTrigger.current?.focus();};},[help]); 
 useEffect(()=>{Promise.all([db.read(),db.hasMirror(),db.readAccess()]).then(async([e,m,config])=>{setAccessConfig(config);setExists(!!e||m);setCanRecover(m);if(!e&&m)setRecoveryMode(true);if(e&&config.mode==='none'){try{setSession(await unlock(e,accessSecret(config,'')));}catch{setRecoveryMode(true);setError('No se pudo abrir el espacio local. Puedes intentar recuperarlo.');}}}).catch(()=>{setStorageFailed(true);setError('No se puede acceder al almacenamiento local. Revisa los permisos del navegador.');}).finally(()=>setBoot(false));
  const status=()=>setOffline(!navigator.onLine); window.addEventListener('online',status);window.addEventListener('offline',status);
  if('serviceWorker' in navigator){navigator.serviceWorker.ready.then(()=>setReady(true));}
  return()=>{window.removeEventListener('online',status);window.removeEventListener('offline',status);};
 },[]);
 useEffect(()=>{if(!session)return;const tick=()=>setNow(new Date());tick();const id=window.setInterval(tick,15000);document.addEventListener('visibilitychange',tick);return()=>{clearInterval(id);document.removeEventListener('visibilitychange',tick);};},[!!session]);
 useEffect(()=>{if(!session||accessConfig.mode==='none'||session.data.prefs.autoLock==='never')return;let timer:number;
  const reset=()=>{clearTimeout(timer);timer=window.setTimeout(()=>{if(!pending.current){settingsDirty.current=false;setSettingsSection('');setSession(null);setCalendarDraft(null);setQuick(false);setPage('home');setHelp(false);setError('Espacio bloqueado por inactividad.');}else reset();},Number(session.data.prefs.autoLock??'15')*60*1000);};
  reset();window.addEventListener('pointerdown',reset);window.addEventListener('keydown',reset);
  return()=>{clearTimeout(timer);window.removeEventListener('pointerdown',reset);window.removeEventListener('keydown',reset);};
 },[!!session,accessConfig.mode,session?.data.prefs.autoLock]);
 async function run(task:()=>Promise<void>){if(pending.current)return false;pending.current=true;setBusy(true);setError('');try{await task();return true;}catch(e){setError(safeError(e));return false;}finally{pending.current=false;setBusy(false);}}
 function lock(){if(busy)return;settingsDirty.current=false;setSettingsSection('');setCalendarDraft(null);setSaveFeedback(false);setSession(null);setQuick(false);setPage('home');setHelp(false);setError('');}
 async function change(next:Data){if(!session)return false;return run(async()=>{const result=await commit(db,session,next);setSession(result);setSaveFeedback(true);window.clearTimeout(feedbackTimer.current);feedbackTimer.current=window.setTimeout(()=>setSaveFeedback(false),1800);});}
 async function switchAccess(current:string,mode:AccessMode,next:string){if(!session)return false;return run(async()=>{const result=await changeAccess(db,session,current,mode,next);setAccessConfig(result.access);setSession(result.session);});}
 async function rotate(current:string,next:string){if(!session)return false;return run(async()=>{setSession(await changePassphrase(db,session,current,next));});}
 async function erase(){if(!session)return false;return run(async()=>{const current=await db.read();if(!current||current.ciphertext!==session.stamp||current.revision!==session.revision)throw Error('Datos modificados en otro lugar. Vuelve a abrir el espacio.');await db.remove(current);setSession(null);setCalendarDraft(null);setQuick(false);setExists(false);setDraft(emptyData().prefs);setWelcomeStep(0);setAccessConfig({mode:'phrase'});setCanRecover(false);setRecoveryMode(false);setPage('home');setHelp(false);});}
 function focusMain(){requestAnimationFrame(()=>{const main=document.getElementById('main-content');main?.focus({preventScroll:true});main?.scrollTo({top:0,behavior:'auto'});window.scrollTo({top:0,behavior:'auto'});});}
 function navigate(target:string){
  if(settingsDirty.current&&!confirmDiscard())return;
  settingsDirty.current=false;
  if(target==='register'){setQuick(true);return;}
  const next=target.startsWith('settings:')?'settings':target;
  if(next==='home')routeTrail.current=['home'];
  else if(next!==page){const previous=routeTrail.current.lastIndexOf(next);routeTrail.current=previous>=0?routeTrail.current.slice(0,previous+1):[...routeTrail.current,next];}
  setCalendarDraft(null);setQuick(false);setSettingsSection(target.startsWith('settings:')?target.slice(9):'');setPage(next);focusMain();
 }
 useEffect(()=>{if(page==='home')routeTrail.current=['home'];},[page]);
 useBackNavigation(()=>{
  if(boot||busy||pending.current)return true;
  if(backWithinScreen())return true;
  if(help){setHelp(false);return true;}
  if(quick){setQuick(false);return true;}
  if(calendarDraft){setCalendarDraft(null);return true;}
  if(!session&&page==='home'&&!exists&&welcomeStep>0){setWelcomeStep(welcomeStep-1);return true;}
  if(page==='home')return false;
  if(settingsDirty.current&&!confirmDiscard())return true;
  settingsDirty.current=false;
  if(page==='settings'&&settingsSection){setSettingsSection('');focusMain();return true;}
  const trail=routeTrail.current;
  if(trail.at(-1)===page)trail.pop();
  const previous=trail.at(-1)??'home';
  setSettingsSection('');setPage(previous===page?'home':previous);focusMain();return true;
 });
 function openEntry(entry:Entry){setCalendarDraft({day:entry.date,kind:entry.kind,entry});}
 function quickRecord(kind:Kind){setQuick(false);setCalendarDraft({day:localDate(),kind,entry:null,timer:kind==='crisis'});}
 async function startSpace(prefs:Data['prefs'],mode:AccessMode,credential:string){await run(async()=>{
  if(await db.read()||await db.hasMirror())throw Error('Los datos han cambiado en otra pestaña. Vuelve a abrir la aplicación.');
  const config=makeAccess(mode),data={...emptyData(),prefs:{...prefs,name:prefs.name.trim(),onboarded:true}};
  const created=await createVault(data,accessSecret(config,credential),mode==='phrase'?8:12);
  await db.replace(created.envelope,undefined,undefined,config);setAccessConfig(config);setExists(true);setCanRecover(true);setSession(created.session);setPage('home');focusMain();
 });}
 async function access(password:string){await run(async()=>{
  const existing=await db.read();if(!existing)return;
  try{const config=await db.readAccess();setSession(await unlock(existing,accessSecret(config,password)));setAccessConfig(config);setRecoveryMode(false);}catch{setError('Credencial incorrecta o datos dañados. No se ha modificado nada.');setCanRecover(await db.hasMirror());setRecoveryMode(true);}
 });}
 async function recover(password:string){await run(async()=>{try{const config=await db.readAccess();setSession(await db.recover(accessSecret(config,password)));setAccessConfig(config);setExists(true);setRecoveryMode(false);}catch{setError('No se ha podido recuperar la copia local. Comprueba la credencial o utiliza una copia externa. No se han modificado los datos.');}});}
 async function download(backupPassword='',prepareOnly=false):Promise<File|undefined>{let file:File|undefined;await run(async()=>{const e=await db.read();if(!e||!session||e.ciphertext!==session.stamp||e.revision!==session.revision)throw Error('Datos modificados en otro lugar. Vuelve a abrir el espacio.');if(!backupPassword&&accessConfig.mode!=='phrase')throw Error('Elige una contraseña independiente para la copia.');const envelope=backupPassword?(await createVault(session.data,backupPassword,8)).envelope:e;file=new File([JSON.stringify(envelope)],'kodama-copia-'+localDate()+'.json',{type:'application/json'});if(!prepareOnly)downloadLocal(file);});return file;}
 async function restore(file:File,password:string){
  await run(async()=>{if(file.size>24_100_000){setError('El archivo supera el tamaño máximo admitido. No se han sustituido datos.');return;}
    const previous=await db.read();const mirror=await db.readMirror();if((previous||mirror)&&!session&&!recoveryMode){setError('Abre primero tu espacio para sustituir los datos.');return;}
    let envelope:ReturnType<typeof parseEnvelope>,opened:Session;
    try{envelope=parseEnvelope(JSON.parse(await file.text()));opened=await unlock(envelope,password);}catch{setError('La copia o su frase de acceso no son válidas. No se han sustituido datos.');return;}
    if((previous||mirror)&&!window.confirm('Esta copia sustituirá todos los registros, contactos y preferencias actuales. Los cambios no se pueden deshacer sin otra copia cifrada. ¿Continuar?'))return;
    if((previous||mirror)&&!session&&window.prompt('Esta recuperación reemplazará los datos locales sin poder verificar el espacio anterior. Escribe SUSTITUIR para confirmar.')!=='SUSTITUIR')return;
    if(previous&&session&&session.stamp!==previous.ciphertext){throw Error('Los datos han cambiado en otra pestaña.');}
    if(session&&previous){const revision=previous.revision+1;envelope=await seal(opened.data,session.key,session.salt,revision);opened={...session,data:opened.data,revision,stamp:envelope.ciphertext};await db.replace(envelope,previous,mirror,accessConfig);}else{await db.replace(envelope,previous,mirror,{mode:'phrase'});setAccessConfig({mode:'phrase'});}setSession(opened);settingsDirty.current=false;setSettingsSection('');setCalendarDraft(null);setQuick(false);setExists(true);setCanRecover(true);setRecoveryMode(false);setPage('home');
  });
 }
 const d=session?.data;
 useLocalNotifications(d,now);
 useEffect(()=>{if(session)void requestPersistence();},[!!session]);
 useEffect(()=>{if(!session)return;const verify=()=>{void db.ensureMirror(session).catch(()=>{});};verify();const id=window.setInterval(verify,300000);window.addEventListener('focus',verify);return()=>{clearInterval(id);window.removeEventListener('focus',verify);};},[session?.stamp]);
 const prefs=d?.prefs??draft;
 const secret=useForestSecret(d,page,now);
 const companion=!prefs.lowStim&&prefs.companion!=='none'?prefs.companion:null;
 const navVisible=!!d?.prefs.onboarded;
 return <div className="app" style={appearanceStyle(prefs.theme,prefs.palette,prefs.highContrast,prefs.lowStim,prefs.textSize)} data-size={prefs.textSize??'normal'} data-contrast={prefs.highContrast??false} data-theme={prefs.theme??'organic'} data-palette={prefs.palette??0} data-low={prefs.lowStim??false} data-position={prefs.companionPosition??'right'} data-nav={navVisible} data-welcome={!session&&page!=='calm'} data-page={page} data-hosted={hosted} data-build={buildId} data-companion-size={prefs.companionSize??'normal'} onPointerDown={e=>{if(prefs.haptics&&!prefs.lowStim&&e.pointerType==='touch'&&(e.target as Element).closest('button:not(:disabled),label:has(input:not(:disabled)),input[type=checkbox]:not(:disabled)')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)navigator.vibrate?.(12);}}>
 <a className="skip-link" href="#main-content">Saltar al contenido</a><header><div className="brand" onClick={secret.tap}>{!prefs.lowStim&&<img src="./brand.webp" alt="" width="34" height="34"/>}<strong>Kodama</strong></div><div className="head-actions">{offline&&<span className="status">Sin conexión</span>}{session&&accessConfig.mode!=='none'&&<button className="header-lock" aria-label="Bloquear" disabled={busy} onClick={lock}><Icon name="lock" size={20}/><span>Bloquear</span></button>}<button ref={helpTrigger} className={'help'+(companion?' help-companion':'')} aria-label={companion?'Abrir ayuda — '+companionName(companion):'Abrir ayuda'} aria-haspopup="dialog" aria-expanded={help} onClick={()=>setHelp(v=>!v)}>{companion&&!(navVisible&&page==='home'&&!prefs.privateHome)?<Avatar id={companion} expression={d?.prefs.companionTalk==='contextual'&&!d.prefs.privateHome?expressionFor(companionContext(d,now,page==='crisis')):undefined}/>:<Icon name="calm" size={20}/>}<span>{companion&&page!=='home'?companionName(companion):'Ayuda'}</span></button></div></header>
 {navVisible&&<nav id="primary-nav" className="main-nav" aria-label="Navegación principal">{[['home','Inicio'],['calendar','Calendario'],['register','Anotar'],['calm','Calma'],['more','Más']].map(([value,label])=><button aria-label={label} key={value} disabled={busy} className={value==='register'?'nav-add':''} aria-current={page===value||(value==='more'&&['settings','stats','history','support','data'].includes(page))?'page':undefined} onClick={()=>navigate(value!)}><span className="nav-icon"><Icon name={value!}/></span><span>{label}</span></button>)}</nav>}
 <div className="global-feedback" aria-live="polite">{session&&saveFeedback&&<span>Guardado ✓</span>}</div><main id="main-content" tabIndex={-1}>
 {!boot&&!calendarDraft&&!quick&&!help&&!d?.activeCrisis&&((page==='home'&&(!!session||exists||welcomeStep===0))||(page==='settings'&&settingsSection==='app'))&&<UpdateNotice busy={busy}/>}
 {secret.message&&<p className="forest-secret" role="status">{secret.message}</p>}
 {error&&<div className="error"><p role="alert">{error}</p><button onClick={()=>setError('')}>Cerrar aviso</button></div>}
 {boot?<p role="status">Abriendo almacenamiento…</p>:storageFailed?<p>Recarga cuando el almacenamiento vuelva a estar disponible. No se crearán ni reemplazarán datos.</p>:!session?<><div hidden={page==='calm'}>{exists?<UnlockScreen prefs={prefs} busy={busy} mode={accessConfig.mode} onSubmit={access} secondary={<details className="welcome-recovery"><summary>Recuperar mi espacio</summary><BackupForm busy={busy} restore={restore}/>{recoveryMode&&canRecover&&<form className="panel" onSubmit={e=>{e.preventDefault();void recover(String(new FormData(e.currentTarget).get('recovery')??''));}}><h2>Recuperar copia local</h2>{accessConfig.mode!=='none'&&<label>Frase de acceso para recuperación<input name="recovery" type="password" inputMode={accessConfig.mode==='pin'?'numeric':'text'} required maxLength={512}/></label>}<button disabled={busy}>Recuperar copia local</button></form>}</details>}/>:<Welcome prefs={draft} update={setDraft} step={welcomeStep} setStep={setWelcomeStep} busy={busy} finish={startSpace} openHelp={()=>setHelp(true)} secondary={<details className="welcome-recovery"><summary>Ya tengo una copia de Kodama</summary><BackupForm busy={busy} restore={restore}/></details>}/>}</div>{page==='calm'&&<><button onClick={()=>navigate('home')}>Volver al acceso</button><Calm data={emptyData()} save={async()=>false} busy={false} readOnly/></>}</>:<>
 {!d!.prefs.onboarded&&page!=='support'&&page!=='crisis'&&page!=='calm'?<Onboarding data={d!} busy={busy} save={change}/>:<>
 {!d!.prefs.onboarded&&['support','crisis','calm'].includes(page)&&<button onClick={()=>navigate('home')}>Volver al inicio</button>}
 {page==='home'&&<>{!d!.prefs.privateHome&&!d!.prefs.lowStim&&backupDue(d!,localDate(now))&&<button className="pause-action" onClick={()=>navigate('settings:copies')}>Cuando puedas, guarda una copia de tu espacio ›</button>}{!d!.prefs.privateHome&&reminderDue(d!,now)&&<article className="panel"><p>¿Te apetece dedicarte un momento?</p><button disabled={busy} onClick={()=>change({...d!,reminder:{...d!.reminder!,dismissedOn:localDate(now)}})}>Ahora no</button></article>}<Home data={d!} now={now} busy={busy} save={change} navigate={navigate} openEntry={openEntry}/></>}
 {page==='more'&&<section className="more-screen"><h1>Tu espacio</h1><div className="more-list">{[['history','Anotaciones'],['stats','Resumen'],['support','Mi apoyo'],['data','Mis datos'],['settings','Ajustes']].map(([id,label])=><button key={id} onClick={()=>navigate(id!)}><Icon name={id!}/>{label}<span aria-hidden="true">›</span></button>)}</div><div className="section-title"><h2>Mis herramientas</h2><button className="text-button" onClick={()=>navigate('settings:modules')}>Personalizar</button></div><div className="more-list">{d!.prefs.modules.map(kind=><button key={kind} onClick={()=>navigate(kind)}><Icon name={kind}/>{names[kind]}<span aria-hidden="true">›</span></button>)}</div></section>}
 {page==='calm'&&<Calm data={d!} save={change} busy={busy}/>}
 {page==='cycle'&&<PeriodTracker data={d!} save={change} busy={busy}/>}
 {page==='crisis'&&<CrisisTimer data={d!} save={change} busy={busy}/>}
 {kinds.includes(page as Kind)&&(page==='cycle'?<details className="panel"><summary>Historial y edición avanzada</summary><Entries key={page} kind="cycle" data={d!} save={change} busy={busy} openEntry={openEntry} create={()=>setCalendarDraft({day:localDate(),kind:'cycle',entry:null})}/></details>:<Entries key={page} kind={page as Kind} data={d!} save={change} busy={busy} openEntry={openEntry} create={()=>setCalendarDraft({day:localDate(),kind:page as Kind,entry:null})}/>)}
 {page==='calendar'&&<Calendar data={d!} save={change} busy={busy} openEntry={openEntry} onRegister={(day,kind)=>setCalendarDraft({day,kind,entry:null,fixed:true})} onSettings={()=>navigate('settings:modules')}/>}
 {quick&&<RecordModal title="¿Qué quieres anotar?" close={()=>setQuick(false)} className="quick-register"><div className="calendar-quick-grid">{d!.prefs.modules.map(kind=><button key={kind} onClick={()=>quickRecord(kind)}><span className="timeline-icon" data-kind={kind}><Icon name={kind}/></span><small>{names[kind]}</small></button>)}</div>{!d!.prefs.modules.length&&<button onClick={()=>navigate('settings:modules')}>Configurar módulos</button>}</RecordModal>}
 {calendarDraft&&(calendarDraft.kind==='cycle'?<CycleEventDialog key={calendarDraft.entry?.id??calendarDraft.day} data={d!} day={calendarDraft.day} start="choose" edit={calendarDraft.entry?.kind==='cycle'?calendarDraft.entry:undefined} busy={busy} save={change} close={()=>setCalendarDraft(null)}/>:calendarDraft.timer?<RecordModal title="Un momento para ti" close={()=>setCalendarDraft(null)} busy={busy}><CrisisTimer data={d!} save={change} busy={busy} onFinished={()=>setCalendarDraft(null)}/><button className="text-button" onClick={()=>setCalendarDraft({...calendarDraft,timer:false})}>Anotar una crisis anterior</button></RecordModal>:<RecordEditor key={calendarDraft.entry?.id??calendarDraft.kind+calendarDraft.day} data={d!} kind={calendarDraft.kind} day={calendarDraft.day} fixedDate={calendarDraft.fixed} edit={calendarDraft.entry} busy={busy} save={change} close={()=>setCalendarDraft(null)}/>)}
 {page==='history'&&<History data={d!} openEntry={openEntry}/>}
 {page==='stats'&&<Stats data={d!}/>}
 {page==='support'&&<Support data={d!} save={change} busy={busy} dirty={settingsDirty}/>}
 {page==='data'&&<DataCenter data={d!} onSettings={()=>navigate('settings:copies')}/>}
 {page==='settings'&&<Settings section={settingsSection} setSection={setSettingsSection} dirty={settingsDirty} data={d!} save={change} busy={busy} download={download} restore={restore} ready={ready} erase={erase} rotate={rotate} accessMode={accessConfig.mode} switchAccess={switchAccess}/>}
 </>}
 </>}
 </main>

 {help&&<dialog ref={helpRef} aria-labelledby="help-title" className="help-panel" onCancel={e=>{e.preventDefault();setHelp(false);}}><button className="close" onClick={()=>setHelp(false)} aria-label="Cerrar ayuda">×</button><h2 id="help-title">¿Qué necesitas ahora?</h2>
 <p>Si necesitas asistencia inmediata o estás en peligro, contacta con los servicios de emergencia de tu zona.</p>
 {!session&&<button onClick={()=>{navigate('calm');setHelp(false);}}>Espacio de calma</button>}
 {session&&<>{visibleShortcuts(d!.prefs).map(shortcut=><button key={shortcut} onClick={()=>{navigate(shortcut);setHelp(false);}}>{shortcut==='crisis'?'Abrir cronómetro de crisis':shortcutNames[shortcut]}</button>)}{d!.activeCrisis&&!visibleShortcuts(d!.prefs).includes('crisis')&&<button onClick={()=>{navigate('crisis');setHelp(false);}}>Continuar cronómetro de crisis</button>}<button onClick={()=>{navigate('support');setHelp(false);}}>Mis contactos y plan personal</button><button disabled={busy} onClick={()=>{void change({...d!,prefs:{...d!.prefs,lowStim:!d!.prefs.lowStim}});setHelp(false);}}>{d!.prefs.lowStim?'Salir del modo baja estimulación':'Modo baja estimulación'}</button></>}
 {companion&&<CompanionMoment key={companion} id={companion} prefs={prefs} data={d} now={now} crisis={page==='crisis'||!!d?.activeCrisis}/>}<button onClick={()=>setHelp(false)}>Volver</button></dialog>}
 </div>
}

function Onboarding({data,save,busy}:{data:Data;save:(d:Data)=>Promise<boolean>;busy:boolean}){
 const [chosen,setChosen]=useState<Kind[]>([]),[low,setLow]=useState(data.prefs.lowStim),[alias,setAlias]=useState(data.prefs.name);
 const descriptions:Record<Kind,string>={mood:'Cómo me siento',crisis:'Momentos difíciles',journal:'Pensamientos y notas',cycle:'Periodos y síntomas',sleep:'Sueño y descanso',habit:'Rutinas personales'};
 const complete=(modules:Kind[])=>save({...data,prefs:{...data.prefs,onboarded:true,modules,lowStim:low,name:alias.trim()}});
 return <section className="onboarding" data-simple={low}><h1>¿Qué te gustaría utilizar?</h1><p>Elige lo que te sirva. Puedes cambiarlo cuando quieras o saltarte este paso.</p><div className="tiles onboarding-tiles">{kinds.map(k=><button key={k} className="tile" aria-label={names[k]} aria-pressed={chosen.includes(k)} onClick={()=>setChosen(old=>old.includes(k)?old.filter(x=>x!==k):[...old,k])}>{!low&&<span className="tile-icon" aria-hidden="true">{emojis[k]}</span>}<strong>{names[k]}</strong>{!low&&<small>{descriptions[k]}</small>}<span className="choice-mark" aria-hidden="true">{chosen.includes(k)?'✓':'+'}</span></button>)}</div>
 <details className="onboarding-options"><summary>Preferencias opcionales</summary><label>Nombre o alias (opcional)<input maxLength={80} value={alias} onChange={e=>setAlias(e.target.value)}/></label><label className="check"><input type="checkbox" checked={low} onChange={e=>setLow(e.target.checked)}/>Prefiero pocos estímulos</label></details>
 <div className="actions"><button className="primary" disabled={busy} onClick={()=>complete(chosen)}>Continuar</button><button disabled={busy} onClick={()=>complete(data.prefs.modules)}>Explorar por mi cuenta</button></div></section>
}
function Entries({kind,data,save,busy,openEntry,create}:{kind:Kind;data:Data;save:(d:Data)=>Promise<boolean>;busy:boolean;openEntry:(e:Entry)=>void;create:()=>void}){
 const [showAll,setShowAll]=useState(false);
 const current=data.entries.filter(e=>e.kind===kind).sort((a,b)=>b.date.localeCompare(a.date)||b.createdAt.localeCompare(a.createdAt));
 return <section className="module-screen" data-kind={kind}>{kind!=='cycle'&&<><h1>{names[kind]}</h1><ModuleOverview data={data} kind={kind}/></>}{kind==='mood'&&<DailyMood data={data} busy={busy} save={save} showCurrent={false}/>}<button className="primary module-new" onClick={create}><Icon name="register" size={20}/> {kind==='cycle'?'Anotar detalles':'Anotar algo'}</button>
 {!current.length&&<div className="module-empty"><Icon name={kind}/><p>Aún no has anotado nada.</p></div>}{current.length>0&&<h2 className="module-history-title">Últimas anotaciones</h2>}{(showAll?current:current.slice(0,3)).map(e=><button className="record-row" key={e.id} onClick={()=>openEntry(e)}><span className="timeline-icon" data-kind={kind}><Icon name={kind}/></span><span className="record-row-copy"><strong>{e.title}</strong><EntryDetails entry={e}/></span><span aria-hidden="true">›</span></button>)}{current.length>3&&<button onClick={()=>setShowAll(v=>!v)}>{showAll?'Mostrar menos':'Ver todas las anotaciones ('+current.length+')'}</button>}</section>
}
function History({data,openEntry}:{data:Data;openEntry:(e:Entry)=>void}){const[filter,setFilter]=useState('all');const entries=data.entries.filter(e=>data.prefs.modules.includes(e.kind)&&(filter==='all'||e.kind===filter)).sort((a,b)=>b.date.localeCompare(a.date));return <section><h1>Anotaciones</h1><label>Módulo<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">Todos los visibles</option>{data.prefs.modules.map(k=><option value={k} key={k}>{names[k]}</option>)}</select></label>{!entries.length&&<div className="empty-state"><p>No hay anotaciones aquí. Puedes cambiar el filtro cuando quieras.</p></div>}{entries.map(e=><button className="history-record" key={e.id} onClick={()=>openEntry(e)}><span className="timeline-icon" data-kind={e.kind}><Icon name={e.kind}/></span><span className="record-row-copy"><strong>{e.title}</strong><EntryDetails entry={e}/></span><span aria-hidden="true">›</span></button>)}</section>}
function BackupForm({busy,restore}:{busy:boolean;restore:(f:File,p:string)=>void}){
 const [checking,setChecking]=useState(false),[status,setStatus]=useState('');
 async function validate(form:HTMLFormElement){if(checking||busy)return;const f=new FormData(form),file=f.get('file');if(!(file instanceof File)||!file.size||file.size>24_100_000){setStatus('Elige una copia válida de menos de 24 MB.');return;}setChecking(true);setStatus('');try{const opened=await unlock(parseEnvelope(JSON.parse(await file.text())),String(f.get('password')));setStatus('Copia válida: '+opened.data.entries.length+' registros y '+(opened.data.periods?.length??0)+' periodos. No se ha modificado tu espacio.');}catch{setStatus('No se pudo verificar la copia o su contraseña. No se ha modificado nada.');}finally{setChecking(false);}}
 return <form className="panel" onChange={()=>setStatus('')} onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);const file=f.get('file');if(file instanceof File&&file.size)restore(file,String(f.get('password')));}}><h2>Restaurar copia cifrada</h2><label>Archivo de copia<input type="file" name="file" accept=".json,application/json" required/></label><label>Frase de acceso de la copia<input name="password" type="password" required maxLength={512}/></label><button type="button" disabled={busy||checking} onClick={e=>{const form=e.currentTarget.form;if(form?.reportValidity())void validate(form);}}>{checking?'Verificando…':'Comprobar copia sin restaurar'}</button><button disabled={busy||checking}>Restaurar</button>{status&&<p role="status">{status}</p>}</form>
}
const settingsPages=[
 ['appearance','Apariencia','settings','Tema, colores y accesibilidad'],
 ['modules','Módulos y perfil','journal','Tu nombre, necesidades y herramientas'],
 ['companion','Companion','calm','Tu compañero y sus mensajes'],
 ['personalization','Inicio y accesos','home','Favoritos, orden y ayuda'],
 ['reminders','Recordatorios','calendar','Avisos y notificaciones'],
 ['security','Privacidad y acceso','lock','PIN, contraseña y bloqueo'],
 ['copies','Copias y exportaciones','history','Guardar, recuperar y compartir tus datos'],
 ['app','Instalación y actualizaciones','register','Kodama en este dispositivo'],
 ['feedback','Enviar sugerencias','support','Cuéntame qué podemos mejorar'],
 ['delete','Eliminar datos','more','Borrado de registros o del espacio']
] as const;
function Settings({section,setSection,dirty,data,save,busy,download,restore,ready,erase,rotate,accessMode,switchAccess}:{section:string;setSection:(s:string)=>void;dirty:React.MutableRefObject<boolean>;data:Data;accessMode:AccessMode;switchAccess:(current:string,mode:AccessMode,next:string)=>Promise<boolean>;rotate:(current:string,next:string)=>Promise<boolean>;erase:()=>Promise<boolean>;save:(d:Data)=>Promise<boolean>;busy:boolean;download:(password?:string,prepareOnly?:boolean)=>Promise<File|undefined>;restore:(f:File,p:string)=>void;ready:boolean}){const [persist,setPersist]=useState(''),[settingsStatus,setSettingsStatus]=useState('');
 const selected=settingsPages.find(p=>p[0]===section);
 function select(next:string){if(busy)return;if(dirty.current&&!confirmDiscard())return;dirty.current=false;setSettingsStatus('');setSection(next);requestAnimationFrame(()=>{const main=document.getElementById('main-content');main?.scrollTo({top:0});document.getElementById('settings-heading')?.focus({preventScroll:true});});}
 function changed(){dirty.current=true;setSettingsStatus('');}
 async function savePreferences(e:React.FormEvent<HTMLFormElement>){e.preventDefault();setSettingsStatus('');const f=new FormData(e.currentTarget);let prefs=data.prefs;
 if(section==='appearance')prefs={...prefs,theme:f.get('theme') as typeof prefs.theme,palette:Number(f.get('palette')),lowStim:f.get('low')==='on',textSize:f.get('textSize') as typeof prefs.textSize,highContrast:f.get('highContrast')==='on'};
 if(section==='modules')prefs={...prefs,name:String(f.get('name')),haptics:f.get('haptics')==='on',quickMood:f.get('quickMood')==='on',privateHome:f.get('privateHome')==='on'};
 if(section==='companion')prefs={...prefs,companion:f.get('companion') as typeof prefs.companion,companionPosition:f.get('companionPosition') as typeof prefs.companionPosition,companionMotion:f.get('companionMotion')==='on',companionTalk:f.get('companionTalk') as typeof prefs.companionTalk,easterEggs:f.get('easterEggs')==='on',birthdayMonth:f.get('birthdayMonth')?Number(f.get('birthdayMonth')):undefined,birthdayDay:f.get('birthdayDay')?Number(f.get('birthdayDay')):undefined,companionAccessory:'none',playful:false,companionSize:f.get('companionSize') as typeof prefs.companionSize};
 try{if(await save(dataSchema.parse({...data,prefs}))){dirty.current=false;setSettingsStatus('Ajustes guardados.');}else setSettingsStatus('No se pudieron guardar los ajustes.');}catch{setSettingsStatus('Revisa los ajustes. No se han guardado cambios.');}
 }
 return <section className="settings" data-section={section||'index'}>
 {!selected?<><h1 id="settings-heading" tabIndex={-1}>Ajustes</h1><div className="settings-menu">{settingsPages.map(([id,label,icon,desc])=><button key={id} aria-label={label} aria-describedby={'settings-desc-'+id} disabled={busy} className={id==='delete'?'settings-destructive':''} onClick={()=>select(id)}><span className="timeline-icon"><Icon name={icon} size={22}/></span><span><strong>{label}</strong><small id={'settings-desc-'+id}>{desc}</small></span><span aria-hidden="true">›</span></button>)}</div></>:<><button className="text-button settings-back" disabled={busy} onClick={()=>select('')}>‹ Volver a ajustes</button><h1 id="settings-heading" tabIndex={-1}>{selected[1]}</h1></>}
 {section==='modules'&&<ModuleSettings data={data} busy={busy} save={save}/>}
 {selected&&['appearance','modules','companion'].includes(section)&&<form className="settings-form" key={section+JSON.stringify(section==='modules'?[data.prefs.name,data.prefs.haptics,data.prefs.quickMood,data.prefs.privateHome]:data.prefs)} onChange={changed} onClick={e=>{if((e.target as HTMLElement).closest('.palette-option'))changed();}} onSubmit={savePreferences}>
 {section==='appearance'&&<AppearanceControls prefs={data.prefs}/>}
 {section==='modules'&&<fieldset className="settings-group"><legend>Tu perfil</legend><h2>Tu perfil</h2><label>Nombre o alias<input name="name" defaultValue={data.prefs.name} maxLength={80}/></label><label className="check"><input name="haptics" type="checkbox" defaultChecked={data.prefs.haptics??false}/>Vibración táctil (si el dispositivo la admite)</label><label className="check"><input name="quickMood" type="checkbox" defaultChecked={data.prefs.quickMood??true}/>Registro rápido de emociones en Inicio</label><label className="check"><input name="privateHome" type="checkbox" defaultChecked={data.prefs.privateHome??false}/>Inicio discreto (ocultar datos personales y módulos)</label></fieldset>
 }
 {section==='companion'&&<CompanionPreferences prefs={data.prefs}/>}
 <div className="settings-save"><button className="primary" disabled={busy}>Guardar ajustes</button>{settingsStatus&&<p role="status">{settingsStatus}</p>}</div></form>}
 {section==='modules'&&<ProfileSettings data={data} busy={busy} save={async d=>{if(dirty.current){setSettingsStatus('Guarda primero los cambios del apartado superior.');return false;}return save(d);}}/>}
 {section==='personalization'&&<Personalization data={data} busy={busy} save={save} onModules={()=>select('modules')}/>}
 {section==='reminders'&&<><form id="reminders" className="panel" key={JSON.stringify(data.reminder)} onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);void save({...data,reminder:{enabled:f.get('enabled')==='on',time:String(f.get('time'))}});}}><h2>Recordatorio personal</h2><p>Opcional. Solo aparece en Inicio mientras la aplicación está abierta y desbloqueada, a partir de la hora elegida. No hay avisos con la aplicación cerrada ni en baja estimulación.</p><label className="check"><input name="enabled" type="checkbox" defaultChecked={data.reminder?.enabled}/>Activar recordatorio diario</label><label>Hora local<input name="time" type="time" required defaultValue={data.reminder?.time??'18:00'}/></label><button disabled={busy}>Guardar recordatorio</button></form><NotificationsSettings data={data} busy={busy} save={save}/></>}
 {section==='security'&&<><SecuritySettings data={data} busy={busy} mode={accessMode} save={save} switchAccess={switchAccess}/>{accessMode==='phrase'&&<PhraseForm busy={busy} change={rotate}/>}<p className="privacy-note">Tus registros permanecen en el navegador. Si usas un dispositivo compartido, puedes proteger el acceso con tu PIN o contraseña. GitHub Pages comparte el mismo origen con otros proyectos: para datos especialmente sensibles, es preferible un origen exclusivo.</p></>}
 {section==='copies'&&<><article className="panel"><h3>Almacenamiento y copias</h3><p>{ready?'Recursos offline preparados.':'La descarga offline todavía no se ha confirmado.'} El navegador puede eliminar datos locales. Conserva una copia cifrada fuera del navegador.</p><BackupExport busy={busy} mode={accessMode} download={download} data={data} save={save}/><button onClick={async()=>{try{setPersist(await requestPersistence()?'El navegador ha concedido almacenamiento persistente.':'El navegador no ha concedido almacenamiento persistente.');}catch{setPersist('Almacenamiento persistente no disponible.');}}}>Solicitar almacenamiento persistente</button>{persist&&<p role="status">{persist}</p>}</article><BackupForm busy={busy} restore={restore}/><Reports data={data} busy={busy}/></>}
 {section==='app'&&<PwaControls/>}
 {section==='feedback'&&<FeedbackPanel/>}
 {section==='delete'&&<DeleteData data={data} save={save} busy={busy} erase={erase}/>}
 </section>}
function ModuleSettings({data,busy,save}:{data:Data;busy:boolean;save:(d:Data)=>Promise<boolean>}){
 const [status,setStatus]=useState(''),[pendingKind,setPendingKind]=useState<Kind|null>(null);
 async function toggle(kind:Kind){if(busy||pendingKind)return;setPendingKind(kind);setStatus('');const active=data.prefs.modules.includes(kind);const selected=active?data.prefs.modules.filter(k=>k!==kind):[...data.prefs.modules,kind];
 try{if(await save(dataSchema.parse({...data,prefs:updateModules(data.prefs,selected)})))setStatus(names[kind]+(active?' se ha ocultado. Tus registros se conservan.':' ya está disponible.'));else setStatus('No se pudo guardar. Inténtalo otra vez.');}catch{setStatus('No se pudo guardar. Inténtalo otra vez.');}finally{setPendingKind(null);}}
 return <section className="module-settings"><h2>Mis herramientas</h2><p>Activa u oculta las que quieras, cuando quieras. Se guarda al pulsar y no borra tus registros.</p><div className="module-switches" role="group" aria-label="Módulos disponibles">{kinds.map(k=>{const active=data.prefs.modules.includes(k);return <button key={k} type="button" className="module-switch" role="switch" aria-label={names[k]} aria-checked={active} disabled={busy||pendingKind!==null} onClick={()=>void toggle(k)}><span className="timeline-icon" data-kind={k}><Icon name={k}/></span><strong>{names[k]}</strong><span className="switch-state" aria-hidden="true">{active?'Activo':'Oculto'}</span><span className="switch-track" aria-hidden="true"><i/></span></button>;})}</div><p className="module-status" role="status">{status}</p></section>
}
function BackupExport({busy,mode,download,data,save}:{busy:boolean;mode:AccessMode;download:(p?:string,prepareOnly?:boolean)=>Promise<File|undefined>;data:Data;save:(d:Data)=>Promise<boolean>}){
 const [password,setPassword]=useState(''),[file,setFile]=useState<File>(),[status,setStatus]=useState(''),[exported,setExported]=useState(false);
 const invalid=busy||(mode!=='phrase'&&!password)||!!password&&password.length<8;
 async function prepare(only:boolean){setStatus('');setExported(false);setFile(undefined);const result=await download(password,only);if(result){setFile(result);setPassword('');if(!only){setExported(true);setStatus('Descarga solicitada. Comprueba que el archivo está guardado fuera de Kodama.');}}}
 async function share(){if(!file)return;try{if(navigator.canShare?.({files:[file]})&&navigator.share){await navigator.share({files:[file]});setStatus('Comprueba que has guardado el archivo en Archivos o en otro lugar seguro.');}else{downloadLocal(file);setStatus('Descarga solicitada. Comprueba dónde se ha guardado el archivo.');}setExported(true);}catch{setStatus('No se ha confirmado el guardado. Puedes descargar el archivo.');}}
 return <div className="backup-export"><p>Última copia confirmada por ti: <strong>{data.prefs.backupConfirmedOn??'Sin confirmar'}</strong></p><label>Recordarme guardar una copia<select value={data.prefs.backupReminder??'off'} disabled={busy} onChange={e=>void save({...data,prefs:{...data.prefs,backupReminder:e.target.value as 'off'|'7'|'15'|'30'}})}><option value="off">Desactivado</option><option value="7">Cada 7 días</option><option value="15">Cada 15 días</option><option value="30">Cada 30 días</option></select></label><p>Una copia dentro del navegador no protege frente a borrar todos los datos del sitio. Conserva el archivo cifrado en Archivos, una unidad externa o una ubicación de confianza. Guarda su contraseña por separado.</p><label>Contraseña independiente para la copia {mode==='phrase'?'(opcional)':''}<input type="password" autoComplete="new-password" value={password} maxLength={512} onChange={e=>{setPassword(e.target.value);setFile(undefined);setExported(false);}}/></label><p>{mode==='phrase'?'Si la dejas vacía, se utiliza la contraseña del espacio.':'Elige al menos 8 caracteres para proteger la copia fuera de este dispositivo.'}</p><button disabled={invalid} onClick={()=>void prepare(false)}>Exportar copia cifrada</button><button disabled={invalid} onClick={()=>void prepare(true)}>Preparar copia para Archivos</button>{file&&<div><button onClick={()=>void share()}>Compartir o guardar archivo</button><button onClick={()=>{downloadLocal(file);setExported(true);}}>Descargar archivo preparado</button></div>}{exported&&<button disabled={busy} onClick={async()=>{if(await save({...data,prefs:{...data.prefs,backupConfirmedOn:localDate()}})){setExported(false);setFile(undefined);setStatus('Has confirmado que tienes una copia externa.');}}}>Confirmo que he guardado la copia</button>}{status&&<p role="status">{status}</p>}</div>
}
function SecuritySettings({data,busy,mode,save,switchAccess}:{data:Data;busy:boolean;mode:AccessMode;save:(d:Data)=>Promise<boolean>;switchAccess:(current:string,nextMode:AccessMode,next:string)=>Promise<boolean>}){
 const [nextMode,setNextMode]=useState<AccessMode>(mode),[current,setCurrent]=useState(''),[next,setNext]=useState(''),[repeat,setRepeat]=useState(''),[status,setStatus]=useState('');
 const valid=(mode==='none'||!!current)&&(nextMode==='none'||next===repeat&&(nextMode==='pin'?isValidPin(next):next.length>=8));
 return <article className="panel"><h3>Protección de acceso</h3><p>Actual: {accessLabels[mode]}.</p><details><summary>Cambiar método de acceso</summary><AccessOptions mode={nextMode} setMode={m=>{setNextMode(m);setNext('');setRepeat('');}}/>{mode!=='none'&&<label>Credencial actual<input type="password" inputMode={mode==='pin'?'numeric':'text'} value={current} onChange={e=>setCurrent(e.target.value)}/></label>}{nextMode==='pin'&&<div className="pin-fields"><PinInput label="Nuevo PIN" value={next} onChange={setNext}/><PinInput label="Repetir nuevo PIN" value={repeat} onChange={setRepeat}/></div>}{nextMode==='phrase'&&<><label>Nueva contraseña<input type="password" autoComplete="new-password" value={next} onChange={e=>setNext(e.target.value)}/></label><label>Confirmar nueva contraseña<input type="password" autoComplete="new-password" value={repeat} onChange={e=>setRepeat(e.target.value)}/></label></>}<button disabled={busy||!valid} onClick={async()=>{if(await switchAccess(current,nextMode,next)){setCurrent('');setNext('');setRepeat('');setStatus('Método de acceso actualizado. Tus datos se conservan.');}}}>Guardar método de acceso</button>{status&&<p role="status">{status}</p>}</details>{mode!=='none'&&<label>Bloqueo automático<select value={data.prefs.autoLock??'15'} onChange={e=>{void save({...data,prefs:{...data.prefs,autoLock:e.target.value as '5'|'15'|'30'|'never'}});}}><option value="5">5 minutos</option><option value="15">15 minutos</option><option value="30">30 minutos</option><option value="never">Desactivado</option></select></label>}</article>
}
createRoot(document.getElementById('root')!).render(<App/>);
registerKodamaWorker();
