import {useState} from 'react';
import {appearanceStyle,themes,textSizes,type Theme,type TextSize} from './appearance';
import type {Data} from './model';
export function AppearanceControls({prefs}:{prefs:Data['prefs']}){
 const [theme,setTheme]=useState(prefs.theme),[palette,setPalette]=useState(prefs.palette),[size,setSize]=useState<TextSize>(prefs.textSize??'normal'),[contrast,setContrast]=useState(prefs.highContrast??false),[low,setLow]=useState(prefs.lowStim);
 return <fieldset className="settings-group"><legend>Apariencia y accesibilidad</legend>
 <label htmlFor="theme-select">Tema</label><select id="theme-select" name="theme" value={theme} onChange={e=>setTheme(e.target.value as Theme)}>{Object.entries(themes).map(([v,t])=><option key={v} value={v}>{t.name}</option>)}</select>
 <label htmlFor="palette-select">Paleta</label><select id="palette-select" name="palette" value={palette} onChange={e=>setPalette(Number(e.target.value))}>{themes[theme].palettes.map((p,i)=><option key={i} value={i}>{p.name}</option>)}</select>
 <div className="palette-options" role="group" aria-label="Muestras de paletas">{themes[theme].palettes.map((p,i)=><button type="button" className="palette-option" key={i} aria-pressed={palette===i} aria-label={'Paleta '+p.name} onClick={()=>setPalette(i)}><span className="swatches" aria-hidden="true">{[p.bg,p.tint,p.accent].map((c,j)=><span key={j} style={{backgroundColor:c}}/>)}</span>{p.name}</button>)}</div>
 <label htmlFor="text-size">Tamaño de texto</label><select id="text-size" name="textSize" value={size} onChange={e=>setSize(e.target.value as TextSize)}>{Object.keys(textSizes).map((v,i)=><option key={v} value={v}>{['Normal','Grande','Muy grande'][i]}</option>)}</select>
 <label className="check"><input name="highContrast" type="checkbox" checked={contrast} onChange={e=>setContrast(e.target.checked)}/>Contraste alto</label>
 <label className="check"><input name="low" type="checkbox" checked={low} onChange={e=>setLow(e.target.checked)}/>Baja estimulación</label>
 <div className="appearance-preview" data-preview-theme={theme} data-preview-low={low} data-preview-contrast={contrast} style={appearanceStyle(theme,palette,contrast,low,size)}>
  <small>Vista previa</small><div className="preview-card"><strong>Tu espacio</strong><p>A tu ritmo.</p><span className="preview-action">Ejemplo de botón</span></div>
 </div>{low&&<p><small>La baja estimulación tiene prioridad sobre la paleta. Tus preferencias se conservan.</small></p>}
 </fieldset>;
}
