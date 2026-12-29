import {describe,it,expect} from 'vitest';
import {dialogueLibrary,contexts,companionContext,expressionFor,dialogue} from '../src/companion-dialogue';
import {emptyData,localDate,saveEntry} from '../src/model';
import {calendarReminder} from '../src/calendar-reminder';
describe('companion offline',()=>{
 const now=new Date('2026-12-29T10:00:00');
 it('tiene cien mensajes distintos para cada uno de nueve personajes',()=>{
  expect(Object.keys(dialogueLibrary)).toHaveLength(9);
  for(const groups of Object.values(dialogueLibrary)){expect(Object.keys(groups)).toEqual(contexts);expect(new Set(Object.values(groups).flat()).size).toBe(100);}
  expect(new Set(Object.keys(dialogueLibrary).flatMap(id=>Object.values(dialogueLibrary[id as keyof typeof dialogueLibrary]).flat())).size).toBe(900);
  expect(new Set(contexts.map(expressionFor)).size).toBe(7);
  expect(dialogue('momo','good',now,0)).not.toBe(dialogue('momo','good',now,1));
 });
 it('prioriza contexto de malestar y crisis, no depende de IA',()=>{
  const data=emptyData();data.prefs.companionTalk='contextual';
  for(const rating of [1,2,3,4,5]){const next=saveEntry(data,{id:crypto.randomUUID(),kind:'mood',date:localDate(now),createdAt:now.toISOString(),title:'Emoción',notes:'',rating});expect(companionContext(next,now)).toBe(['distress','low','neutral','good','great'][rating-1]);expect(companionContext(next,now,true)).toBe('calm');}
  expect(companionContext(data,now)).toBe('morning');expect(companionContext(data,now,false,true)).toBe('affection');
 });
 it('genera un recordatorio de calendario genérico sin datos de salud',()=>{
  const ics=calendarReminder('2026-12-29','18:30','test-123',now);expect(ics).toContain('DTSTART:20261229T183000');expect(ics).toContain('RRULE:FREQ=DAILY');expect(ics).toContain('SUMMARY:Recordatorio personal');expect(ics).not.toMatch(/menstruación|crisis|anticonceptivo/i);expect(()=>calendarReminder('2026-12-29','24:00','test-123',now)).toThrow();
 });
});
