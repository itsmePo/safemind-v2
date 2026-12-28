import {version} from '../package.json';

export const feedbackAddress='borjaggdscode@gmail.com';
export function feedbackMailto(){
 const subject='Kodama — comentarios y sugerencias';
 const body=['¡Hola!','', '¿Qué falla o qué no funciona como esperabas?','', '¿Qué echas en falta o qué mejorarías?','', 'Otros comentarios (opcional):','', 'Versión de Kodama: '+version].join('\r\n');
 return 'mailto:'+feedbackAddress+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
}

export function FeedbackPanel(){
 return <article id="feedback" className="panel feedback-panel">
  <h2>Ayúdanos a mejorar</h2>
  <p>Cuéntanos qué falla, qué falta o qué cambiarías. Cualquier sugerencia es bienvenida.</p>
  <a className="primary feedback-link" href={feedbackMailto()}>Enviar comentarios por correo</a>
  <p className="feedback-note">Se abre tu aplicación de correo. Tú revisas y envías el mensaje cuando quieras. No adjuntamos registros, datos personales ni información de salud. Evita incluirlos en el mensaje.</p>
  <p className="feedback-note">Si no se abre, puedes escribir a <span className="feedback-address">{feedbackAddress}</span>.</p>
 </article>
}
