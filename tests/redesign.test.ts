import {describe,it,expect} from 'vitest';
import {emptyData,dataSchema} from '../src/model';
import {periodWindow} from '../src/personalization';
describe('preferencias del rediseño',()=>{
 it('conserva emociones propias por categoría en datos serializados',()=>{const d=emptyData();d.prefs.customMoods={'2':['Abrumado'],'4':['En calma']};const restored=dataSchema.parse(JSON.parse(JSON.stringify(d)));expect(restored.prefs.customMoods?.['2']).toEqual(['Abrumado']);expect(restored.prefs.customMoods?.['4']).toEqual(['En calma'])});
 it('rechaza categorías inválidas y conserva espacio anterior',()=>{const d=emptyData();expect(dataSchema.safeParse({...d,prefs:{...d.prefs,customMoods:{'6':['x']}}}).success).toBe(false);expect(dataSchema.parse(d)).toEqual(d)});
 it('espera historial suficiente y no estima mientras está activo',()=>{const d=emptyData();expect(periodWindow(d,'2026-04-25')).toBeNull();d.periods=['2026-01-01','2026-01-29','2026-02-26','2026-03-26'].map((start,i)=>({id:crypto.randomUUID(),start,end: ['2026-01-05','2026-02-02','2026-03-02','2026-03-30'][i],notes:''}));expect(periodWindow(d,'2026-04-20')).toEqual({start:'2026-04-23',end:'2026-04-23'});expect(periodWindow(d,'2026-03-27')).toBeNull();d.periods[3]!.end=undefined;expect(periodWindow(d,'2026-04-20')).toBeNull();d.periods[3]!.start='2026-04-15';d.periods[3]!.end='2026-04-19';expect(periodWindow(d,'2026-04-20')).toBeNull()});
});
