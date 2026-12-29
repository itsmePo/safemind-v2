import Dexie, { type Table } from 'dexie';
import { z } from 'zod';
import { dataSchema, type Data } from './model';

const encoder=new TextEncoder(), decoder=new TextDecoder('utf-8',{fatal:true});
const b64=(b:Uint8Array)=>{let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s);};
const unb64=(s:string)=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
const random=(size:number)=>crypto.getRandomValues(new Uint8Array(size));
const envelopeSchema=z.object({
  format:z.literal('safemind-v2-vault'),version:z.literal(1),
  iterations:z.literal(600000),salt:z.string().length(24),iv:z.string().length(16),
  ciphertext:z.string().min(24).max(24_000_000), revision:z.number().int().nonnegative().safe()
}).strict();
export type Envelope=z.infer<typeof envelopeSchema>;
export type Session={key:CryptoKey; salt:string; revision:number; stamp:string; data:Data};
const auth=(v:Pick<Envelope,'format'|'version'|'iterations'|'salt'|'revision'>)=>encoder.encode(JSON.stringify([v.format,v.version,v.iterations,v.salt,v.revision]));
async function derive(password:string,salt:string):Promise<CryptoKey>{
  if(password.length>512) throw Error('Contraseña demasiado larga');
  const material=await crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',salt:unb64(salt),iterations:600000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
export function parseEnvelope(input:unknown):Envelope {
  const e=envelopeSchema.parse(input);
  if(unb64(e.salt).length!==16 || unb64(e.iv).length!==12 || unb64(e.ciphertext).length<16)throw Error('Copia inválida');
  return e;
}
export async function seal(data:Data,key:CryptoKey,salt:string,revision:number):Promise<Envelope>{
  const payload=dataSchema.parse(data);
  const iv=random(12);
  const h={format:'safemind-v2-vault' as const,version:1 as const,iterations:600000 as const,salt,revision};
  const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:auth(h)},key,encoder.encode(JSON.stringify(payload)));
  return parseEnvelope({...h,iv:b64(iv),ciphertext:b64(new Uint8Array(cipher))});
}
export async function createVault(data:Data,password:string,minLength=12):Promise<{session:Session;envelope:Envelope}>{
  if(password.length<minLength)throw Error('Elige una contraseña de al menos '+minLength+' caracteres.');
  const salt=b64(random(16)),key=await derive(password,salt);
  const envelope=await seal(data,key,salt,0);
  return {session:{key,salt,revision:0,stamp:envelope.ciphertext,data:dataSchema.parse(data)},envelope};
}
export async function unlock(input:unknown,password:string):Promise<Session>{
  const e=parseEnvelope(input),key=await derive(password,e.salt);
  const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(e.iv),additionalData:auth(e)},key,unb64(e.ciphertext));
  return {key,salt:e.salt,revision:e.revision,stamp:e.ciphertext,data:dataSchema.parse(JSON.parse(decoder.decode(plain)))};
}
export type AccessMode='none'|'pin'|'phrase';
export type AccessConfig={mode:'none';token:string}|{mode:'pin'|'phrase'};
const accessSchema=z.discriminatedUnion('mode',[z.object({mode:z.literal('none'),token:z.string().min(32).max(128)}),z.object({mode:z.literal('pin')}),z.object({mode:z.literal('phrase')})]);
export function makeAccess(mode:AccessMode):AccessConfig{return mode==='none'?{mode,token:b64(random(32))}:{mode};}
export const isValidPin=(credential:string)=>/^\d{4,8}$/.test(credential);
export function accessSecret(config:AccessConfig,credential:string):string{
 if(config.mode==='none')return config.token;
 if(config.mode==='pin'){if(!isValidPin(credential))throw Error('Introduce un PIN de 4 a 8 cifras.');return 'kodama-pin-v1:'+credential;}
 return credential;
}
type Row={id:'vault'; envelope:Envelope;access?:AccessConfig};
export class VaultDB extends Dexie {
  vault!:Table<Row,'vault'>; mirror!:Table<Row,'vault'>;
  constructor(name='safemind-v2-vault'){super(name);this.version(1).stores({vault:'id'});this.version(2).stores({vault:'id',mirror:'id'}).upgrade(async tx=>{const row=await tx.table('vault').get('vault');if(row)await tx.table('mirror').put(row);});}
  async read():Promise<Envelope|undefined>{return (await this.vault.get('vault'))?.envelope;}
  async readAccess():Promise<AccessConfig>{const row=await this.vault.get('vault')??await this.mirror.get('vault');return row?.access?accessSchema.parse(row.access):{mode:'phrase'};}
  async readMirror():Promise<Envelope|undefined>{return (await this.mirror.get('vault'))?.envelope;}
  async hasMirror():Promise<boolean>{return !!(await this.readMirror());}
  async ensureMirror(session:Session):Promise<boolean>{
    const primary=await this.vault.get('vault');
    if(!primary||primary.envelope.revision!==session.revision||primary.envelope.salt!==session.salt||primary.envelope.ciphertext!==session.stamp)return false;
    const replica=await this.mirror.get('vault');
    if(JSON.stringify(replica)===JSON.stringify(primary))return true;
    try{const e=parseEnvelope(primary.envelope);const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(e.iv),additionalData:auth(e)},session.key,unb64(e.ciphertext));dataSchema.parse(JSON.parse(decoder.decode(plain)));}catch{return false;}
    return this.transaction('rw',this.vault,this.mirror,async()=>{
      if(JSON.stringify(await this.vault.get('vault'))!==JSON.stringify(primary))return false;
      await this.mirror.put(primary);return true;
    });
  }
  async recover(password:string):Promise<Session>{
    const primary=await this.read(),backupRow=await this.mirror.get('vault'),backup=backupRow?.envelope;
    if(!backup)throw Error('No hay copia local de recuperación.');
    const session=await unlock(backup,password);
    // Never roll back an authenticated primary, even if the mirror is older.
    if(primary){let valid=false;try{await unlock(primary,password);valid=true;}catch{/* damaged or different phrase */}if(valid)throw Error('El espacio principal es válido. Ábrelo normalmente.');}
    if(primary && (primary.revision!==backup.revision||primary.salt!==backup.salt))throw Error('La copia local no coincide con la revisión actual. Usa una copia externa.');
    await this.transaction('rw',this.vault,this.mirror,async()=>{if(JSON.stringify(await this.read())!==JSON.stringify(primary)||JSON.stringify((await this.mirror.get('vault'))?.envelope)!==JSON.stringify(backup))throw Error('Los datos han cambiado en otra pestaña.');await this.vault.put({id:'vault',envelope:backup,access:backupRow?.access});});
    return session;
  }
  async replace(envelope:Envelope,expected?:Envelope,recoveryMirror?:Envelope,access?:AccessConfig):Promise<void>{
    const value=parseEnvelope(envelope);
    await this.transaction('rw',this.vault,this.mirror,async()=>{
      const current=await this.read();
      if(!current&&!expected&&await this.hasMirror()&&!recoveryMirror)throw Error('Existe una copia local. Recupera el espacio antes de crear otro.');
      if(recoveryMirror&&JSON.stringify((await this.mirror.get('vault'))?.envelope)!==JSON.stringify(recoveryMirror))throw Error('Los datos han cambiado en otra pestaña.');
      if(JSON.stringify(current)!==JSON.stringify(expected))throw Error('Los datos han cambiado en otra pestaña. Bloquea y vuelve a entrar.');
      const config=access??await this.readAccess();const row:Row={id:'vault',envelope:value,access:accessSchema.parse(config)};await this.vault.put(row);await this.mirror.put(row);
    });
  }
  async remove(expected:Envelope):Promise<void>{
    await this.transaction('rw',this.vault,this.mirror,async()=>{
      if(JSON.stringify(await this.read())!==JSON.stringify(expected))throw Error('Los datos han cambiado. Vuelve a abrir el espacio.');
      await this.vault.delete('vault');await this.mirror.delete('vault');
    });
  }
}
export async function commit(db:VaultDB,session:Session,data:Data):Promise<Session>{
  const previous=await db.read();
  if(!previous||previous.revision!==session.revision||previous.salt!==session.salt||previous.ciphertext!==session.stamp)throw Error('Datos modificados en otro lugar. Vuelve a abrir el espacio.');
  const revision=session.revision+1;
  const next=await seal(data,session.key,session.salt,revision);
  await db.replace(next,previous);
  return {...session,revision,stamp:next.ciphertext,data:dataSchema.parse(data)};
}

// Reautenticación y reemplazo atómico: la bóveda anterior sigue intacta si algo falla.
export async function changePassphrase(db:VaultDB,session:Session,current:string,next:string):Promise<Session>{
 if(next.length<8)throw Error('Elige una contraseña de al menos 8 caracteres.');
 if(next===current)throw Error('Elige una frase distinta a la actual.');
 const previous=await db.read();
 if(!previous||previous.revision!==session.revision||previous.salt!==session.salt||previous.ciphertext!==session.stamp)throw Error('Datos modificados en otro lugar. Vuelve a abrir el espacio.');
 let verified:Session;
 try{verified=await unlock(previous,current);}catch{throw Error('La frase de acceso actual es incorrecta.');}
 const created=await createVault(verified.data,next,8);
 const salt=created.session.salt,key=created.session.key,revision=previous.revision+1;
 const envelope=await seal(verified.data,key,salt,revision);
 await db.replace(envelope,previous);
 return {key,salt,revision,stamp:envelope.ciphertext,data:verified.data};
}

// The unprotected mode stores a random local key next to the encrypted envelope.
// It is convenience only, not a protection against access to the browser profile.
export async function changeAccess(db:VaultDB,session:Session,current:string,mode:AccessMode,next:string):Promise<{session:Session;access:AccessConfig}>{
 const previous=await db.read();
 if(!previous||previous.revision!==session.revision||previous.ciphertext!==session.stamp||previous.salt!==session.salt)throw Error('Datos modificados en otro lugar. Vuelve a abrir el espacio.');
 const old=await db.readAccess();let verified:Session;
 try{verified=await unlock(previous,accessSecret(old,current));}catch{throw Error('La credencial actual es incorrecta.');}
 const access=makeAccess(mode),created=await createVault(verified.data,accessSecret(access,next),mode==='phrase'?8:12);
 const {key,salt}=created.session,revision=previous.revision+1;
 const envelope=await seal(verified.data,key,salt,revision);
 await db.replace(envelope,previous,undefined,access);
 return {session:{key,salt,revision,stamp:envelope.ciphertext,data:verified.data},access};
}
