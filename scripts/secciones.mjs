import {readFileSync} from 'node:fs';
import {consent} from './consultas.mjs';
import {icon,whatsapp,link,heading,closePage,chips,disclosure,photo,phone} from './marca.mjs';
const udi = JSON.parse(readFileSync(new URL('../udi-oficial.json',import.meta.url),'utf8'));
if (!Object.entries(udi.rates).every(([day,rate])=>/^\d{4}-\d\d-\d\d$/.test(day)&&Number.isFinite(rate)&&rate>0)) throw Error('Valor de UDI no válido');
export const tools=[
 ['hipoteca','Simulador hipotecario','Calcula la mensualidad y explora cómo baja el saldo de tu crédito.','home'],
 ['escrituracion','Gastos de escrituración','Estima el costo de firmar en CDMX y aplica la reducción de Jornada Notarial.','file'],
 ['isr','ISR al vender','Revisa qué preguntar en la notaría sobre la exención de casa habitación.','shield'],
 ['diagnostico','Diagnóstico inmobiliario','Define tus próximos pasos para comprar, vender o rentar.','map'],
 ['guias','Guías inmobiliarias','Consulta seis lecturas sobre crédito, documentos y ubicación.','guide']
];
export const toolCards=(count=5)=>`<div class="tools-grid">${tools.slice(0,count).map(([id,title,desc,symbol])=>`<a class="tool-card" href="/${id}"><div class="tool-icon">${icon(symbol)}</div><div><h3>${title}</h3><p>${desc}</p></div><span class="tool-label">${({hipoteca:'Calcular mensualidad',escrituracion:'Estimar gastos',isr:'Revisar requisitos',diagnostico:'Crear mi plan',guias:'Explorar guías'})[id]}</span></a>`).join('')}</div>`;
export function hub(){
 return `<section class="shell library">
 <div class="title"><p class="eyebrow">Recursos inmobiliarios</p><h1>Herramientas</h1><p class="lead">Del primer presupuesto a la firma. Haz una estimación y prepara las preguntas para tu asesoría.</p></div>
 <div class="spotlight">
 <div><p class="eyebrow">Crédito hipotecario</p><h2>¿Cuánto pagarías al mes?</h2>
 <p>Prueba un precio y ajusta el enganche, la tasa y el plazo en el simulador.</p>
 <div class="preview-field"><label for="quick">Precio del inmueble</label> <output for="quick" id="quick-value"></output></div>
 <input type="range" min="500000" max="15000000" step="50000" value="3000000" id="quick" aria-label="Precio del inmueble en pesos">
 <a href="/hipoteca" class="pill" data-carry="quick">Personalizar crédito ${icon('arrow')}</a></div>
 <div class="preview">${photo('budget','',true)}<div class="glass"><span>Mensualidad estimada</span><strong id="quick-result" aria-live="polite"></strong><small>20% de enganche · 10% anual · 20 años</small><small>Ejemplo en MXN sin seguros ni comisiones.</small></div></div></div>
 ${heading('Calculadoras y guías','Elige una herramienta.')}${toolCards()}</section>${closePage('Quiero resolver una duda sobre las herramientas.')}`;
}
function title(name,copy){
 return `<div class="tool-head"><a class="crumb" href="/herramientas">${icon('back')} Herramientas</a><h1>${name}</h1><p class="lead">${copy}</p></div>`;
}
function toolNav(id){
 return `<div class="shell more-tools">${heading('Más recursos','Sigue explorando.')}<div class="resource-row">${tools.filter(([k])=>k!==id).map(([k,t,,symbol])=>`<a href="/${k}">${icon(symbol)}${t}</a>`).join('')}</div></div>`;
}
function amount(key,label,value='',prefix='$',hint='',max='1000000000'){
 const pesos=prefix==='$';
 return `<label class="field"><span>${label}</span><span class="input-wrap">${pesos?'<span>$</span>':''}<input name="${key}" ${pesos?'data-pesos':''} required inputmode="${key==='years'?'numeric':'decimal'}" autocomplete="off" maxlength="18" value="${value}" data-max="${max}" placeholder="${hint||'0'}"><span>${pesos?'MXN':prefix}</span></span></label>`;
}
function range(key,label,min,max,step,value){
 return `<input type="range" aria-label="${label}" data-slide="${key}" min="${min}" max="${max}" step="${step}" value="${value}">`;
}
const resultLine=(title,id)=>`<div><dt>${title}</dt><dd data-val="${id}">—</dd></div>`;
const print=`<button type="button" class="text-link print" data-print>${icon('print')}Imprimir estimación</button>`;
const reset=`<button type="reset" class="reset">${icon('reset')}Restablecer</button>`;
function shareDialog(){
 return `<dialog id="share" aria-labelledby="share-heading">
 <form class="panel" action="https://wa.me/${phone}" method="get" target="_blank" rel="noopener noreferrer">
 <div class="panel-top"><h2 id="share-heading" tabindex="-1" autofocus>Consulta con Almendra</h2><button data-close type="button" aria-label="Cerrar">${icon('close')}</button></div>
 <p class="note">Puedes editar el resumen antes de abrir WhatsApp. Tú decides si lo envías.</p>
 <label>Mensaje<textarea name="text" required maxlength="700" rows="9"></textarea></label>
 <div class="share-agreement">${consent()}</div><div class="share-actions"><button type="button" data-close>Cancelar</button><button class="pill">${icon('wa')}Abrir WhatsApp</button></div>
 </form></dialog>`;
}
function balanceChart(){
 return `<div class="balance"><div class="chart-top"><span id="chart-label">Saldo pendiente</span><strong data-val="balance"></strong></div>
 <svg viewBox="0 0 360 94" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ff6060" stop-opacity=".43"/><stop offset="1" stop-color="#ff6060" stop-opacity=".02"/></linearGradient></defs>
 <path class="grids" d="M6 7H354M6 47H354M6 87H354"/>
 <path id="area" fill="url(#fade)"/><path id="curve" stroke="#ff6565" fill="none" stroke-width="2.5"/><path id="marker" stroke="white" stroke-dasharray="3 3"/><circle id="point" r="4" fill="white"/></svg>
 <input id="year" type="range" min="0" max="20" step="1" value="5" aria-label="Año del crédito">
 <div class="chart-top labels"><span>Inicio</span><span data-val="year"></span><span data-val="term"></span></div></div>`;
}
export function calculator(loan){
 const id=loan?'hipoteca':'escrituracion';
 const label=loan?'Simulador hipotecario':'Gastos de escrituración';
 const lead=loan?'Ajusta tu enganche, la tasa y el plazo para comparar mensualidades.':'Estima cuánto reservar para la firma de tu propiedad en CDMX.';
 const inputs=loan?`
 <div>${amount('initial','Enganche','600,000')}${range('initial','Enganche como porcentaje del precio',0,99,1,20)}<p class="note" id="pct"></p></div>
 <div class="two-fields">${amount('rate','Tasa anual fija','10','%','','100')}${amount('years','Plazo','20','años','','40')}</div>
 <div class="term-picks" aria-label="Plazos frecuentes">${[5,10,15,20,25,30].map(n=>`<button type="button" data-term="${n}">${n}</button>`).join('')}</div>`:`
 ${amount('percent','Gastos sobre el precio','8','%','','100')}
 <p class="note">El 8% es un ejemplo editable. Usa la proporción de tu cotización para afinar el cálculo.</p>
 <label class="switch"><input type="checkbox" name="benefit" role="switch" aria-controls="discount"><span>Aplicar Jornada Notarial</span></label>
 <fieldset id="discount" hidden disabled><legend class="sr">Reducción confirmada por la notaría</legend>
 <p class="note">Incluye solo los conceptos y la reducción confirmados por la notaría.</p>
 ${amount('base','Gastos que reciben descuento','','$', 'Ej. 50,000')}${amount('cut','Reducción confirmada','','%','Ej. 20','100')}</fieldset>`;
 const breakdown=loan?resultLine('Monto del crédito','principal')+resultLine('Intereses totales','interest')+resultLine('Total de mensualidades','total'):resultLine('Gastos antes de reducción','cost')+resultLine('Ahorro estimado','saving')+resultLine('Precio más gastos','total');
 return `<section class="tinted workspace"><div class="shell">
 ${title(label,lead)}
 <div class="workbench">
 <form class="panel calculation" id="${loan?'loan':'closing'}" novalidate>
 <div class="panel-top"><h2>Datos del inmueble</h2>${reset}</div>
 <button type="submit" class="mobile-result"><span>${loan?'Mensualidad':'Gastos'}<strong></strong></span><span>Ver detalle ${icon('down')}</span></button>
 <div>${amount('price','Precio del inmueble','3,000,000')}${range('price','Precio del inmueble en pesos',50000,15000000,50000,3000000)}</div>
 ${inputs}<p class="feedback" role="status" hidden></p>
 </form>
 <section tabindex="-1" class="summary" id="summary">
 <h2>${loan?'Mensualidad estimada':'Gastos estimados'}</h2><output data-val="payment" aria-live="polite">—</output><small>Pesos mexicanos · MXN</small>
 <div class="detail-result">${loan?balanceChart():`<div class="saving-bar"><div><span id="before"></span><span id="saved"></span></div><p data-val="benefit"></p></div>`}
 <dl>${breakdown}</dl></div><p class="invalid-result" hidden>Revisa los datos para actualizar tu estimación.</p>
 <p class="note">${loan?'Pagos fijos de capital e intereses. Excluye seguros, comisiones y gastos de escrituración.':'La notaría determina los importes definitivos y la elegibilidad de cada concepto.'}</p></section></div>
 <div class="calc-actions"><button type="button" class="pill" data-share aria-haspopup="dialog" aria-controls="share">${icon('wa')}Consultar mi cálculo</button>${print}<a data-carry="price" class="text-link" href="/${loan?'escrituracion':'hipoteca'}">Usar este precio en ${loan?'escrituración':'el simulador hipotecario'} ${icon('arrow')}</a></div>${shareDialog()}
 </div></section>
 <section class="shell block split"><div>${heading('Sobre el cálculo',loan?'Cómo leer tu estimación.':'Antes de firmar.') }${link(loan?'/credito-bancario-infonavit-cofinavit':'/jornada-notarial-cdmx',loan?'Comparar tipos de crédito':'Consultar la Jornada Notarial')}</div>
 <div>${(loan?[
 ['¿Cómo se obtiene la mensualidad?','Restamos el enganche al precio y dividimos la tasa anual entre doce. Con esa tasa mensual y el número de pagos calculamos una cuota fija. Si la tasa es cero, el crédito se divide entre los meses.'],
 ['¿Qué muestra la gráfica?','Mueve el control para ver cuánto capital quedaría al terminar cada año. El saldo supone pagos puntuales sin abonos adicionales.'],
 ['¿Qué debo comparar con el banco?','Pide la tabla de amortización, el costo anual total (CAT), las comisiones y los seguros. Compara ofertas para el mismo monto y plazo.']
 ]:[
 ['¿Qué incluye la escritura?','Pide un desglose del impuesto de adquisición (ISAI), honorarios e IVA aplicable, derechos registrales, avalúo y certificados. La base fiscal puede diferir del precio acordado.'],
 ['¿Cómo se calcula el descuento?','Multiplica únicamente los gastos elegibles por la reducción confirmada. Por ejemplo, 20% de $50,000 de conceptos elegibles equivale a un ahorro de $10,000.'],
 ['¿Cómo comparo cotizaciones?','Usa la misma propiedad y fecha. Verifica que ambas cotizaciones incluyan los mismos conceptos y revisa las condiciones de cada beneficio.']
 ]).map(([q,a])=>disclosure(q,'<p>'+a+'</p>')).join('')}</div></section>
 ${toolNav(id)}${closePage('Tengo una pregunta sobre '+(loan?'mi crédito hipotecario.':'los gastos de escrituración.'))}`;
}

const yesNo=(key,label)=>`<fieldset class="binary"><legend>${label}</legend>${['Sí','No'].map((t,i)=>`<label><input type="radio" name="${key}" value="${i?'no':'yes'}" required><span>${t}</span></label>`).join('')}</fieldset>`;
export function orientation(isr){
 const slug=isr?'isr':'diagnostico';
 const inputs=isr?`<form id="isr-form" class="panel">
 ${yesNo('home','¿Puedes acreditar que es tu casa habitación?')}
 ${yesNo('prior','¿Aplicaste esta exención en los últimos tres años?')}
 ${amount('price','Precio estimado de venta','','$', 'Ej. 4,500,000')}
 <label>Fecha de referencia<input type="date" name="signed" required min="1995-04-04" max="9999-12-31" aria-describedby="udi-note"></label>
 <p id="udi-note" class="note"><span id="udi-caption"></span> <a class="source-link" href="https://www.banxico.org.mx/tipcamb/llenarInflacionAction.do" target="_blank" rel="noopener noreferrer">Banco de México ${icon('up')}</a></p>
 <label hidden id="manual-rate">Pesos por UDI (opcional)<input type="number" name="udi" inputmode="decimal" step="0.000001" min="0.000001" max="1000" placeholder="Valor publicado por Banxico"></label>
 <script type="application/json" id="udi-dates">${JSON.stringify(udi.rates)}</script>
 <button class="pill">Ver orientación ${icon('arrow')}</button></form>`:
 `<form id="path-form" class="panel">
 ${chips(['Comprar','Vender','Rentar'],'path',['comprar','vender','rentar'])}
 <div><div class="step-line"><div></div></div><p class="note" id="step-label" aria-live="polite"></p></div>
 <div id="question"></div>
 <div class="step-actions"><button class="text-link" data-back type="button">${icon('back')} Atrás</button><button class="pill" data-next>Continuar ${icon('arrow')}</button></div></form>`;
 const guidance=isr?'Revisa los requisitos iniciales para la exención de ISR por venta de casa habitación.':'Responde tres preguntas sobre tu proyecto. Obtendrás una lista de los siguientes pasos.';
 return `<section class="tinted workspace"><div class="shell">
 ${title(isr?'ISR al vender tu vivienda':'Diagnóstico inmobiliario',guidance)}
 <div class="workbench assessment">${inputs}
 <section class="summary" tabindex="-1">${isr?'<div id="tax-reference" hidden><span>Referencia de 700,000 UDIS</span><strong></strong><small></small></div>':''}
 <div id="initial-info">${isr?'':`<div class="tool-icon">${icon('map')}</div>`}<h2>${isr?'Qué conviene tener a mano':'Tu plan personal'}</h2>
 <p>${isr?'Tu comprobante de domicilio, la fecha de tu última exención y el precio esperado de venta.':'Elige tu operación. Te ayudaré a identificar qué datos necesitas antes de visitar, publicar o firmar.'}</p></div>
 <div id="${isr?'isr-result':'path-result'}" class="response" role="status" hidden></div>
 <p class="note">${isr?'La notaría determina la exención y la retención que correspondan. Este ejercicio no calcula el impuesto.':'Esta orientación inicial no constituye un avalúo, aprobación de crédito ni dictamen jurídico.'}</p></section>
 </div></div></section>
 ${isr?`<section class="shell block split"><div>${heading('Para vendedores','Antes de acudir a la notaría.')}${link('/exencion-isr-venta-casa','Guía de ISR')}</div><div>
 ${disclosure('¿Qué significa el límite en UDIS?','<p>La referencia de 700,000 UDIS cambia de valor en pesos. Usamos el valor de Banco de México para la fecha indicada cuando está disponible. Para otras fechas puedes ingresar el dato oficial. Confirma la fecha y las condiciones con el fedatario.</p><a href="https://www.diputados.gob.mx/LeyesBiblio/pdf/LISR.pdf#page=119">Cámara de Diputados · Artículo 93 de la Ley del ISR (PDF)</a>')}
 ${disclosure('¿Qué pasa si la venta causa ISR?','<p>El notario revisa el costo de adquisición actualizado y las deducciones que procedan, como mejoras comprobables, gastos notariales y comisiones. Lleva las escrituras y facturas disponibles.</p><p>Consulta los <a href="https://www.diputados.gob.mx/LeyesBiblio/pdf/LISR.pdf#page=149">artículos 120 y 121 de la Ley del ISR (PDF)</a>.</p>')}
 </div></section>`:''}${toolNav(slug)}${closePage(isr?'Quiero revisar mi caso antes de vender.':'Me gustaría revisar mi proyecto inmobiliario.')}`;
}
