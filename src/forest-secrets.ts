import {useEffect,useRef,useState} from 'react';
import {type Data} from './model';
import {moodToday} from './companion-dialogue';
export function useForestSecret(data:Data|undefined,page:string,now:Date){
 const [message,setMessage]=useState(''),taps=useRef(0),last=useRef(0),keys=useRef<string[]>([]),timer=useRef<number|undefined>(undefined),shown=useRef('');
 const mood=moodToday(data,now),allowed=!!data?.prefs.easterEggs&&!data.prefs.lowStim&&!data.prefs.privateHome&&!data.activeCrisis&&page!=='crisis'&&!(mood?.kind==='mood'&&mood.rating!==undefined&&mood.rating<=2);
 const reveal=(msg:string)=>{if(!allowed)return;setMessage(msg);clearTimeout(timer.current);timer.current=window.setTimeout(()=>setMessage(''),8000);};
 useEffect(()=>{if(!allowed){setMessage('');taps.current=0;keys.current=[];return;}const handler=(e:KeyboardEvent)=>{if((e.target as HTMLElement)?.closest('input,textarea,select,[contenteditable]'))return;keys.current=[...keys.current,e.key.toLowerCase()].slice(-10);if(keys.current.join(',')==='arrowup,arrowup,arrowdown,arrowdown,arrowleft,arrowright,arrowleft,arrowright,b,a'){keys.current=[];reveal('Has encontrado el claro secreto del bosque. 🌱');}};window.addEventListener('keydown',handler);return()=>window.removeEventListener('keydown',handler)},[allowed]);
 useEffect(()=>{if(!allowed||page!=='home')return; const day=now.toDateString();if(shown.current===day)return;shown.current=day;if(data?.prefs.birthdayMonth===now.getMonth()+1&&data.prefs.birthdayDay===now.getDate())reveal('Hoy hay un pequeño saludo especial del bosque. Feliz cumpleaños, a tu manera.');else if(now.getMonth()===11&&now.getDate()===31)reveal('El bosque cambia de año a su propio ritmo.');},[allowed,page,now.toDateString()]);
 useEffect(()=>()=>clearTimeout(timer.current),[]);
 return {message:allowed?message:'',tap:()=>{if(!allowed)return;const t=Date.now();taps.current=t-last.current>1400?1:taps.current+1;last.current=t;if(taps.current===7){taps.current=0;reveal('Una semilla secreta. Kodama, creado con cariño por Po. 🌱');}}};
}
