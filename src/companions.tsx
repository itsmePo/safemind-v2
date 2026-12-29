import {useState} from 'react';
import {companionContext,dialogue,emotionCue,expressionFor,type Expression} from './companion-dialogue';
import {companionIds,type CompanionId,type Data} from './model';
type Character={name:string;species:string;personality:string;greeting:string;replies:[string,string,string]};
export const characters:Record<Exclude<CompanionId,'none'>,Character>={
 nox:{name:'Nox',species:'Gato',personality:'Reservado y tranquilo',greeting:'Podemos estar en silencio si te apetece.',replies:['Aquí hay sitio para descansar.','No tienes que explicar nada.','Podemos parar un momento.']},
 momo:{name:'Momo',species:'Panda',personality:'Cariñoso y paciente',greeting:'Vamos a tu ritmo, sin prisas.',replies:['Un abrazo imaginario, si lo quieres.','Descansar también cuenta.','No hace falta hacerlo todo hoy.']},
 boo:{name:'Boo',species:'Fantasmita',personality:'Tierno y juguetón',greeting:'Hola, soy Boo. Podemos pasar un momento tranquilo.',replies:['Un poquito de ternura flotante.','Puedes dejar las cosas para después.','Puedes elegir un acceso cuando te apetezca.']},
 musgo:{name:'Musgo',species:'Tortuga',personality:'Sereno y perseverante',greeting:'Cada paso puede ser tan pequeño como necesites.',replies:['No hay ninguna carrera.','Podemos ir despacio.','Un momento de pausa está bien.']},
 luna:{name:'Luna',species:'Polilla',personality:'Sensible y contemplativa',greeting:'Puedes bajar el ritmo y elegir lo que te siente bien.',replies:['Un rincón tranquilo para ti.','No tienes que brillar todo el tiempo.','Puedes cerrar este espacio cuando quieras.']},
 pipo:{name:'Pipo',species:'Pajarito',personality:'Curioso y alegre',greeting:'¿Exploramos algo pequeño, o nos quedamos aquí?',replies:['Un pequeño saludo de alas.','Hoy también puedes elegir no hacer nada.','Tú decides el siguiente paso.']},
 koda:{name:'Koda',species:'Espíritu del bosque',personality:'Gentil y protector',greeting:'Tu espacio, como un claro entre los árboles.',replies:['Un instante entre las hojas.','Aquí no hay objetivos que cumplir.','Puedes elegir lo que necesites ahora.']},
 ryu:{name:'Ryū',species:'Dragón japonés',personality:'Valiente y sereno',greeting:'No hace falta ser fuerte todo el tiempo.',replies:['Podemos hacer una pausa.','Pedir apoyo también es una opción.','No tienes que afrontar todo a la vez.']},
 nami:{name:'Nami',species:'Koi',personality:'Flexible y calmado',greeting:'Como el agua, podemos cambiar de ritmo.',replies:['Dejemos espacio para este momento.','No hay prisa por llegar a ningún sitio.','Puedes volver cuando te apetezca.']}
};
export function companionName(id:CompanionId){return id==='none'?'Ayuda':characters[id].name;}
const accessories={none:'Sin accesorio',leaf:'Hoja',star:'Estrella',flower:'Flor'} as const;
const symbols={none:'',leaf:'🍃',star:'✦',flower:'✿'} as const;
const spriteSheets=[['nox','momo','boo'],['musgo','luna','pipo'],['koda','ryu','nami']] as const;
const spriteNames=['glade','grove','forest'] as const;
const expressions=['rest','soft','curious','happy','sleepy','affection','still'] as const;
// Alpha bounds of each original 200px atlas cell: keep each pose centered on the same baseline.
const spriteBounds:Record<Exclude<CompanionId,'none'>,number[][]>={
 momo:[[44,199,183],[45,195,183],[39,193,183],[34,184,183],[23,179,183],[19,166,182],[13,164,182]],
 boo:[[36,200,180],[43,198,180],[36,195,181],[24,189,177],[19,179,179],[19,176,177],[14,174,180]],
 nox:[[18,178,188],[20,175,188],[16,162,188],[13,167,188],[15,194,174],[17,172,188],[13,165,188]],
 musgo:[[27,199,172],[34,200,172],[0,183,172],[20,183,172],[14,186,172],[15,180,172],[15,175,172]],
 luna:[[14,200,173],[0,200,170],[0,197,176],[10,194,175],[4,192,167],[9,186,171],[0,190,172]],
 pipo:[[26,171,159],[25,166,159],[15,158,159],[13,179,159],[13,169,155],[10,177,159],[8,150,156]],
 koda:[[34,180,188],[41,185,189],[27,181,189],[23,173,189],[23,175,188],[24,174,188],[19,175,189]],
 ryu:[[19,188,180],[23,182,177],[20,187,182],[17,181,176],[9,178,177],[14,180,177],[18,178,179]],
 nami:[[16,187,165],[22,188,169],[20,184,170],[17,180,165],[12,182,168],[14,183,165],[21,183,167]]
};
export function Avatar({id,motion=false,expression}:{id:Exclude<CompanionId,'none'>;accessory?:keyof typeof accessories;motion?:boolean;expression?:Expression}){
 const sheet=spriteSheets.findIndex(group=>(group as readonly string[]).includes(id));
 const row=(spriteSheets[sheet] as readonly string[]).indexOf(id);
 const column=expression?expressions.indexOf(expression):0;
 const sprite=expression!==undefined; const [left,right,bottom]=spriteBounds[id][Math.max(0,column)]!;const baseline=spriteBounds[id][0]![2]!;const offsetX=(100-(left!+right!)/2)/2,offsetY=(baseline-bottom!)/2; const nox=id==='nox'; const sheetName=nox?'nox':spriteNames[sheet]; const x=nox?(column%4)*100/3:column*100/6; const y=nox?Math.floor(column/4)*100:sheet===0?(row-1)*100:row*50;
 return <span className={'avatar'+(motion?' avatar-motion':'')} data-character={id} data-expression={expression??'rest'} aria-hidden="true">{sprite?<span className="expression-sprite" data-sprite={sheetName} style={{backgroundImage:'url('+import.meta.env.BASE_URL+'expressions/'+sheetName+'.webp)',backgroundSize:nox?'400% 200%':sheet===0?'700% 200%':'700% 300%',backgroundPosition:x+'% '+y+'%',transform:'translate('+offsetX+'%, '+offsetY+'%)'}}/>:<img src={import.meta.env.BASE_URL+'companions/'+id+'.webp'} alt="" width="240" height="240" draggable={false}/>}</span>;
}
export function CompanionPreferences({prefs}:{prefs:Data['prefs']}){
 const [chosen,setChosen]=useState(prefs.companion);
 return <fieldset><legend>Companion</legend><p>Elige quién te acompaña, sin obligaciones. Siempre tendrás acceso a ayuda.</p>
 <div className="companion-picker">{companionIds.map(id=><label key={id} className="companion-choice"><input type="radio" name="companion" value={id} checked={chosen===id} onChange={()=>setChosen(id)}/>{id==='none'?<span className="no-avatar" aria-hidden="true">♡</span>:<Avatar id={id}/>}<span>{id==='none'?'Sin companion':characters[id].name}</span>{id!=='none'&&<small>{characters[id].species}</small>}</label>)}</div>
 {chosen!=='none'&&<p>{characters[chosen].personality}.</p>}
 <label htmlFor="companion-position">Posición de ayuda</label><select id="companion-position" name="companionPosition" defaultValue={prefs.companionPosition??'right'}><option value="right">Arriba a la derecha</option><option value="left">Arriba a la izquierda</option></select>
 <label htmlFor="companion-size">Tamaño del companion</label><select id="companion-size" name="companionSize" defaultValue={prefs.companionSize??'normal'}><option value="small">Pequeño</option><option value="normal">Normal</option><option value="large">Grande</option></select>
 <label className="check"><input type="checkbox" name="companionMotion" defaultChecked={prefs.companionMotion??false}/>Animaciones suaves (opcionales)</label>
 <label>Mensajes del companion<select name="companionTalk" defaultValue={prefs.companionTalk??'manual'}><option value="manual">Solo al pulsar</option><option value="daily">Saludo según la hora</option><option value="contextual">Según mi ánimo registrado y la hora</option></select></label>
 <label className="check"><input type="checkbox" name="easterEggs" defaultChecked={prefs.easterEggs??false}/>Pequeñas sorpresas del bosque (opcional)</label>
 <details><summary>Cumpleaños opcional (solo día y mes)</summary><label>Mes<input type="number" name="birthdayMonth" min="1" max="12" defaultValue={prefs.birthdayMonth}/></label><label>Día<input type="number" name="birthdayDay" min="1" max="31" defaultValue={prefs.birthdayDay}/></label></details>
 <p><small>La baja estimulación oculta las ilustraciones y animaciones.</small></p></fieldset>;
}
export function CompanionMoment({id,prefs,data,now=new Date(),crisis=false}:{id:Exclude<CompanionId,'none'>;prefs:Data['prefs'];data?:Data;now?:Date;crisis?:boolean}){
 const [step,setStep]=useState(-1);
 const character=characters[id],context=companionContext(data,now,crisis,step>=0);
 const protective=['distress','low','calm'].includes(context);
 const legacy=prefs.companionTalk===undefined||prefs.companionTalk==='manual';
 const message=protective?dialogue(id,context,now,Math.max(step,0)):step<0&&legacy?character.greeting:step>=0&&legacy&&step<3?character.replies[step]:dialogue(id,context,now,Math.max(step,0));
 const cue=!crisis&&!data?.activeCrisis&&(prefs.companionTalk==='contextual'||step>=0)&&step===0?emotionCue(data,now):undefined;
 return <div className="companion-moment"><button type="button" className="companion-touch" aria-label={'Saludar a '+character.name} onClick={()=>setStep(v=>v+1)}><Avatar key={step} id={id} expression={step>=0&&!protective?'affection':expressionFor(context)} motion={!!prefs.companionMotion&&step>=0&&!protective}/></button><div><strong>{character.name}</strong><p role="status">{cue??message}</p></div></div>;
}
