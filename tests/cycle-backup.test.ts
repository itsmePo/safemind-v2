import {it,expect} from 'vitest';
import 'fake-indexeddb/auto';
import {emptyData,saveEntry, type Data} from '../src/model';
import {createVault,VaultDB,unlock} from '../src/vault';
import {cycleOverview,cycleMark,cycleAlert,cycleAssociations,shiftDay} from '../src/cycle';
import {backupDue} from '../src/backup-tools';
import {reportRows} from '../src/reports';
const dates=['2026-01-01','2026-01-29','2026-02-26','2026-03-26'];
const fixture=():Data=>{const d=emptyData();return {...d,prefs:{...d.prefs,modules:['cycle','mood','crisis','sleep'],cycleReminder:true,cycleFertility:true},periods:dates.map(start=>({id:crypto.randomUUID(),start,end:shiftDay(start,3),notes:''}))};};
it('estima un intervalo, marcas distintas, retrasos y no da fechas en ciclos insuficientes o irregulares',()=>{
 const d=fixture(),today='2026-04-04';const c=cycleOverview(d,today);
 expect(c.range).toEqual({start:'2026-04-23',end:'2026-04-23'});expect(c.average).toBe(28);expect(c.bleedingAverage).toBe(4);
 expect(cycleMark(d,'2026-03-27',today)).toBe('period');expect(cycleMark(d,'2026-04-23',today)).toBe('expected');expect(cycleMark(d,'2026-04-09',today)).toBe('ovulation');expect(cycleMark(d,'2026-04-02',today)).toBe('fertile');
 expect(cycleMark({...d,prefs:{...d.prefs,cycleFertility:false}},'2026-04-09',today)).toBeNull();
 expect(cycleAlert(d,'2026-04-20')).toContain('acercarse');expect(cycleAlert(d,'2026-04-26')).toContain('fuera');expect(cycleOverview(d,'2026-04-26').late).toBe(3);expect(cycleOverview(d,'2026-04-26').fertile).toBeNull();
 expect(cycleOverview({...d,periods:d.periods!.slice(0,3)},today).range).toBeNull();
 expect(cycleOverview({...d,periods:[...d.periods!.slice(0,3),{id:crypto.randomUUID(),start:'2026-03-30',end:'2026-04-02',notes:''}]},today).range).not.toBeNull();
 expect(cycleOverview({...d,periods:[...d.periods!.slice(0,3),{id:crypto.randomUUID(),start:'2026-04-10',end:'2026-04-13',notes:''}]},'2026-04-16').range).toBeNull();
 expect(cycleAlert({...d,prefs:{...d.prefs,cycleReminder:false}},'2026-04-26')).toBeNull();expect(cycleOverview(d,'2026-03-27').active).toBe(true);
});
it('mantiene datos íntimos opcionales y solo los exporta al incluir detalles',()=>{
 let d=fixture();d=saveEntry(d,{id:crypto.randomUUID(),date:'2026-03-27',title:'Registro',notes:'',createdAt:'2026-03-27T12:00:00Z',kind:'cycle',temperature:36.4,ovulationTest:'Positivo',sexualActivity:'Sí',contraception:'Método propio'});
 d=saveEntry(d,{id:crypto.randomUUID(),date:'2026-03-27',title:'Ánimo',notes:'',createdAt:'2026-03-27T12:00:00Z',kind:'mood',rating:4});
 const options={start:'2026-03-01',end:'2026-04-01',modules:['cycle' as const],includeNotes:false,includeDetails:false};
 expect(JSON.stringify(reportRows(d,options))).not.toContain('Método propio');expect(JSON.stringify(reportRows(d,{...options,includeDetails:true}))).toContain('Método propio');expect(cycleAssociations(d,'2026-04-04')[0]).toMatchObject({mood:4,moodCount:1});
});
it('recuerda la copia solo si se elige un intervalo',()=>{
 const d=fixture();expect(backupDue(d,'2026-04-04')).toBe(false);d.prefs.backupReminder='7';expect(backupDue(d,'2026-04-04')).toBe(true);d.prefs.backupConfirmedOn='2026-04-01';expect(backupDue(d,'2026-04-07')).toBe(false);expect(backupDue(d,'2026-04-08')).toBe(true);d.prefs.backupReminder='off';expect(backupDue(d,'2026-04-10')).toBe(false);
});
it('repara réplica dañada sin retroceder revisiones y restaura una copia tras borrar la base completa',async()=>{
 const d=fixture(),pass='frase de fichero de prueba',original=await createVault(d,pass),db=new VaultDB('t19-'+crypto.randomUUID());
 try{await db.replace(original.envelope);expect(await db.ensureMirror(original.session)).toBe(true);await db.mirror.delete('vault');expect(await db.ensureMirror(original.session)).toBe(true);expect(await db.readMirror()).toEqual(original.envelope);
 const row=(await db.vault.get('vault'))!;await db.vault.put({...row,envelope:{...row.envelope,iv:'AAAAAAAAAAAAAAAA'}});await db.mirror.delete('vault');expect(await db.ensureMirror(original.session)).toBe(false);expect(await db.readMirror()).toBeUndefined();await db.delete();
 const fresh=new VaultDB('t19-'+crypto.randomUUID());try{expect(await fresh.read()).toBeUndefined();expect(await fresh.ensureMirror(original.session)).toBe(false);const checked=await unlock(JSON.parse(JSON.stringify(original.envelope)),pass);await fresh.replace(original.envelope);expect(checked.data).toEqual(d);expect(await fresh.readMirror()).toEqual(original.envelope);}finally{await fresh.delete();}
 }finally{await db.delete();}
});
