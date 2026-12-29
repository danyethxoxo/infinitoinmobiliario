import {cases,routes,homeFAQ,faq,zones,areas} from './contenido.mjs';
import {photo,heading,icon,link,whatsapp,closePage,intro,disclosure,chips,email,phone} from './marca.mjs';
import {storyCards,stories} from './portal.mjs';
import {toolCards} from './secciones.mjs';
export const services=[...routes,['poner-en-renta','Poner en renta','Pon tu propiedad en renta en CDMX','Define el precio, prepara la vivienda y organiza la entrega al nuevo inquilino.','kitchen','Compara inmuebles del mismo tamaño y estado en tu colonia. Distingue renta base, mantenimiento y servicios.','Prepara los espacios y anota qué muebles y equipos se quedan. Ten a la mano los horarios disponibles para visitas.','Deja constancia de las llaves, lecturas de medidores y estado del inmueble. Acuerda cómo se reportará una reparación.','renta-segura']];
const images=['visit','rental','agreement','shop','kitchen'];
const prompts=['Quiero comprar una casa o departamento.','Busco una vivienda en renta.','Me interesa vender mi propiedad.','Busco un local para mi negocio.','Quiero poner mi propiedad en renta.'];
const fields=[
 ['Presupuesto máximo','Forma de pago','Fecha de mudanza','Trayectos frecuentes'],
 ['Renta máxima','Fecha de entrada','Colonias de interés','Mascotas y estacionamiento'],
 ['Ubicación','Terreno y construcción en m²','Antigüedad y mejoras','Estacionamientos'],
 ['Giro y horarios','Superficie útil','Presupuesto de adecuación','Acceso y carga'],
 ['Colonia y superficie','Costo de mantenimiento','Equipamiento','Disponibilidad y entrega']
];
export function finder(){
 return `<form id="finder" action="https://wa.me/${phone}" method="get" aria-label="Pedir opciones por WhatsApp">
 <label>Operación<span class="pick">${icon('home')}<select name="op"><option>Compra</option><option>Renta</option></select>${icon('down')}</span></label>
 <label>Alcaldía o municipio<span class="pick">${icon('pin')}<input required name="zone" maxlength="80" list="areas" placeholder="¿En qué zona?" autocomplete="off"></span></label>
 <datalist id="areas">${areas.map(a=>`<option value="${a}"></option>`).join('')}</datalist>
 <label>Desde<span class="pick"><span>$</span><input inputmode="numeric" name="low" data-pesos placeholder="Mínimo" maxlength="15"></span></label>
 <label>Hasta<span class="pick"><span>$</span><input inputmode="numeric" name="high" data-pesos placeholder="Máximo" maxlength="15" required></span></label>
 <button class="pill">${icon('wa')}Pedir opciones</button>
 </form>`;
}
function tiles(){
 return `<div class="tile-grid">${services.slice(0,4).map(([id,title],i)=>`<a class="tile" href="/${id}">${photo(images[i])}<div><h3>${title}</h3><span>${icon('up')}</span></div></a>`).join('')}</div>`;
}
const flow=[
 ['Presupuesto|Revisamos enganche, crédito y gastos de cierre.','Búsqueda|Elegimos colonias y filtramos por traslados y presupuesto.','Visitas|Comparamos estado físico, cuotas y servicios.','Oferta|Acordamos precio y condiciones sujetos a revisión documental.','Firma y entrega|Coordinamos banco, notaría, inventario y llaves.'],
 ['Opinión de valor|Revisamos comparables, estado y mejoras.','Expediente|Identificamos con la notaría documentos y posibles pendientes fiscales.','Difusión|Preparamos fotos y organizamos visitas.','Negociación|Contrastamos ofertas, formas de pago y fechas.','Cierre|Coordinamos firma, confirmación del pago y entrega.']
];
function processBlock(){
 return `<section class="shell block split process"><div>${heading('De la primera visita a las llaves','Tu operación en cinco pasos.')}
 <p class="lead">Coordino contigo la revisión legal, las dudas fiscales con tu contador y la preparación de la firma con la notaría.</p>${link('/conoceme','Conoce mi forma de trabajar')}</div>
 <div>${chips(['Compra','Venta'],'mode')}${flow.map((steps,i)=>`<div data-flow="${i}" ${i?'hidden':''}>${steps.map((s,j)=>disclosure(`<span class="num">0${j+1}</span>${s.split('|')[0]}`,`<p>${s.split('|')[1]}</p>`,'flow'+i,j===0)).join('')}</div>`).join('')}</div></section>`;
}
const queryFAQ=items=>items.map(([q,a,url,label])=>disclosure(q,`<p>${a}</p>${url?link(url,label):''}`)).join('');
export const home=()=>`<section class="hero">
 <picture><source media="(max-width:680px)" srcset="/assets/home-mobile.webp"><img src="/assets/home-infinito.webp" alt="" fetchpriority="high"></picture>
 <div class="shell hero-inner"><div class="hero-type"><p class="eyebrow">${icon('pin')} CDMX y Estado de México</p>
 <h1>Un espacio.<br>Infinitas posibilidades.</h1>
 <p class="lead">Soy Almendra Núñez. Te acompaño a comprar, vender o rentar tu próxima casa, departamento o local.</p>
 <a class="under" href="#opciones">Explorar servicios ${icon('down')}</a></div>
 ${finder()}</div></section>
 <section id="opciones" class="block shell">${heading('Servicios inmobiliarios','¿Qué tienes en mente?',link('/necesitas','Todos los servicios'))}${tiles()}</section>
 <section class="shell advisor">${photo('living','portrait')}<div><p class="eyebrow">Almendra Núñez · KW Premier</p><h2>¿Cómo sería un buen día en tu nueva casa?</h2><p>Cuéntame qué quieres tener cerca y cuánto tiempo quieres pasar en el tráfico. Con eso y tu presupuesto, podemos elegir qué vale la pena visitar.</p>${whatsapp('Hablemos por WhatsApp','Quisiera platicar sobre mi búsqueda.')}</div></section>
 ${processBlock()}
 <section class="tinted"><div class="shell block">${heading('Herramientas','Haz tus cuentas.',link('/herramientas','Ver herramientas'))}${toolCards(3)}</div></section>
 <section class="shell block pair">
 <div class="pane">${photo('apartment')}<div><h2>¿Cuánto vale tu inmueble?</h2><p>Compara tu propiedad con otras de la zona según su ubicación, estado y superficie.</p>${whatsapp('Pedir opinión de valor','Me gustaría solicitar una opinión de valor.','light')}</div></div>
 <a class="pane" href="/zonas">${photo('city')}<div><h2>La vida en cada colonia.</h2><p>Compara calles, trayectos y servicios antes de elegir.</p><span class="pill light">Explorar zonas ${icon('arrow')}</span></div></a></section>
 <section class="shell block split faq-home"><div>${heading('Antes de empezar','Preguntas frecuentes.')}${link('/preguntas-frecuentes','Ver todas las preguntas')}</div><div>${queryFAQ(homeFAQ)}</div></section>
 <section class="tinted"><div class="shell block">${heading('Lecturas','Del blog.',link('/blog','Ver el blog'))}${storyCards(stories.slice(0,3),3)}</div></section>
 ${closePage('Quisiera recibir asesoría inmobiliaria.','Cuéntame qué buscas.')}`;
export function properties(){
 return `<section class="hero search-hero"><picture><img src="/assets/editorial-budget.webp" alt="" fetchpriority="high"></picture><div class="shell hero-inner"><div class="hero-type"><p class="eyebrow">Propiedades · CDMX y Estado de México</p><h1>¿Qué espacio buscas?</h1><p class="lead">Indica tu zona y presupuesto en pesos. Se abrirá WhatsApp para que puedas pedirme opciones disponibles.</p></div>${finder()}</div></section>
 <section class="shell block" id="opciones">${heading('Tipos de operación','Prepara tu búsqueda.',link('/zonas','Explorar zonas'))}${tiles()}</section>${closePage()}`;
}
export function service(row,i){
 const [slug,,title,description,,...notes]=row;
 const [,label,question,first,review,next,cta]=cases.find(c=>c[0]===slug);
 const stepNames=['Qué necesito de ti','Qué revisamos','Cómo avanzamos'];
 const checks=({
  'vender':['Precio de salida','Visitas y difusión','Revisión de las ofertas'],
  'poner-en-renta':['Renta y mantenimiento','Prepara las visitas','Entrega de la vivienda'],
  'locales-comerciales-cdmx':['Ubicación y clientes','Durante la visita','Antes de firmar']
 })[slug] || ['Presupuesto y zona','Durante la visita','Antes de firmar'];
 return intro('Servicios · '+label,title,description,images[i],whatsapp('Consultar por WhatsApp',prompts[i]))+`
 <section class="shell block">${heading('Tu operación','Antes de decidir.',link('/guia-'+notes[3],'Leer la guía'))}
 <div class="steps">${checks.map((h,j)=>`<article><span>0${j+1}</span><h3>${h}</h3><p>${notes[j]}</p></article>`).join('')}</div></section>
 <section class="tinted"><div class="shell block split"><div>${heading('Cómo te acompaño',question)}${whatsapp(cta,prompts[i])}</div><div>${[first,review,next].map((p,j)=>disclosure(stepNames[j],'<p>'+p+'</p>','plan',j===0)).join('')}</div></div></section>
 <section class="shell block split checklist"><div><p class="eyebrow">${label}</p><h2>Para tu primera consulta.</h2><p>Marca lo que ya tienes a la mano. Puedes imprimir la lista o guardarla como PDF.</p><button type="button" class="pill dark" data-print>${icon('print')}Imprimir lista</button></div>
 <div class="check-box">${fields[i].map(item=>`<label><input type="checkbox"><span>${item}</span></label>`).join('')}<output aria-live="polite">0 de 4 listos</output></div></section>
 ${slug==='rentar'?`<div class="shell">${link('/poner-en-renta','¿Eres propietario? Prepara tu inmueble')}</div>`:''}${closePage(prompts[i])}`;
}
export function serviceIndex(){
 return intro('Servicios','¿Qué quieres hacer?','Elige la operación que te interesa o responde tres preguntas para identificar el siguiente paso.','rental',`<a class="pill" href="/diagnostico">Iniciar diagnóstico ${icon('arrow')}</a>`)+`<section class="shell block route-list">${cases.map(([slug,label,question,first,review,next],i)=>disclosure(label,`<h2>${question}</h2><p>${first}</p><p>${review}</p><p>${next}</p>${link('/'+slug,'Ver el proceso')}`,'services',i===0)).join('')}</section>
 <section class="tinted"><div class="shell block">${heading('Recursos','Prepara tu operación.',link('/herramientas','Todas las herramientas'))}${toolCards(3)}</div></section>${closePage()}`;
}

export function about(){
 return intro('Asesora inmobiliaria · KW Premier','Hola, soy Almendra Núñez.','Mi trabajo empieza por entender tu objetivo, explicarte las opciones y ordenar cada paso de la operación en CDMX y Estado de México.','living',whatsapp('Hablar conmigo','Me gustaría conocer tu asesoría.'))+`
 <section class="shell block split"><div>${heading('Mi forma de trabajar','¿Por qué trabajar conmigo?')}<p class="lead">Te acompaño desde la primera visita hasta la firma. Coordino contigo las consultas legales, fiscales y notariales y cuento con la red de KW Premier para dar difusión a tu propiedad.</p></div><div>
 ${[
 ['Una conversación honesta','Empezamos por tus motivos, presupuesto, tiempos y límites. Si identifico un costo o un riesgo, te lo explico antes de avanzar.'],
 ['Un precio con sustento','Comparo inmuebles, estado físico, ubicación y competencia activa. Distingo los precios de oferta de las ventas que podemos verificar.'],
 ['Seguimiento de cada visita','Revisamos la presentación, la difusión y los comentarios de las personas interesadas. Así podemos decidir cuándo ajustar la estrategia.'],
 ['Especialistas cuando hacen falta','Puedo coordinar la comunicación con notarios, valuadores y especialistas en crédito. La revisión jurídica y la formalización corresponden a los profesionales competentes.']
 ].map(([q,a],i)=>disclosure(q,'<p>'+a+'</p>','about',i===0)).join('')}</div></section>${closePage()}`;
}
export function locations(){
 return intro('Zonas','Colonias de CDMX','Compara dos direcciones con el mismo presupuesto. Visita en hora pico y al anochecer para evaluar el ruido, los trayectos y la vida en la calle.','city',link('/cdmx-o-estado-de-mexico','Comparar CDMX y Edomex'))+
 `<section class="shell block split" id="zonas"><div>${heading('Recorridos','Una visita por alcaldía.')}<p>Piensa en qué haces un día normal. ¿Dónde compras, qué calles cruzas y a qué hora regresas a casa?</p>${link('/guia-plusvalia-colonias-cdmx','Cómo comparar colonias')}</div><div>${zones.map(([q,a],i)=>disclosure(q,'<p>'+a+'</p>','zona',i===0)).join('')}${disclosure('Tlalpan · Sur de la ciudad','<p>Prueba el trayecto al trabajo a tu hora habitual. Anota las conexiones de transporte y los minutos a pie.</p>','zona')}</div></section>
 <section class="shell advisor">${photo('avenue','portrait')}<div>${heading('Área metropolitana','¿También buscas en Edomex?')}<p>Compara tus traslados, peajes y cuotas de mantenimiento en Naucalpan, Huixquilucan, Atizapán y Tlalnepantla.</p>${link('/propiedades','Definir mi búsqueda')}</div></section>${closePage('Quiero comparar zonas para mi próxima vivienda.')}`;
}
export function questions(){
 return `<section class="shell library"><div class="title"><p class="eyebrow">Asesoría</p><h1>Preguntas frecuentes</h1><p class="lead">Qué preguntar sobre documentos, comisiones y plazos antes de elegir.</p></div>
 <div class="faq-list" id="faq">${chips(['El proceso','Contratar asesoría'],'faq',['proceso','incomodas'])}
 ${['proceso','incomodas'].map((id,i)=>`<div data-faq-panel="${id}" ${i?'hidden':''}>${queryFAQ(faq.filter(([key])=>key===id).map(row=>row.slice(1)))}</div>`).join('')}</div></section>${closePage('Tengo una duda sobre mi operación.','¿Tienes otra pregunta?')}`;
}
export function contact(){
 return `<section class="shell block split contact" id="consulta"><div><p class="eyebrow">Almendra Núñez</p><h1>Cuéntame qué buscas.</h1><p class="lead">Puedes escribirme por WhatsApp o preparar una consulta por correo.</p>${whatsapp('Abrir WhatsApp','Me gustaría recibir asesoría.')}<p><a href="mailto:${email}">${email}</a></p>${link('/preguntas-frecuentes','Preguntas frecuentes')}</div>
 <form class="panel" id="brief"><h2>Consulta por correo</h2><label>Me interesa<select name="tema">${[...services.map(([id,label])=>[id,label]),['valor','Opinión de valor'],['otro','Otra consulta']].map(([id,t])=>`<option value="${id}">${t}</option>`).join('')}</select></label>
 <label>Colonia o municipio<input name="zona" maxlength="90" placeholder="Ej. Coyoacán"></label>
 <label>Mensaje<textarea name="mensaje" rows="4" required maxlength="900" placeholder="Tipo de inmueble, presupuesto y fechas"></textarea></label>
 <button class="pill dark">${icon('mail')} Preparar correo</button><p class="note">Revisa y envía el mensaje desde tu aplicación de correo.</p></form></section>`;
}
