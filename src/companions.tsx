import {useState} from 'react';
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
export function Avatar({id,accessory='none',motion=false}:{id:Exclude<CompanionId,'none'>;accessory?:keyof typeof accessories;motion?:boolean}){
 return <span className={'avatar'+(motion?' avatar-motion':'')} aria-hidden="true"><img src={import.meta.env.BASE_URL+'companions/'+id+'.webp'} alt="" width="240" height="240" draggable={false}/>{accessory!=='none'&&<span className="accessory">{symbols[accessory]}</span>}</span>;
}
export function CompanionPreferences({prefs}:{prefs:Data['prefs']}){
 const [chosen,setChosen]=useState(prefs.companion);
 return <fieldset><legend>Companion</legend><p>Elige quién te acompaña, sin obligaciones. Siempre tendrás acceso a ayuda.</p>
 <div className="companion-picker">{companionIds.map(id=><label key={id} className="companion-choice"><input type="radio" name="companion" value={id} checked={chosen===id} onChange={()=>setChosen(id)}/>{id==='none'?<span className="no-avatar" aria-hidden="true">♡</span>:<Avatar id={id}/>}<span>{id==='none'?'Sin companion':characters[id].name}</span>{id!=='none'&&<small>{characters[id].species}</small>}</label>)}</div>
 {chosen!=='none'&&<p>{characters[chosen].personality}.</p>}
 <label htmlFor="companion-position">Posición de ayuda</label><select id="companion-position" name="companionPosition" defaultValue={prefs.companionPosition??'right'}><option value="right">Abajo a la derecha</option><option value="left">Abajo a la izquierda</option></select>
 <label htmlFor="companion-accessory">Accesorio</label><select id="companion-accessory" name="companionAccessory" defaultValue={prefs.companionAccessory??'none'}>{Object.entries(accessories).map(([v,n])=><option key={v} value={v}>{n}</option>)}</select>
 <label className="check"><input type="checkbox" name="companionMotion" defaultChecked={prefs.companionMotion??false}/>Animaciones suaves (opcionales)</label>
 <label className="check"><input type="checkbox" name="playful" defaultChecked={prefs.playful??false}/>Pequeños detalles de juego (sin puntos ni rachas)</label>
 <p><small>La baja estimulación oculta las ilustraciones y animaciones. Los accesorios son libres y nunca caducan.</small></p></fieldset>;
}
export function CompanionMoment({id,prefs}:{id:Exclude<CompanionId,'none'>;prefs:Data['prefs']}){
 const [step,setStep]=useState(-1);
 const character=characters[id];
 return <div className="companion-moment"><Avatar key={step} id={id} motion={prefs.companionMotion&&step>=0} accessory={prefs.companionAccessory}/><div><strong>{character.name} · {character.species}</strong><p role="status">{step<0?character.greeting:character.replies[step%3]}{prefs.playful&&step>=0&&<span aria-hidden="true"> ✦</span>}</p></div><button type="button" onClick={()=>setStep(v=>v+1)}>Dar cariño a {character.name} (opcional)</button></div>;
}
