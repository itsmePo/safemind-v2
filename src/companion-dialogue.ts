import {type Data,type CompanionId,localDate} from './model';
export type CharacterId=Exclude<CompanionId,'none'>;
export type Context='distress'|'low'|'neutral'|'good'|'great'|'morning'|'afternoon'|'night'|'affection'|'calm';
export type Expression='rest'|'soft'|'curious'|'happy'|'sleepy'|'affection'|'still';
const voices:Record<CharacterId,string[]> = {
 nox:['Me quedo en el rincón contigo','No hace falta hablar','Mis patitas saben esperar','Me gusta este silencio','Los gatos también tenemos días revueltos','Miro el mundo desde mi ventana','He encontrado un sitio cómodo','Voy a enroscarme un poquito','Te acerco una patita imaginaria','Elijo el rincón más tranquilo'],
 momo:['Te dejo un huequito entre los bambús','Podemos sentarnos juntos','Me tomo las cosas con calma','Un pequeño momento de bambú','Los pandas vamos a nuestro paso','Buenos días desde mi rincón verde','He encontrado una hoja enorme','Me acomodaré junto al bambú','Te ofrezco un abrazo de panda','Me siento cerquita sin invadir tu espacio'],
 boo:['Floto a tu lado sin hacer ruido','Puedo quedarme muy quietito','Hoy floto sin rumbo fijo','Mi saludo es un pequeño buuu','Hasta los fantasmas tenemos días distintos','Me asomo despacito','Un fantasmita atraviesa este ratito','Me escondo entre las nubes','Te mando un buuu suavecito','Puedo flotar en silencio'],
 musgo:['Acampo contigo a la sombra','Mi caparazón conoce las pausas','No tengo prisa por llegar','Un paso de tortuga es un paso','Qué gusto mirar el camino','Salgo lentamente de mi caparazón','Me siento sobre una piedra tibia','Recojo mis patitas para descansar','Te acerco una ramita imaginaria','Mi caparazón puede esperar'],
 luna:['Me poso en una hoja cercana','Puedo plegar mis alas','No hace falta que haya mucha luz','Una luz pequeña también es bonita','Mis alas celebran en silencio','Me despierto entre hojas','Busco un lugar de sombra','Me gusta contemplar la luna','Te acerco una alita imaginaria','Me quedo sin revolotear'],
 pipo:['Me quedo en esta rama','Hoy no hace falta cantar','Observo el mundo desde aquí','Me apetece mirar cosas pequeñas','Mis alas tienen ganas de explorar','Me asomo al bosque','He encontrado una plumita','Vuelvo al nido tranquilamente','Te dedico un saludo de alas','Puedo estar en mi rama sin cantar'],
 koda:['Hay un claro del bosque para ti','El bosque no pide explicaciones','Me siento junto a las raíces','Una hoja cae sin hacer ruido','El sol llega entre los árboles','Saludo al bosque recién despierto','Las hojas se mueven despacio','El bosque baja el volumen','Una semillita imaginaria para ti','Nos quedamos en este claro'],
 ryu:['Puedo guardar mis nubes','Un dragón también necesita descansar','Me quedo enroscado aquí','Veo el cielo abrirse un poquito','Mis escamas reflejan un poco de luz','Me asomo entre las nubes','Sigo la corriente del viento','Me enrosco bajo el cielo','Te saludo con mi colita','Dejo que mis nubes se aquieten'],
 nami:['Nado cerca sin agitar el agua','Dejo que el agua se asiente','La corriente cambia a su ritmo','Me gusta este remanso','Las ondas dibujan círculos','El estanque se despierta','Nado entre reflejos','El estanque se queda muy quieto','Te dedico una ondita','Busco un remanso sin ruido']
};
const endings:Record<Context,string[]> = {
 distress:['No hace falta explicar nada.','Podemos guardar silencio.','Puedes dejar este registro para luego.','No te pido que cambies lo que sientes.','Si te sirve, tienes tu plan de apoyo a mano.','Puedes elegir a alguien de confianza.','Está bien no tener palabras.','No tienes que resolver todo en este momento.','Puedes cerrar este mensaje cuando quieras.','Tú decides si prefieres compañía o espacio.'],
 low:['No hay obligación de hacer más.','Puedes tomarte un descanso.','No tenemos que arreglar el día entero.','Si te apetece, elige algo sencillo.','Puedes dejar un momento para ti.','No hay una forma correcta de sentirte.','Las palabras pueden esperar.','Podemos quedarnos aquí un instante.','El siguiente paso puede ser diminuto.','No pasa nada por no usar ninguna herramienta.'],
 neutral:['Un día corriente también tiene sitio aquí.','Podemos observar sin juzgar.','No tienes que ponerle un nombre perfecto.','¿Te apetece escribir algo?','No hace falta que ocurra nada especial.','Puedes elegir un momento de tranquilidad.','Podemos pasar a otra cosa cuando quieras.','Hay espacio para lo que no sabes nombrar.','No tenemos que sacar conclusiones.','Puedes seguir a tu ritmo.'],
 good:['Si quieres, guarda este pequeño momento.','Puedes disfrutarlo sin tener que aprovecharlo.','Qué gusto tener un ratito agradable.','No hace falta que dure para que importe.','Puedes compartirlo con alguien si te apetece.','También hay espacio para descansar.','No tienes que hacer nada más con esta sensación.','Podemos saborear un instante sin prisas.','Puedes apuntar qué te ha sentado bien.','Cada día es distinto.'],
 great:['¡Qué bonito que quieras compartir cómo te sientes!','No hace falta convertirlo en una lista de tareas.','Puedes disfrutar un momento tal como es.','Si quieres, deja una pequeña nota de hoy.','No tienes que mantener esta sensación siempre.','Podemos celebrar sin hacer ruido.','Qué bien tener un momento que te gusta.','Puedes guardarlo para tu diario si quieres.','No hay obligación de celebrar de ninguna manera.','También puedes descansar cuando lo necesites.'],
 morning:['No hay que empezar con una lista.','Puedes decidir qué necesitas ahora.','El día puede empezar despacio.','Puedes saludar y seguir con lo tuyo.','Hay sitio para un momento tranquilo.','No tienes ningún objetivo obligatorio.','Si prefieres silencio, aquí está.','Puedes registrar algo solo si quieres.','No necesito que hagas nada.','Bienvenido a otro momento de tu espacio.'],
 afternoon:['Puedes hacer una pausa si te apetece.','No hace falta acabar nada para descansar.','Puedes volver más tarde.','Podemos estar un rato sin hablar.','Si quieres, aquí tienes acceso a tus herramientas.','No tenemos que contar cómo ha ido todo.','Elige la siguiente cosa a tu medida.','Tómate este momento como quieras.','No hay ninguna prisa.','El resto del día puede ir a tu ritmo.'],
 night:['No tienes que repasar todo el día.','Puedes despedirte cuando quieras.','Si quieres, deja mañana para mañana.','No hay que registrar nada antes de cerrar.','Puedes bajar los estímulos.','Aquí no hay horarios obligatorios.','Un rato de silencio también está bien.','Puedes volver en otro momento.','No hace falta encontrar respuestas ahora.','Que este rato sea como tú prefieras.'],
 affection:['Gracias por el saludo.','No tienes que repetirlo.','Una pausa compartida es suficiente.','Puedes dejarme descansar aquí.','Qué detalle más pequeño y bonito.','No se necesita nada a cambio.','Puedes seguir con tu día.','Puedes quedarte un ratito si te apetece.','A veces basta con un gesto.','No hay puntos ni recompensas que conseguir.'],
 calm:['Podemos quedarnos sin hacer ningún ejercicio.','Tú decides si abres el espacio de calma.','No hay que respirar de una manera concreta.','Puedes elegir algo que no te incomode.','Si prefieres dejar el móvil, está bien.','No voy a pedirte que expliques nada.','Puedes cerrar la ventana en cualquier momento.','No hace falta sentirte mejor para terminar.','Tienes tus contactos de confianza si los necesitas.','No hay que seguir ninguna instrucción ahora.']
};
const quietVariations:Record<CharacterId,string[]> = {
 nox:['Me tumbo a cierta distancia','Enrosco mi cola','Te dejo el sitio más cómodo','Me puedo quedar sin maullar'],
 momo:['Dejo el bambú a un lado','Me acomodo sin hacer ruido','Pongo mis patitas sobre la tierra','Me siento a una distancia cómoda'],
 boo:['Dejo de revolotear','Hago una pausa en el aire','Me quedo cerquita del suelo','Me asomo con mucho cuidado'],
 musgo:['Apoyo mis patas en la tierra','Busco un poquito de sombra','Dejo que mis hojas reposen','Saco mi cabecita poco a poco'],
 luna:['Cierro mis alas un momento','Me quedo a la sombra','Apoyo mis antenitas','Dejo que se apaguen las luces'],
 pipo:['Pliego mis alas','Me quedo sin cantar','Acomodo mis plumitas','Busco una rama tranquila'],
 koda:['Me siento entre las raíces','Recojo mis hojitas','Dejo un espacio en el claro','Escucho el bosque sin moverme'],
 ryu:['Dejo reposar mi cola','Bajo de las nubes despacio','Me enrosco en un rincón','Guardo mis bigotes al viento'],
 nami:['Nado en un círculo pequeño','Me acerco al remanso','Dejo pasar una onda','Me quedo cerca de una piedra']
};
export const contexts=Object.keys(endings) as Context[];
export const dialogueLibrary=Object.fromEntries(Object.entries(voices).map(([id,starts])=>[id,Object.fromEntries(contexts.map((context,i)=>[context,endings[context].map((ending,j)=>(j%3===0?starts[i]:quietVariations[id as CharacterId][(j+i)%4])+'. '+ending)]))])) as Record<CharacterId,Record<Context,string[]>>;
export function moodToday(data:Data|undefined,now:Date){return data?.entries.filter(e=>e.kind==='mood'&&e.date===localDate(now)).sort((a,b)=>b.createdAt.localeCompare(a.createdAt))[0];}
export function companionContext(data:Data|undefined,now:Date,crisis=false,manual=false):Context{
 if(crisis||data?.activeCrisis)return 'calm';
 const mood=moodToday(data,now);
 if(mood?.kind==='mood'&&mood.rating&&mood.rating<=2)return mood.rating===1?'distress':'low';
 if(!data?.prefs.privateHome&&(data?.prefs.companionTalk==='contextual'||manual)&&mood?.kind==='mood'&&mood.rating)return (['distress','low','neutral','good','great'] as Context[])[mood.rating-1]!;
 if(manual)return 'affection';
 return now.getHours()<12?'morning':now.getHours()<20?'afternoon':'night';
}
export function expressionFor(c:Context):Expression{return ({distress:'still',low:'soft',neutral:'curious',good:'happy',great:'happy',morning:'rest',afternoon:'curious',night:'sleepy',affection:'affection',calm:'still'} as const)[c];}
export function dialogue(id:CharacterId,context:Context,now:Date,step=0){const day=now.getFullYear()*372+(now.getMonth()+1)*31+now.getDate();return dialogueLibrary[id][context][(day+step)%10]!;}

export function emotionCue(data:Data|undefined,now:Date):string|undefined{
 if(data?.prefs.privateHome||data?.prefs.lowStim)return;
 const mood=moodToday(data,now);
 if(!mood||mood.kind!=='mood')return;
 const label=mood.title.toLowerCase();
 if(/ansie|inquietud|preocupación/.test(label))return 'No necesitas resolver ahora todo lo que te preocupa.';
 if(/triste|desánimo/.test(label))return 'No hace falta que busques un lado positivo.';
 if(/cansancio|agotamiento/.test(label))return 'Puedes elegir un momento de descanso sin justificarlo.';
 if(/enfado|frustración/.test(label))return 'Puedes darte espacio antes de hacer cualquier cosa.';
 if(/alegría|felicidad|ilusión/.test(label))return 'Puedes disfrutarlo sin tener que hacer nada más.';
 if(/indiferencia|desconexión/.test(label))return 'No hace falta forzar una emoción ni encontrarle una explicación.';
}
