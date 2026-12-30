import {regions} from './municipios.mjs';
import {mapData} from './listados.mjs';
import {icon, phone, email, whatsapp, esc} from './marca.mjs';

// Los mismos campos de operación, zona e importe alimentan las dos vías de contacto.
const modes=[
 ['comprar','buy','Comprar','Encontrar mi próximo hogar'],
 ['rentar','rent','Rentar','Encontrar mi próximo hogar'],
 ['vender','sell','Vender mi propiedad','Saber cuánto vale'],
 ['poner-en-renta','rent-out','Poner en renta mi propiedad','Encontrar un buen inquilino']
];
export const operationsEN = Object.fromEntries(modes.map(([id,key])=>[id,key]));
export const serviceSymbols={
 comprar:'M6 17 20 5l14 12M10 16v18h20V16M17 34V23h6v11M16 16h8M29 12V7h3v8',
 rentar:'M27 4a9 9 0 1 1-3 17.5L20 25h-4v4h-4v5H5v-7l13-13a9 9 0 0 1 9-10Z M29 9a2.5 2.5 0 1 1-.1 0M8 30l11-11',
 vender:'M9 35V5h4v30M5 10h30M17 15h16v14H17zM20 10v5m10-5v5M21 23l4-4 4 4M23 23v3h4v-3',
 'poner-en-renta':'M4 18 20 5l16 13M9 16v18h12M30 15v5M15 26v-5h6v5M34.5 25.5a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0Zm-8 3L21 34h4v-2h2v-2',
 'locales-comerciales-cdmx':'M7 7h26l3 10a4 4 0 0 1-8 0 4 4 0 0 1-8 0 4 4 0 0 1-8 0 4 4 0 0 1-8 0L7 7ZM12 17l2-10m6 10V7m8 10L26 7M7 21v13h26V21M13 34v-9h6v9m5-8h4'
};
export const symbol=id=>`<svg class="property-icon" aria-hidden="true" viewBox="0 0 40 40" width="36" height="36" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="${serviceSymbols[id]}"/></svg>`;

export const portrait=(priority=false)=>`<div class="portrait-frame"><img src="/assets/almendra-nunez-840.webp" srcset="/assets/almendra-nunez-480.webp 480w, /assets/almendra-nunez-840.webp 840w, /assets/almendra-nunez-1440.webp 1440w" sizes="(max-width:740px) 90vw, (max-width:1300px) 44vw, 580px" width="840" height="1120" alt="Almendra Nuñez, asesora de Infinito Inmobiliario" ${priority?'fetchpriority="high"':'loading="lazy"'} decoding="async"></div>`;
export const privacyLink='<a href="/aviso-de-privacidad" target="_blank" rel="noopener noreferrer">Aviso de privacidad</a>';
export const consent=()=>`<label class="approval"><input type="checkbox" required class="consent-check"><span>Autorizo a Almendra Nuñez a usar mis datos, incluidos los importes que comparta, para atender mi consulta. ${privacyLink}</span></label>`;
function controls(withMap=false){
 return `<div class="query-fields">
 <div class="query-part mode-part">
 <label for="op-choice" id="op-title" class="query-label">¿Qué necesitas?</label>
 <button type="button" class="query-control" id="op-choice" role="combobox" aria-haspopup="listbox" aria-controls="operations" aria-expanded="false" aria-labelledby="op-title">
 <span class="op-icon">${symbol('comprar')}</span><span id="chosen-op">Comprar</span>${icon('down')}</button>
 <input type="hidden" name="op" value="comprar">
 <div id="operations" role="listbox" aria-labelledby="op-title" hidden class="option-panel">
 ${modes.map(([id,key,label,description],i)=>`<div class="mode-choice" role="option" id="mode-${id}" aria-selected="${i===0}" data-mode-key="${id}" data-mode-en="${key}">${symbol(id)}<div><strong>${label}</strong><small>${description}</small></div>${icon('check')}</div>`).join('')}
 </div></div>
 <div class="query-part zone-part">
 <label class="query-label" for="zone" id="zone-title">¿Dónde quieres comprar?</label>
 <div class="query-control">${icon('pin')}<input id="zone" name="zone" type="text" maxlength="80"${withMap?'':' required'} placeholder="Alcaldía o municipio" autocomplete="off" autocapitalize="words" spellcheck="false" role="combobox" aria-expanded="false" aria-controls="zones" aria-autocomplete="list" aria-describedby="zone-note">
 <button class="zone-toggle" type="button" tabindex="-1" aria-label="Ver zonas" aria-controls="zone-menu" aria-expanded="false">${icon('down')}</button></div>
 <div hidden class="option-panel place-panel" id="zone-menu">
 <div class="zone-search">${icon('search')}
 <input id="zone-search" type="search" enterkeyhint="search" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="80" placeholder="Buscar por nombre" aria-label="Buscar alcaldía o municipio" aria-autocomplete="list" aria-controls="zones" aria-describedby="zone-note">
 <button type="button" id="clear-zone-search" aria-label="Borrar búsqueda" hidden>${icon('close')}</button>
 </div>
 <div class="region-select" role="group" aria-label="Filtrar por ubicación">
 <button type="button" data-scope="all" aria-pressed="true">Todas</button>
 <button type="button" data-scope="0" aria-pressed="false">CDMX</button>
 <button type="button" data-scope="1" aria-pressed="false">Edomex</button>
 </div>
 <span class="sr" id="zone-status" role="status" aria-atomic="true"></span>
 <div class="zone-results" tabindex="0" role="region" aria-label="Resultados de zonas">
 <p id="no-zone" hidden>Sin coincidencias. Prueba otro nombre o cambia el filtro.</p>
 <div id="zones" role="listbox" aria-labelledby="zone-title">
 ${withMap?'<div hidden role="option" id="zone-default" aria-selected="false">Mapa inicial</div>':''}
 ${regions.map((list,g)=>`<div role="group" data-region="${g}" aria-labelledby="group-${g}"><span class="zone-heading" id="group-${g}">${g?'Estado de México':'Ciudad de México'}</span>${list.map(([code,z])=>`<div id="place-${code}" role="option" data-place="${esc(z)}"${withMap?mapData(code):''} aria-selected="false">${esc(z)}</div>`).join('')}</div>`).join('')}
 <div hidden role="option" id="custom-zone" data-place="" aria-selected="false"><span></span>${icon('check')}</div>
 </div></div></div><span id="zone-note" class="sr">Busca entre 16 alcaldías y 125 municipios. También puedes escribir tu colonia.</span></div>
 <div class="query-part amount-part">
 <label class="query-label" for="high" id="price-title">Presupuesto máximo</label>
 <div class="query-control"><span id="currency-sign" aria-hidden="true">$</span><input id="high" name="high" data-pesos inputmode="decimal" autocomplete="off" maxlength="17"${withMap?'':' required'} aria-describedby="money-unit">
 <button type="button" id="currency-choice" role="combobox" aria-haspopup="listbox" aria-label="Moneda" aria-controls="currencies" aria-expanded="false"><span id="money-unit">MXN</span>${icon('down')}</button></div>
 <input name="currency" type="hidden" value="MXN">
 <div id="currencies" role="listbox" aria-label="Moneda del importe" hidden class="option-panel">
 ${[['MXN','Peso mexicano','$'],['USD','Dólar estadounidense','$'],['EUR','Euro','€']].map(([code,name,sign])=>`<div role="option" id="unit-${code}" data-currency="${code}" data-symbol="${sign}" aria-selected="${code==='MXN'}"><strong>${code}</strong><span>${name}</span>${icon('check')}</div>`).join('')}
 </div>
 </div></div>
 ${withMap?'':'<p id="pricing-tip" hidden>¿Aún no lo sabes? Puedes dejarlo en blanco. Juntos comparamos propiedades de tu zona para definir el precio de salida.</p>'}`;
}
export function finder(){
 return `<form id="finder" class="inquiry" data-whatsapp="https://wa.me/${phone}" method="dialog" novalidate aria-label="Buscar propiedades o pedir asesoría">
 ${controls(true)}
 <div class="finder-foot">
   <div class="finder-options"><button id="extra-filters" type="button" aria-haspopup="dialog" aria-controls="filter-dialog">${icon('sliders')}<span>Más filtros</span></button>
   <span id="search-hint">Se abre KW con tu zona y presupuesto en MXN.</span></div>
   <p id="pricing-tip" hidden>El precio es opcional. Te ayudo a definirlo.</p>
 </div>
 <button class="pill query-submit" disabled type="submit" aria-describedby="search-hint">${icon('search')}${icon('wa')}<span>Buscar propiedades</span></button>
 <p class="query-error" id="inquiry-error" role="alert" hidden></p>
 </form>`;
}

export function leadPage(){
 return `<section class="shell lead-page">
 <div class="lead-intro"><p class="eyebrow">Asesoría inmobiliaria · CDMX y Edomex</p>
 <h1>Cuéntame tus planes.</h1>
 <p class="lead">Si estás buscando tu próximo hogar o quieres vender o poner en renta tu propiedad, te ayudo a dar el primer paso.</p>
 <a class="lead-profile" href="/conoceme">${portrait()}<span><strong>Almendra Nuñez</strong><small>Asesora inmobiliaria · KW Premier</small></span></a>
 <div class="direct-option"><p>¿Prefieres conversar ahora?</p>${whatsapp('WhatsApp directo','formulario')}</div>
 <div class="share-form"><button type="button" class="copy-form" hidden>${icon('copy')}<span>Copiar enlace</span></button>
 <a href="/assets/formulario-qr.png" download="Infinito-Inmobiliario-Formulario.png" aria-label="Descargar QR del formulario">${icon('qr')}Descargar QR</a><span class="sr" role="status" id="copy-status"></span></div>
 </div>
 <noscript><p class="fallback">Activa JavaScript para preparar tu solicitud o escribe a <a href="mailto:${email}">${email}</a>.</p></noscript>
 <form class="panel inquiry" id="prospect" data-whatsapp="https://wa.me/${phone}" method="dialog" novalidate aria-labelledby="inquiry-heading">
 <h2 id="inquiry-heading">Tu solicitud de asesoría</h2>
 <label>¿Cómo te llamas?<input name="client" autocomplete="given-name" maxlength="60" required placeholder="Tu nombre"></label>
 ${controls()}
 <label>Tipo de propiedad<select name="property">${['Casa','Departamento','Local comercial','Oficina','Terreno','Otro','Por definir'].map((type,i)=>`<option value="${type}"${i===6?' selected':''}>${type}</option>`).join('')}</select></label>
 <label>¿Qué más te gustaría contarme? <small>(opcional)</small><textarea name="details" rows="3" maxlength="450" aria-describedby="detail-note" placeholder="Colonia, recámaras, fechas o algo que sea importante para ti."></textarea></label>
 <p id="detail-note" class="note">Evita incluir identificaciones, datos bancarios o la dirección exacta.</p>
 <fieldset class="via"><legend>¿Cómo quieres enviar tu consulta?</legend>
 <div>${[['wa','WhatsApp'],['mail','Correo']].map(([k,label],i)=>`<label><input type="radio" name="channel" value="${k}" ${i?'':'checked'}>${icon(k)}${label}</label>`).join('')}</div></fieldset>
 ${consent()}
 <p class="query-error" id="inquiry-error" role="alert" hidden></p>
 <button class="pill query-submit" disabled>${icon('wa')}<span>Continuar a WhatsApp</span></button>
 <p class="note delivery-note" id="delivery" role="status">Revisa el borrador y envíalo desde WhatsApp. Tu número servirá para responderte.</p>
 <a class="text-link" href="mailto:${email}" hidden id="contact-email">${email}</a>
 </form>
 </section>`;
}
