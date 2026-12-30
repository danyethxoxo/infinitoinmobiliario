import {owner,officeAddress,officeHours,officeSite,updated} from './config.mjs';
import {email,icon} from './marca.mjs';

const emailLink = `<a href="mailto:${email}">${email}</a>`;
const external = (url,label) => `<a href="${url}" rel="noopener noreferrer" target="_blank">${label}</a>`;
const law = external('https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPDPPP.pdf','Ley Federal de Protección de Datos Personales en Posesión de los Particulares');
const officeLink = external(officeSite,'KW Premier');
const settings = '<button type="button" data-consent-settings class="pill dark">Preferencias de privacidad</button>';
const notices = [
  ['aviso-de-privacidad','Aviso de privacidad','Conoce qué información utiliza Almendra Nuñez para atender tu consulta inmobiliaria y cómo acceder, corregir o solicitar la eliminación de tus datos.'],
  ['cookies','Cookies y preferencias','Decide si quieres compartir datos de navegación y conoce qué guarda tu navegador cuando usas los formularios y las calculadoras inmobiliarias.'],
  ['terminos','Términos y derechos','Consulta las condiciones del sitio, los límites de sus simuladores, tus derechos como consumidor y los canales de atención de KW Premier.']
];

const privacy = [
  ['Quién atiende tus datos',`<p>${owner}, quien utiliza el nombre comercial Infinito Inmobiliario, es responsable del tratamiento de los datos de contacto y consultas que recibe a través de este sitio.</p>
  <p>Puedes dirigir tus solicitudes a mi atención en la oficina de ${officeLink}, ${officeAddress}. También puedes escribirme a ${emailLink}.</p>`],
  ['Qué información puedes compartir',`<ul>
  <li>Tu nombre y el número de WhatsApp o la dirección de correo desde donde envíes tu mensaje.</li>
  <li>La operación que te interesa, la zona, el tipo de propiedad y los comentarios que decidas incluir.</li>
  <li>Los datos financieros o patrimoniales que elijas compartir, como tu presupuesto, precio de venta, enganche o los resultados de una simulación.</li></ul>
  <p>Los importes de las calculadoras se procesan en tu dispositivo. Los formularios piden tu autorización antes de abrir la aplicación de contacto con los datos de tu consulta. Al continuar, tu aplicación de WhatsApp o correo recibe el borrador. Yo lo recibo cuando me lo envías.</p>
  <p>Para esta primera conversación evita compartir datos sensibles, identificaciones, expedientes de crédito, claves, cuentas bancarias, escrituras y ubicaciones exactas. Escribe solo sobre datos propios o que tengas autorización para compartir.</p>`],
  ['Para qué los utilizo',`<p>Uso la información necesaria para contestarte, conocer lo que necesitas, buscar opciones, orientar el precio de salida, preparar una cita o dar seguimiento a la operación solicitada. Si prefieres conversar sin indicar un presupuesto, puedes escribirme directamente.</p>
  <p>Esta consulta no te suscribe a promociones. La medición de visitas es opcional e independiente. Puedes decidir sobre ella en <a href="/cookies">Cookies y preferencias</a>. Tu elección no condiciona la asesoría.</p>`],
  ['Proveedores y transferencias',`<p>El sitio se aloja en GitHub Pages, que registra la dirección IP por seguridad. Si autorizas la analítica y está habilitada, Google procesa información técnica de navegación. Puedes revisar los datos y plazos en la <a href="/cookies">política de cookies</a>.</p>
  <p>WhatsApp y el servicio de correo que elijas gestionan los borradores y mensajes conforme a sus propios avisos. Estos proveedores pueden procesar información fuera de México. La página no guarda tus solicitudes en una base de prospectos.</p>
  <p>Al abrir resultados en Keller Williams (KW) se incluyen la zona y los filtros de búsqueda elegidos. Si buscas con un tope en MXN, el enlace de resultados también incluye ese precio y puede quedar en el historial de tu navegador. No se incluyen tu nombre, datos de contacto, texto libre ni importes en USD o EUR. En KW se aplica su propio aviso de privacidad.</p>
  <p>Los enlaces que añades a tu lista de propiedades se mantienen en la página abierta. Si decides consultar una ficha por WhatsApp, puedes revisar y editar el mensaje con el enlace antes de continuar.</p>
  <p>No vendo tus datos ni los transfiero para campañas de terceros. Si tu operación requiere compartir información con una oficina, notaría, institución financiera u otra persona, te informaré de la finalidad y solicitaré tu autorización cuando corresponda, salvo los supuestos previstos por ley. Si contratas con la oficina, consulta también el ${external('https://kwpremiermx.kw.com/aviso-de-privacidad','aviso de KW Premier')}.</p>`],
  ['Conservación y límites de uso',`<p>Conservo las consultas solo mientras sea necesario para atenderlas y cumplir las obligaciones aplicables. Cuando corresponda, se bloquearán por el plazo de posibles responsabilidades y después se eliminarán.</p>
  <p>Puedes limitar el uso o divulgación de tus datos, pedir que termine el seguimiento o revocar tu consentimiento escribiendo a ${emailLink}. Indica el medio de contacto y qué uso deseas restringir. La revocación no tiene efectos retroactivos y puede haber información que deba conservarse por ley.</p>`],
  ['Cómo ejercer tus derechos ARCO',`<p>Puedes solicitar acceso a tus datos, rectificar información, pedir su cancelación u oponerte al tratamiento. Envía tu solicitud a ${emailLink} con el asunto «Derechos ARCO» o entrégala en el domicilio indicado, dirigida a ${owner}.</p>
  <ol><li>Indica tu nombre y un medio para recibir la respuesta.</li>
  <li>Explica qué derecho deseas ejercer y aporta referencias para localizar los datos, como la fecha y el canal de la consulta. Para una corrección, señala el cambio y la documentación que lo respalda.</li>
  <li>Acredita tu identidad y, en su caso, la representación legal. Antes de enviar documentos, solicita por correo las indicaciones para presentarlos de forma segura.</li></ol>
  <p>El plazo para comunicar la decisión es de hasta 20 días hábiles desde la recepción de la solicitud. Si procede, se hará efectiva dentro de los 15 días hábiles posteriores a la respuesta. Cada plazo puede ampliarse una vez por otro igual con justificación. Puedes acudir a la Secretaría Anticorrupción y Buen Gobierno para solicitar la protección de tus derechos.</p>
  <p>Consulta la ${law}, en particular sus artículos 28 a 31.</p>`],
  ['Cambios al aviso',`<p>La versión vigente y la fecha de actualización estarán disponibles en esta página. Si una nueva finalidad requiere tu autorización, se solicitará antes de usar los datos para ese fin.</p>`]
];

const cookies = [
  ['Tú decides',`<p>Puedes navegar, calcular y pedir asesoría con la medición desactivada. Para cambiar tu elección usa las preferencias del pie de página, incluso si antes habías aceptado.</p>
  <p class="legal-status" data-analytics-status aria-live="polite">Google Analytics está desactivado de forma predeterminada.</p>${settings}
  <noscript>Sin JavaScript, la medición permanece apagada.</noscript>`],
  ['Servicios necesarios',`<p>El alojamiento lo proporciona GitHub Pages. Por seguridad, este servicio registra la IP de las visitas, como se explica en su ${external('https://docs.github.com/es/pages/getting-started-with-github-pages/what-is-github-pages#recopilaci%C3%B3n-de-datos','documentación de alojamiento')}. El sitio utiliza fuentes e imágenes alojadas aquí.</p>
  <ul><li><strong>Entre calculadoras.</strong> Si pulsas «Usar este precio», se conserva el importe en <code>sessionStorage</code> de esta pestaña con la clave <code>infinito:precio</code>. La siguiente calculadora lo retira al leerlo y solo admite valores guardados hace menos de dos minutos. Si interrumpes el cambio, cerrar la pestaña elimina el almacenamiento de sesión.</li>
  <li><strong>Al cambiar de idioma.</strong> La clave de la alcaldía o municipio, el importe válido y los filtros del mapa que hayas elegido pasan a la otra versión con <code>infinito:idioma</code> en esta pestaña. La página de destino retira los datos al leerlos y solo los acepta durante un minuto. El nombre, los textos libres y el permiso de contacto quedan fuera de este cambio.</li>
  <li><strong>Tu elección.</strong> Al guardar una decisión sobre analítica, <code>infinito:privacidad</code> en el almacenamiento local conserva la opción, la versión del aviso y la fecha durante 180 días. Si bloqueas el almacenamiento, puede ser necesario volver a elegir al cambiar de página.</li></ul>`],
  ['Analítica opcional',`<p>Cuando está configurado y aceptas, Google Analytics 4 ayuda a saber qué páginas se visitan y cuántas veces se solicita abrir una vía de contacto. Los clics no confirman el envío de un mensaje. Google puede procesar identificadores del navegador, tipo de dispositivo, idioma, origen de visitas desde buscadores o redes sociales y ubicación aproximada derivada de la conexión.</p>
  <p>La configuración limita las cookies <code>_ga</code> y <code>_ga_…</code> a 180 días, según las restricciones de tu navegador. No utilizamos funciones de publicidad ni enviamos a Analytics el nombre, el mensaje, el presupuesto o la zona que escribas. Consulta ${external('https://policies.google.com/technologies/partner-sites?hl=es','cómo usa Google la información de sitios asociados')}.</p>
  <p>Al rechazar o retirar el permiso, dejamos de medir e intentamos eliminar estas cookies de nuestro dominio. La revocación no borra automáticamente datos previos. Para solicitar una revisión, escribe a ${emailLink}.</p>`],
  ['Controles y permisos del dispositivo',`<p>En la sección de privacidad de tu navegador puedes buscar infinitoinmobiliario.com y borrar sus cookies y datos. Al hacerlo, también se olvida tu decisión anterior. Las señales de privacidad global y de no rastrear mantienen apagada la medición.</p>
  <p>Esta web no requiere cámara, micrófono, geolocalización, contactos ni notificaciones. El botón de compartir del formulario solo intenta copiar el enlace público cuando lo pulsas y no lee el portapapeles. Al abrir enlaces externos, la aplicación o el sitio de destino aplica sus propias políticas.</p>
  <p>Consulta también el <a href="/aviso-de-privacidad">Aviso de privacidad</a>.</p>`]
];


const terms = [
  ['Alcance del servicio',`<p>En Infinito Inmobiliario, ${owner} ofrece orientación para comprar, vender y rentar casas, departamentos y locales en Ciudad de México y el Estado de México.</p>
  <p>Las imágenes de inmuebles son ilustrativas. Una consulta no reserva una propiedad, autoriza una publicación ni crea un contrato de intermediación. En esta web no se reciben pagos, apartados o documentos para formalizar operaciones.</p>`],
  ['Precios, créditos y simulaciones',`<p>Las cantidades de ejemplo se expresan en pesos mexicanos. Antes de contratar, pide por escrito el precio total de contado, las características del inmueble, la disponibilidad, las comisiones, formas de pago, condiciones y plazos.</p>
  <p>Al comprar a crédito, el total cambia de acuerdo con el financiamiento y los gastos notariales. Consulta con el promotor, la institución de crédito y la notaría el desglose de capital, intereses, CAT, comisiones, seguros, impuestos y derechos.</p>
  <p>Las calculadoras y las guías son orientativas. Los resultados dependen de los datos que indiques y de las disposiciones aplicables en la fecha de la operación. Valida las cifras con el banco, el notario y tu profesional fiscal antes de decidir. Un cálculo no garantiza crédito, plusvalía, venta, descuentos ni exenciones.</p>`],
  ['Tus derechos al contratar',`<p>Tienes derecho a información clara y comprobable, a elegir libremente, a recibir un trato sin discriminación, a que se protejan tus datos y a presentar una queja. Las condiciones de uso de este sitio no limitan tus derechos legales.</p>
  <p>Antes de firmar, identifica al proveedor y solicita la documentación y el contrato aplicables. Cuando corresponda, verifica el número y contenido del modelo de contrato en el ${external('https://rpca.profeco.gob.mx/','Registro Público de Contratos de Adhesión de PROFECO')}.</p>
  <p>Para inmuebles destinados a casa habitación, consulta la ${external('https://sidof.segob.gob.mx/notas/docFuente/5646251','NOM-247-SE-2021')} y la ${external('https://kwpremiermx.kw.com/es-419/carta-de-derechos-al-consumidor','carta de derechos del consumidor de KW Premier')}.</p>`],
  ['Atención y reclamaciones',`<p>Para una pregunta, sugerencia o queja sobre este sitio, escribe a ${emailLink}. Incluye la fecha, una descripción del asunto y el medio en el que prefieres recibir respuesta.</p>
  <p>La oficina de ${officeLink} recibe solicitudes y quejas en ${officeAddress}.</p>
  <p>${officeHours}</p>
  <p>Contacto corporativo de KW Premier<br><a href="mailto:kwpremier@kwmexico.mx">kwpremier@kwmexico.mx</a><br><a href="tel:+525589954967">55 8995 4967</a></p>`],
  ['Uso del contenido y enlaces',`<p>Puedes consultar las guías y guardar los resultados para uso personal. Los nombres, fotografías, textos y marcas pertenecen a sus titulares. Para reutilizarlos con fines comerciales solicita las autorizaciones correspondientes.</p>
  <p>La disponibilidad y las condiciones de los servicios enlazados dependen de sus proveedores. Revisa el <a href="/aviso-de-privacidad">Aviso de privacidad</a> antes de compartir información.</p>`]
];

export const legalPages = notices.map(([id,title,description],i)=>{
  const sections = [privacy,cookies,terms][i];
  const body=`<section class="shell legal">
   <header><p class="eyebrow">Infinito Inmobiliario</p><h1>${title}</h1><p class="legal-date">Actualización del ${updated}</p></header>
   <div class="legal-body"><nav aria-label="En esta página"><strong>En esta página</strong>${sections.map(([name],j)=>`<a href="#apartado-${j+1}">${name}</a>`).join('')}</nav>
   <div>${sections.map(([name,copy],j)=>`<section id="apartado-${j+1}"><h2>${name}</h2>${copy}</section>`).join('')}</div></div>
   <nav class="legal-more" aria-label="Más información">${notices.filter(([href])=>href!==id).map(([href,label])=>`<a class="text-link" href="/${href}">${label}${icon('arrow')}</a>`).join('')}</nav>
  </section>`;
  return [id,title,description,body];
});

export function consentUI() {
  return `<aside class="privacy-bar" aria-label="Cookies opcionales" hidden>
    <div><strong>¿Nos ayudas a mejorar el sitio?</strong><p>Con tu permiso, Google Analytics mide visitas y clics de contacto. Puedes usar todo el sitio sin aceptar. <a href="/cookies">Más sobre cookies</a></p></div>
    <div class="choices"><button type="button" class="pill" data-analytics="no">Rechazar</button><button type="button" class="pill" data-analytics="yes">Aceptar</button></div>
   </aside>
   <dialog id="privacy-panel" aria-labelledby="privacy-title">
    <div class="panel"><div class="panel-top"><h2 tabindex="-1" autofocus id="privacy-title">Preferencias de privacidad</h2>
     <button type="button" data-dismiss aria-label="Cerrar">${icon('close')}</button></div>
    <p>Las funciones necesarias permiten navegar y usar las calculadoras. No necesitas aceptar la medición para hablar con Almendra.</p>
    <div class="analytics-setting"><strong>Google Analytics</strong><p data-analytics-status aria-live="polite"></p></div>
    <p>Puedes cambiar tu decisión cuando quieras. <a href="/cookies">Cookies y preferencias</a></p>
    <div class="choices" hidden><button type="button" class="pill" data-analytics="no">Rechazar</button><button type="button" class="pill" data-analytics="yes">Aceptar</button></div>
    <button type="button" data-dismiss class="pill dark" hidden>Entendido</button></div>
   </dialog>`;
}
