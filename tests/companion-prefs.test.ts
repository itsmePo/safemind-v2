import {describe,it,expect} from 'vitest';
import {companionIds,dataSchema,emptyData} from '../src/model';
describe('preferencias de companion',()=>{
 it('permite recuperar datos de las versiones anteriores sin campos nuevos',()=>{
  const existing=emptyData();existing.prefs.companion='momo';
  expect(dataSchema.parse(existing)).toEqual(existing);
 });
 it('admite los nueve companions y la desactivación, con preferencias independientes',()=>{
  expect(companionIds).toHaveLength(10);
  for(const companion of companionIds){
   const data=emptyData();Object.assign(data.prefs,{companion,companionPosition:'left',companionMotion:true,companionAccessory:'flower',playful:true,quickMood:true,privateHome:true});
   expect(dataSchema.parse(data).prefs).toEqual(data.prefs);
  }
 });
 it('rechaza valores desconocidos y conserva el companion al activar baja estimulación',()=>{
  const data=emptyData();data.prefs.companion='nami';data.prefs.lowStim=true;
  expect(dataSchema.parse(data).prefs.companion).toBe('nami');
  expect(dataSchema.safeParse({...data,prefs:{...data.prefs,companion:'unknown'}}).success).toBe(false);
  expect(dataSchema.safeParse({...data,prefs:{...data.prefs,companionPosition:'unknown'}}).success).toBe(false);
 });
});
