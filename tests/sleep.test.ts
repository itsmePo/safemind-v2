import {describe,it,expect} from 'vitest';
import {sleepInterval,sleepMinutesForDay} from '../src/sleep';
import {emptyData,saveEntry,localDate,dataSchema,type Entry} from '../src/model';
import {unmarkMenstrualDay,markMenstrualDay} from '../src/cycle-events';
describe('descanso anotado por horarios',()=>{
 const now=new Date(2026,11,30,18);
 it('calcula noche anterior y siesta en la fecha de despertar',()=>{
  expect(sleepInterval('2026-12-30','23:30','07:45',now)).toMatchObject({minutes:495,startDay:'2026-12-29',overnight:true});
  expect(sleepInterval('2026-12-30','14:00','14:45',now)).toMatchObject({minutes:45,overnight:false});
 });
 it('rechaza horas futuras e iguales sin inventar duración',()=>{
  expect(()=>sleepInterval('2026-12-30','16:00','19:00',now)).toThrow();
  expect(()=>sleepInterval('2026-12-30','08:00','08:00',now)).toThrow();
  expect(()=>sleepInterval('2026-12-30','8:00','09:00',now)).toThrow();
 });
 it('conserva horarios y registros antiguos y suma solo el día seleccionado',()=>{
  const entry=(date:string,minutes:number,interval?:{start:string;end:string}):Entry=>({kind:'sleep',id:crypto.randomUUID(),date,title:'Descanso',notes:'',createdAt:now.toISOString(),minutes,sleepInterval:interval});
  let d=saveEntry(emptyData(),entry('2026-12-30',495,{start:'23:30',end:'07:45'}),localDate(now));d=saveEntry(d,entry('2026-12-30',45),localDate(now));d=saveEntry(d,entry('2026-12-29',60),localDate(now));
  d=dataSchema.parse(JSON.parse(JSON.stringify(d)));expect(sleepMinutesForDay(d,'2026-12-30')).toBe(540);expect(sleepMinutesForDay(d,'2026-12-28')).toBeNull();expect(d.entries[0]).toMatchObject({sleepInterval:{start:'23:30',end:'07:45'}});
 });
});
describe('corregir un día menstrual',()=>{
 it('divide solo el intervalo seleccionado y conserva las notas',()=>{
  const today='2026-12-30';let d=emptyData();
  for(const date of ['2026-12-25','2026-12-26','2026-12-27'])d=markMenstrualDay(d,date,today);
  d={...d,periods:d.periods!.map(p=>({...p,notes:'nota anterior'}))};
  d=unmarkMenstrualDay(d,'2026-12-26',today);
  expect(d.periods?.map(p=>[p.start,p.end,p.notes])).toEqual([['2026-12-25','2026-12-25','nota anterior'],['2026-12-27','2026-12-27','']]);
  d=unmarkMenstrualDay(d,'2026-12-25',today);expect(d.periods).toHaveLength(1);
 });
});
