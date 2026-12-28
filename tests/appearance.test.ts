import {describe,it,expect} from 'vitest';
import {appearanceStyle,effectivePalette,textSizes,themes,type Theme} from '../src/appearance';
import {dataSchema,emptyData} from '../src/model';
function luminance(hex:string){const h=hex.slice(1);const full=h.length===3?h.split('').map(c=>c+c).join(''):h;const c=[0,2,4].map(i=>parseInt(full.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return c[0]!*0.2126+c[1]!*0.7152+c[2]!*0.0722;}
function ratio(a:string,b:string){const l=[luminance(a),luminance(b)].sort((x,y)=>y-x);return (l[0]!+.05)/(l[1]!+.05);}
describe('paletas y preferencias de accesibilidad',()=>{
 it('define las 16 paletas con contraste de texto AA y bordes distinguibles',()=>{
  let count=0;for(const {palettes} of Object.values(themes))for(const p of palettes){count++;for(const bg of [p.bg,p.card,p.tint])expect(ratio(p.text,bg),p.name+' texto').toBeGreaterThanOrEqual(4.5);expect(ratio(p.on,p.accent),p.name+' botón').toBeGreaterThanOrEqual(4.5);for(const bg of [p.bg,p.card])expect(ratio(p.border,bg),p.name+' borde').toBeGreaterThanOrEqual(3);}
  expect(count).toBe(16);
 });
 it('mantiene el tema oscuro al seleccionar contraste alto salvo en baja estimulación',()=>{expect(effectivePalette('night',1,true).bg).toBe('#000');expect(effectivePalette('night',1,true,true).bg).toBe('#fff');expect(effectivePalette('organic',0,true).text).toBe('#000');});
 it('la baja estimulación mantiene las preferencias y usa la paleta neutra',()=>{for(const t of Object.keys(themes) as Theme[])expect(effectivePalette(t,3,false,true)).toEqual(themes.minimal.palettes[0]);expect(effectivePalette('organic',99)).toEqual(themes.organic.palettes[0]);});
 it('genera tokens idénticos para vista previa y aplicación y permite tres tamaños',()=>{for(const size of ['normal','large','xlarge'] as const){const s=appearanceStyle('happy',2,false,false,size) as Record<string,unknown>;expect(s['--text-scale']).toBe(textSizes[size]);expect(s['--bg']).toBe(themes.happy.palettes[2]!.bg);}});
 it('acepta copias antiguas y valida las preferencias nuevas',()=>{const data=emptyData();expect(dataSchema.parse(data)).toEqual(data);expect(dataSchema.parse({...data,prefs:{...data.prefs,textSize:'xlarge',highContrast:true}}).prefs.textSize).toBe('xlarge');expect(dataSchema.safeParse({...data,prefs:{...data.prefs,textSize:'invalid'}}).success).toBe(false);});
});
