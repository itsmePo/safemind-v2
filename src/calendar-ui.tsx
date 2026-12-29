import {useState,type ReactNode} from 'react';
import {localDate} from './model';
import {calendarDays,calendarNavigate,type CalendarView} from './records';

export const longDate=(day:string)=>new Date(day+'T12:00:00').toLocaleDateString('es-ES',{dateStyle:'long'});
export function useCalendarSelection(){
 const today=localDate(),[anchor,setAnchor]=useState(today),[selected,setSelected]=useState(today),[view,setView]=useState<CalendarView>('month');
 const days=calendarDays(anchor,view);
 function pick(day:string){setSelected(day);if(view==='month'&&day.slice(0,7)!==anchor.slice(0,7))setAnchor(day);}
 function move(direction:-1|1){const next=calendarNavigate(anchor,view,direction);const chosen=view==='month'&&next.slice(0,7)===today.slice(0,7)?today:next;setAnchor(chosen);setSelected(chosen);}
 function changeView(next:CalendarView){setView(next);setAnchor(selected);}
 function reset(){setAnchor(today);setSelected(today);}
 const heading=view==='month'?new Date(anchor+'T12:00:00').toLocaleDateString('es-ES',{month:'long',year:'numeric'}):view==='week'?longDate(days[0]!)+' — '+longDate(days[6]!):longDate(anchor);
 return {today,anchor,selected,view,days,heading,pick,move,changeView,reset,future:selected>today};
}
type Selection=ReturnType<typeof useCalendarSelection>;
type Cell={label?:string;description?:string;mark?:string;content?:ReactNode};
export function CalendarSurface({calendar,cell,onPick,legend,controls,cycle=false}:{calendar:Selection;cell:(d:string)=>Cell;onPick:(d:string)=>void;legend:ReactNode;controls?:ReactNode;cycle?:boolean}){
 const {today,anchor,selected,view,days,heading,move,reset}=calendar;
 return <div className="calendar-surface" data-calendar={cycle?'cycle':'general'}>
 <div className="calendar-period"><button aria-label={cycle?'Mes menstrual anterior':'Periodo anterior'} onClick={()=>move(-1)}>‹</button><h2 className="period">{heading}</h2><button aria-label={cycle?'Mes menstrual siguiente':'Periodo siguiente'} onClick={()=>move(1)}>›</button></div>
 <div className="calendar-controls"><button onClick={reset}>Hoy</button>{controls}<span className="calendar-chosen">{longDate(selected)}</span></div>
 {view!=='day'&&<div className="calendar-grid" aria-label={cycle?'Calendario menstrual':'Calendario de registros'}>{['L','M','X','J','V','S','D'].map((day,i)=><span className="weekday" key={i}>{day}</span>)}{days.map(day=>{const c=cell(day);return <button key={day} className={'calendar-day '+(cycle?'cycle-day ':'')+(view==='month'&&day.slice(0,7)!==anchor.slice(0,7)?'outside':'')} data-date={day} data-cycle={c.mark} data-future={day>today} aria-current={day===today?'date':undefined} aria-pressed={day===selected} aria-label={c.label} aria-describedby={c.description?'day-description-'+day:undefined} onClick={()=>{calendar.pick(day);onPick(day);}}><strong>{Number(day.slice(-2))}</strong><span className="calendar-marks" aria-hidden="true">{c.content}</span>{c.description&&<span hidden id={'day-description-'+day}>{c.description}</span>}</button>})}</div>}
 {view!=='day'&&<div className={cycle?'calendar-legend cycle-legend':'calendar-legend'}>{legend}</div>}</div>;
}
