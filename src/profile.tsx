import {useState} from 'react';
import {type Data} from './model';
type Prefs=Data['prefs'];
const options=['Pausas breves','Ejercicios sin sonido','Registrar cómo me siento','Recordatorios discretos','Preparar un plan de apoyo'];
export function ProfileQuestions({prefs,update}:{prefs:Prefs;update:(p:Prefs)=>void}){
 const profile=prefs.profile??{needs:[],language:'neutral' as const};
 return <div className="profile-questions"><label>Cómo prefieres que te hablemos<select value={profile.language} onChange={e=>update({...prefs,profile:{...profile,language:e.target.value as typeof profile.language}})}><option value="neutral">Lenguaje neutro</option><option value="feminine">En femenino</option><option value="masculine">En masculino</option></select></label><p>¿Qué te puede venir bien? (opcional)</p><div className="profile-options">{options.map(o=><button type="button" key={o} aria-pressed={profile.needs.includes(o)} onClick={()=>update({...prefs,profile:{...profile,needs:profile.needs.includes(o)?profile.needs.filter(x=>x!==o):[...profile.needs,o]}})}>{o}</button>)}</div></div>;
}
export function ProfileSettings({data,save,busy}:{data:Data;save:(d:Data)=>Promise<boolean>;busy:boolean}){
 const [draft,setDraft]=useState(data.prefs);
 return <section className="panel"><h2>Mi perfil</h2><p>Opcional. Estas respuestas solo se guardan en este dispositivo.</p><ProfileQuestions prefs={draft} update={setDraft}/><button disabled={busy} onClick={()=>save({...data,prefs:{...data.prefs,profile:draft.profile}})}>Guardar perfil</button><button disabled={busy} onClick={async()=>{if(await save({...data,prefs:{...data.prefs,profile:undefined}}))setDraft({...data.prefs,profile:undefined})}}>Borrar respuestas</button></section>
}
