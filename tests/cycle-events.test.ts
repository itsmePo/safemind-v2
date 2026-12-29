import {it,expect} from 'vitest';
import {emptyData} from '../src/model';
import {initialDraft,saveCycleEvent,pillDay,pillDue,markMenstrualDay} from '../src/cycle-events';
import {cycleOverview} from '../src/cycle';
it('registra menstruación real, emociones y sangrado por separado sin perder otros registros',()=>{
 const date='2026-12-29';let d=emptyData();
 d=saveCycleEvent(d,date,{...initialDraft(),choices:{period:['Inicio del periodo'],flow:['Manchado'],mood:['Feliz'],symptoms:['Cólicos'],discharge:['Acuoso']},clots:true,pain:'4'},date);
 expect(d.periods?.[0]?.start).toBe(date);expect(d.entries[0]).toMatchObject({flow:'Manchado',cycleMood:['Feliz'],symptoms:['Cólicos'],discharge:'Acuoso',coagulos:true,pain:4});
 expect(()=>saveCycleEvent(d,date,{...initialDraft(),choices:{period:['Inicio del periodo']}},date)).toThrow();
 d=saveCycleEvent(d,date,{...initialDraft(),choices:{period:['Fin del periodo']}},date);expect(d.periods?.[0]?.end).toBe(date);
 expect(()=>saveCycleEvent(d,date,initialDraft(),date)).toThrow();
 expect(()=>saveCycleEvent(d,'2026-12-30',{...initialDraft(),choices:{flow:['Ligero']}},date)).toThrow();
});
it('mantiene una toma diaria editable, pauta opcional y no predice con anticonceptivos ni modo SOP',()=>{
 const date='2026-12-29',d=emptyData();d.prefs.modules.push('cycle');d.prefs.pillPlan={enabled:true,name:'Mi pauta',time:'20:00',reminder:true,start:date,activeDays:3,restDays:1};
 expect(pillDue(d,new Date(2026,11,29,21))).toBe(true);
 let next=saveCycleEvent(d,date,{...initialDraft(),choices:{pill:['Tomada']},pillTime:'20:15'},date);expect(pillDay(next,date).recorded).toMatchObject({pillStatus:'Tomada',pillTime:'20:15'});expect(pillDue(next,new Date(2026,11,29,21))).toBe(false);expect(pillDay(next,'2027-01-01').rest).toBe(true);
 next=saveCycleEvent(next,date,{...initialDraft(),choices:{pill:['Fuera de horario']},pillTime:'21:00'},date);expect(next.entries).toHaveLength(1);expect(pillDay(next,date).recorded?.pillStatus).toBe('Fuera de horario');
 expect(cycleOverview(next,date).range).toBeNull();next.prefs.cycleMode='sop';next.prefs.pillPlan!.enabled=false;expect(cycleOverview(next,date).range).toBeNull();
});

it('marca exactamente un día, une días contiguos sin inventar huecos y conserva las notas',()=>{
 const today='2026-09-12',d=emptyData();
 let next=markMenstrualDay(d,'2026-09-08',today);
 expect(next.periods).toHaveLength(1);expect(next.periods?.[0]).toMatchObject({start:'2026-09-08',end:'2026-09-08'});
 next={...next,periods:[{...next.periods![0]!,notes:'Primera nota'}]};
 next=markMenstrualDay(next,'2026-09-10',today);
 expect(next.periods).toHaveLength(2); // El 9 no se presupone.
 next={...next,periods:next.periods!.map(p=>p.start==='2026-09-10'?{...p,notes:'Segunda nota'}:p)};
 next=markMenstrualDay(next,'2026-09-09',today);
 expect(next.periods).toHaveLength(1);expect(next.periods?.[0]).toMatchObject({start:'2026-09-08',end:'2026-09-10',notes:'Primera nota\n\nSegunda nota'});
 expect(markMenstrualDay(next,'2026-09-09',today)).toEqual(next);
 expect(()=>markMenstrualDay(next,'2026-09-13',today)).toThrow();
 expect(()=>saveCycleEvent(next,'2026-09-13',{...initialDraft(),choices:{pill:['Tomada']}},today)).toThrow();
});
it('corrige una toma sin duplicarla ni asignar una hora ficticia',()=>{
 const date='2026-09-08',d=emptyData();
 let next=saveCycleEvent(d,date,{...initialDraft(),choices:{pill:['Tomada']},pillTime:'07:15'},date);
 next=saveCycleEvent(next,date,{...initialDraft(),choices:{pill:['Tomada']}},date);
 expect(next.entries).toHaveLength(1);expect(pillDay(next,date).recorded?.pillTime).toBe('07:15');
 next=saveCycleEvent(next,date,{...initialDraft(),choices:{pill:['Olvidada']}},date);
 expect(next.entries).toHaveLength(1);expect(pillDay(next,date).recorded?.pillTime).toBeUndefined();
});

it('edita una sola categoría de un evento compuesto sin duplicarlo ni perder campos originales',async()=>{
 const {draftFromCycle,editCycleEvent}=await import('../src/cycle-events');const day='2026-09-08';
 const d=saveCycleEvent(emptyData(),day,{...initialDraft(),choices:{mood:['Feliz'],flow:['Manchado'],symptoms:['Cólicos'],discharge:['Acuoso']},notes:'Nota original',pain:'4',clots:true},day);
 const e=d.entries[0]!;if(e.kind!=='cycle')throw Error('tipo incorrecto');
 const draft=draftFromCycle(e);
 const next=editCycleEvent(d,e,day,{...draft,choices:{...draft.choices,flow:['Ligero']}},['flow'],day);
 expect(next.entries).toHaveLength(1);expect(next.entries[0]).toMatchObject({...e,flow:'Ligero',bleedingAbsent:undefined});
 const cleared=editCycleEvent(next,next.entries[0] as typeof e,day,{...draft,choices:{...draft.choices,symptoms:[]},pain:''},['symptoms'],day);
 expect(cleared.entries[0]).toMatchObject({id:e.id,flow:'Ligero',symptoms:[],pain:undefined,notes:'Nota original',discharge:'Acuoso'});
 expect(()=>editCycleEvent(d,e,'2026-09-09',draft,[],day)).toThrow();
});
