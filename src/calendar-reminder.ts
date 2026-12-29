export function calendarReminder(day:string,time:string,uid:string,stamp:Date){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)||!/^[a-zA-Z0-9-]+$/.test(uid))throw Error('Fecha, hora o identificador inválido');
 const date=day.replaceAll('-','')+'T'+time.replace(':','')+'00';
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Kodama//Recordatorio personal//ES','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:'+uid+'@kodama.local','DTSTAMP:'+stamp.toISOString().replace(/[-:]|\.\d{3}/g,''),'DTSTART:'+date,'DURATION:PT5M','SUMMARY:Recordatorio personal','CLASS:PRIVATE','RRULE:FREQ=DAILY','BEGIN:VALARM','TRIGGER:-PT0M','ACTION:DISPLAY','DESCRIPTION:Recordatorio personal','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n');
}
