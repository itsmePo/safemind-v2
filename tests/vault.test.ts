import 'fake-indexeddb/auto';
import {describe,it,expect,afterEach} from 'vitest';
import {createVault,unlock,parseEnvelope,seal,VaultDB,commit} from '../src/vault';
import {emptyData,saveEntry} from '../src/model';
const pass='una frase de acceso muy larga';
const dbs:VaultDB[]=[];
function openDB(){const db=new VaultDB('test-'+crypto.randomUUID());dbs.push(db);return db;}
afterEach(async()=>{for(const db of dbs.splice(0)){await db.delete();}});
describe('bóveda cifrada',()=>{
 it('acepta PIN de 4 a 8 cifras conservando la derivación de los antiguos',async()=>{
   const {isValidPin,accessSecret,changeAccess}=await import('../src/vault');
   expect(['1234','12345','123456','1234567','12345678'].every(isValidPin)).toBe(true);
   for(const invalid of ['123','123456789','12a4',' 1234'])expect(()=>accessSecret({mode:'pin'},invalid)).toThrow('PIN');
   expect(accessSecret({mode:'pin'},'123456')).toBe('kodama-pin-v1:123456');
   const db=openDB(),data={...emptyData(),plan:'conservar'};
   const {envelope,session}=await createVault(data,pass);await db.replace(envelope);
   const pin=await changeAccess(db,session,pass,'pin','2468');
   db.close();await db.open();expect((await unlock(await db.read(),accessSecret(await db.readAccess(),'2468'))).data).toEqual(data);
   await expect(unlock(await db.read(),accessSecret(pin.access,'2469'))).rejects.toThrow();
 });
 it('rechaza frases demasiado cortas',async()=>{await expect(createVault(emptyData(),'corta')).rejects.toThrow();});
 it('cifra, impide el acceso con otra frase y restaura exactamente',async()=>{
   const data={...emptyData(),plan:'texto muy privado'};
   const {envelope}=await createVault(data,pass);
   expect(JSON.stringify(envelope)).not.toContain('texto muy privado');
   expect(await unlock(envelope,pass)).toMatchObject({data});
   await expect(unlock(envelope,'frase incorrecta')).rejects.toThrow();
 });
 it('usa IV distintos y autentica los metadatos',async()=>{
   const {envelope,session}=await createVault(emptyData(),pass);
   const second=await seal(session.data,session.key,session.salt,0);
   expect(second.iv).not.toBe(envelope.iv);
   await expect(unlock({...envelope,revision:1},pass)).rejects.toThrow();
   const bytes=Uint8Array.from(atob(envelope.ciphertext),c=>c.charCodeAt(0));bytes[0]=bytes[0]!^1;
   await expect(unlock({...envelope,ciphertext:btoa(String.fromCharCode(...bytes))},pass)).rejects.toThrow();
   expect(()=>parseEnvelope({...envelope,iterations:1})).toThrow();
   expect(()=>parseEnvelope({...envelope,salt:'AAAAAAAAAAAAAAAAAAAAAAAA'})).toThrow();
 });
 it('persiste en IndexedDB, recupera tras reabrir y protege de escrituras antiguas',async()=>{
   const db=openDB(),{envelope,session}=await createVault(emptyData(),pass);await db.replace(envelope);
   const copy=await unlock(await db.read(),pass);
   const data=saveEntry(session.data,{id:crypto.randomUUID(),kind:'journal',date:'2026-12-28',title:'Secreto',notes:'privado',createdAt:new Date().toISOString()});
   const next=await commit(db,session,data);expect(next.revision).toBe(1);
   await expect(commit(db,copy,emptyData())).rejects.toThrow();
   db.close();await db.open();
   const stored=await db.read();expect(stored).toBeDefined();expect(JSON.stringify(stored)).not.toContain('Secreto');
   expect((await unlock(stored,pass)).data).toEqual(data);
   await expect(db.replace(envelope)).rejects.toThrow();
   await expect(db.remove(envelope)).rejects.toThrow();
   await db.remove(stored!);expect(await db.read()).toBeUndefined();
 });
 it('evita que dos escrituras simultáneas sobrescriban datos',async()=>{const db=openDB(),{envelope,session}=await createVault(emptyData(),pass);await db.replace(envelope);const results=await Promise.allSettled([commit(db,session,{...session.data,plan:'a'}),commit(db,session,{...session.data,plan:'b'})]);expect(results.filter(x=>x.status==='fulfilled')).toHaveLength(1);expect(results.filter(x=>x.status==='rejected')).toHaveLength(1);});
});
describe('rotación de frase',()=>{
 it('reautentica y vuelve a cifrar de forma atómica; la copia anterior conserva su clave',async()=>{
   const db=openDB(),data={...emptyData(),plan:'Plan privado',periods:[]};
   const {envelope,session}=await createVault(data,pass);await db.replace(envelope);
   const other='nueva frase para la bóveda';
   const {changePassphrase}=await import('../src/vault');
   await expect(changePassphrase(db,session,'incorrecta',other)).rejects.toThrow('incorrecta');expect(await db.read()).toEqual(envelope);
   await expect(changePassphrase(db,session,pass,'corta')).rejects.toThrow();
   await expect(changePassphrase(db,session,pass,pass)).rejects.toThrow();
   const rotated=await changePassphrase(db,session,pass,other);
   expect(rotated.revision).toBe(1);expect(rotated.salt).not.toBe(session.salt);expect(rotated.data).toEqual(data);expect((await unlock(await db.read(),other)).data).toEqual(data);
   await expect(unlock(await db.read(),pass)).rejects.toThrow();expect((await unlock(envelope,pass)).data).toEqual(data);
   await expect(commit(db,session,emptyData())).rejects.toThrow();
   await expect(changePassphrase(db,session,pass,other)).rejects.toThrow();
 });
});
describe('recuperación redundante',()=>{
 it('migra una base anterior sin modificar el sobre y repara corrupción autenticada',async()=>{
   const db=openDB(),name=db.name;db.close();
   const Dexie=(await import('dexie')).default;
   const old=new Dexie(name);old.version(1).stores({vault:'id'});
   const {envelope}=await createVault({...emptyData(),plan:'original'},pass);
   await old.table('vault').put({id:'vault',envelope});old.close();await db.open();
   expect(await db.readMirror()).toEqual(envelope);
   await expect(db.recover(pass)).rejects.toThrow('válido');
   const damaged={...envelope,ciphertext:envelope.ciphertext.replace(/^./,envelope.ciphertext[0]==='A'?'B':'A')};
   await db.vault.put({id:'vault',envelope:damaged});
   await expect(db.recover('incorrecta')).rejects.toThrow();expect(await db.read()).toEqual(damaged);
   expect((await db.recover(pass)).data.plan).toBe('original');expect(await db.read()).toEqual(envelope);
   await db.vault.delete('vault');await expect(db.replace(envelope)).rejects.toThrow('copia local');
   expect((await db.recover(pass)).data.plan).toBe('original');
   await db.vault.put({id:'vault',envelope:{...damaged,revision:99}});await expect(db.recover(pass)).rejects.toThrow('revisión');
   await db.vault.put({id:'vault',envelope});await db.remove(envelope);expect(await db.hasMirror()).toBe(false);await expect(db.recover(pass)).rejects.toThrow('No hay copia');
 });
 it('la copia refleja borrados y cambios de frase; no conserva snapshots antiguos',async()=>{
   const db=openDB(),{envelope,session}=await createVault({...emptyData(),plan:'borrar'},pass);await db.replace(envelope);
   const next=await commit(db,session,emptyData());expect(await db.readMirror()).toEqual(await db.read());expect((await unlock(await db.readMirror(),pass)).data.plan).toBe('');
   const {changePassphrase}=await import('../src/vault');await changePassphrase(db,next,pass,'otra frase larga y segura');await expect(unlock(await db.readMirror(),pass)).rejects.toThrow();
 });
});
describe('métodos de acceso opcionales',()=>{
 it('migración de frase a PIN y sin bloqueo, conserva datos y rechaza credenciales incorrectas',async()=>{
  const {changeAccess,accessSecret,makeAccess}=await import('../src/vault');
  const db=openDB(),data={...emptyData(),plan:'mantener'};
  const {envelope,session}=await createVault(data,pass);await db.replace(envelope);
  expect(await db.readAccess()).toEqual({mode:'phrase'});
  await expect(changeAccess(db,session,'incorrecta','pin','123456')).rejects.toThrow('incorrecta');
  const pin=await changeAccess(db,session,pass,'pin','123456');
  expect(await db.readAccess()).toEqual({mode:'pin'});
  expect(JSON.stringify(await db.vault.get('vault'))).not.toContain('123456');
  await expect(unlock(await db.read(),accessSecret(pin.access,'654321'))).rejects.toThrow();
  expect((await unlock(await db.read(),accessSecret(pin.access,'123456'))).data).toEqual(data);
  const none=await changeAccess(db,pin.session,'123456','none','');
  db.close();await db.open();const metadata=await db.readAccess();
  expect(metadata.mode).toBe('none');expect((await unlock(await db.read(),accessSecret(metadata,''))).data).toEqual(data);
  const current=await commit(db,none.session,{...data,plan:'guardado sin bloqueo'});
  expect(await db.readAccess()).toEqual(metadata);
  const protectedAgain=await changeAccess(db,current,'','phrase','ochochars');
  expect(await db.readAccess()).toEqual({mode:'phrase'});
  expect((await unlock(await db.read(),'ochochars')).data.plan).toBe('guardado sin bloqueo');
  expect(protectedAgain.session.revision).toBe(4);
  expect(makeAccess('none')).not.toEqual(makeAccess('none'));
 });
});
