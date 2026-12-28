import {it,expect} from 'vitest';
import {emptyData} from '../src/model';
import {initialDraft,saveCycleEvent,pillDay,pillDue} from '../src/cycle-events';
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
