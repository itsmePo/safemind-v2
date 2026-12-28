import {describe,it,expect} from 'vitest';
import {demoData,demoPhrase} from './fixtures/demo';
import {dataSchema,emptyData,kinds} from '../src/model';
import {createVault,unlock} from '../src/vault';
describe('datos de ejemplo aislados',()=>{
 it('incluye los seis módulos con fechas reales de calendario y etiquetas ficticias',()=>{
  const data=demoData(new Date('2026-03-02T12:00:00Z'));
  expect(data.entries.map(e=>e.kind).sort()).toEqual([...kinds].sort());expect(data.entries.every(e=>e.title.startsWith('Ejemplo:'))).toBe(true);
  expect(dataSchema.parse(data)).toEqual(data);expect(emptyData().entries).toEqual([]);expect(emptyData().contacts).toEqual([]);
 });
 it('se puede cifrar y recuperar como una copia de prueba',async()=>{
  const data=demoData(),{envelope}=await createVault(data,demoPhrase);
  expect(JSON.stringify(envelope)).not.toContain('Ejemplo:');
  expect((await unlock(envelope,demoPhrase)).data).toEqual(data);
 });
});
