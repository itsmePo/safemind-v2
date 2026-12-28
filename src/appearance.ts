import type {CSSProperties} from 'react';
import type {Data} from './model';
export type Theme=Data['prefs']['theme'];
export type TextSize=NonNullable<Data['prefs']['textSize']>;
type Palette={name:string;bg:string;card:string;text:string;accent:string;on:string;border:string;tint:string};
const p=(name:string,bg:string,card:string,text:string,accent:string,on:string,border:string,tint:string):Palette=>({name,bg,card,text,accent,on,border,tint});
export const themes:Record<Theme,{name:string;palettes:Palette[]}>={
 organic:{name:'Orgánico',palettes:[
  p('Bambú','#f1f3e8','#fffef7','#25382e','#315b40','#fff','#71816e','#e1e9d4'),
  p('Tierra','#f5eee4','#fffaf4','#42352b','#805535','#fff','#8b7866','#eadbc8'),
  p('Río','#e8f2ef','#fafffd','#253b3a','#315f60','#fff','#708583','#d5e9e3'),
  p('Lavanda','#f2edf5','#fffbff','#40364b','#65517c','#fff','#837489','#e8deee')]},
 night:{name:'Nocturno',palettes:[
  p('Luna','#171b28','#242a3b','#eff0fa','#c2b6f0','#1b1929','#8792ab','#333950'),
  p('Bosque','#152a2a','#203839','#e8f5ed','#a9e3cc','#112522','#829c94','#2b4744'),
  p('Nebulosa','#241b2c','#33283d','#f6eafa','#e0adee','#271a31','#9b86a4','#493752'),
  p('Océano','#111d35','#1e2e48','#edf3ff','#a5c9f4','#131e31','#849bb8','#2a4262')]},
 happy:{name:'Atmosférico',palettes:[
  p('Amanecer','#fff1e9','#fffafa','#503646','#955376','#fff','#a37486','#f9dfe9'),
  p('Miel','#fff0d9','#fffaf0','#503c25','#8a4c26','#fff','#98785b','#f8dfba'),
  p('Pradera','#e7f6ec','#f7fff9','#264637','#37654e','#fff','#648b75','#d3eddc'),
  p('Nube','#f4eaff','#fffbff','#48365c','#70518b','#fff','#947ba5','#e9dcf9')]},
 minimal:{name:'Minimalista',palettes:[
  p('Papel','#f5f5f5','#fff','#222','#333','#fff','#767676','#e7e7e7'),
  p('Arena','#f0ede7','#fff','#39342d','#51483b','#fff','#817b71','#e8e3d9'),
  p('Pizarra','#eaf0f3','#fff','#23333d','#384f5c','#fff','#73828a','#dfe7ed'),
  p('Ceniza','#f1eef2','#fff','#39343d','#4b4352','#fff','#837b89','#e6e1e8')]}
};
export const textSizes:Record<TextSize,number>={normal:1,large:1.15,xlarge:1.3};
export function effectivePalette(theme:Theme,index:number,contrast=false,low=false):Palette{
 if(contrast)return theme==='night'&&!low?p('Contraste alto','#000','#101010','#fff','#fff','#000','#fff','#242424'):p('Contraste alto','#fff','#fff','#000','#000','#fff','#000','#eee');
 if(low)return themes.minimal.palettes[0]!;
 return themes[theme].palettes[index]??themes[theme].palettes[0]!;
}
export function appearanceStyle(theme:Theme,index:number,contrast=false,low=false,size:TextSize='normal'):CSSProperties{
 const palette=effectivePalette(theme,index,contrast,low);
 return Object.fromEntries([...Object.entries(palette).filter(([k])=>k!=='name').map(([k,v])=>['--'+k,v]),['--text-scale',textSizes[size]]]) as CSSProperties;
}
