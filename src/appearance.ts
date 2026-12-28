import type {CSSProperties} from 'react';
import type {Data} from './model';
export type Theme=Data['prefs']['theme'];
export type TextSize=NonNullable<Data['prefs']['textSize']>;
type Palette={name:string;bg:string;card:string;text:string;accent:string;on:string;border:string;tint:string};
const p=(name:string,bg:string,card:string,text:string,accent:string,on:string,border:string,tint:string):Palette=>({name,bg,card,text,accent,on,border,tint});
export const themes:Record<Theme,{name:string;palettes:Palette[]}>={
 organic:{name:'Orgánico',palettes:[
  p('Bambú','#f7f3e8','#fffdf7','#354e3a','#355c40','#fff','#71816e','#dce8d3'),
  p('Tierra','#f5eee4','#fffaf4','#42352b','#805535','#fff','#8b7866','#eadbc8'),
  p('Río','#e8f2ef','#fafffd','#253b3a','#315f60','#fff','#708583','#d5e9e3'),
  p('Lavanda','#f2edf5','#fffbff','#40364b','#65517c','#fff','#837489','#e8deee')]},
 night:{name:'Nocturno',palettes:[
  p('Luna','#242936','#333b4c','#edf0f7','#bda4ff','#242936','#a0abc1','#41495c'),
  p('Bosque nocturno','#263932','#344a40','#edf5ee','#a9d8b7','#263932','#91b3a0','#41594b'),
  p('Nebulosa','#342c40','#463a54','#f4edf8','#dbb9eb','#342c40','#b5a2c3','#554865'),
  p('Océano','#263849','#344c61','#edf5ff','#a6cef0','#263849','#9bb9d0','#405b72')]},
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
