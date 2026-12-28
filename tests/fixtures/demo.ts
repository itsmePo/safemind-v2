// Exclusivamente para pruebas. No se importa en src ni se incluye en dist.
import {dataSchema,emptyData,kinds,localDate,type Entry,type Data} from '../../src/model';
export const demoPhrase='kodama datos inventados solo pruebas';
export function demoData(now=new Date()):Data{
 const day=(offset:number)=>{const d=new Date(now);d.setDate(d.getDate()+offset);return localDate(d);};
 const common=(offset:number,title:string)=>({id:crypto.randomUUID(),date:day(offset),title:'Ejemplo: '+title,notes:'Nota ficticia para verificar la aplicación.',createdAt:new Date(now).toISOString()});
 const entries:Entry[]=[
  {...common(0,'Emoción'),kind:'mood',rating:3,tags:['ejemplo']},
  {...common(-1,'Momento difícil'),kind:'crisis',intensity:4,duration:12,strategies:['Pausa']},
  {...common(-2,'Diario'),kind:'journal'},
  {...common(-3,'Ciclo'),kind:'cycle',flow:'Ligero'},
  {...common(-4,'Descanso'),kind:'sleep',minutes:450},
  {...common(-5,'Hábito'),kind:'habit',completed:true}
 ];
 const base=emptyData();
 return dataSchema.parse({...base,entries,periods:[{id:crypto.randomUUID(),start:day(-4),end:day(-2),notes:'Periodo inventado'}],prefs:{...base.prefs,name:'Datos de ejemplo',onboarded:true,modules:[...kinds],companion:'momo',favorites:['journal','mood'],quickMood:true},supportPlan:{signs:'Ejemplo de señal',coping:'Ejemplo de pausa',places:'Lugar ficticio',reachOut:'Ejemplo de persona de apoyo',urgent:'Ejemplo: buscar ayuda profesional'},contacts:[{id:crypto.randomUUID(),name:'Contacto ficticio (no llamar)',phone:'000000000',relationship:'Ejemplo',preferred:true}],plan:'Plan inventado para pruebas.'});
}
