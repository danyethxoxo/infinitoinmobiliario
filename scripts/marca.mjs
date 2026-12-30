// Componentes compartidos. El contacto comercial se define una sola vez.
import {chatMessage} from './mensajes.mjs';
export const root='https://infinitoinmobiliario.com';
export const phone='525630720715';
const printedPhone = phone.replace(/^(\d{2})(\d{2})(\d{4})(\d{4})$/, '+$1 $2 $3 $4');
export const email='almendra.nunez@kwmexico.mx';
export const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export const mark=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 82 46" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.7" aria-hidden="true"><path d="M41 23C30 9 25 5 18 6C-2 8 0 40 19 40C35 40 47 6 63 6C83 6 83 40 63 40C55 40 49 33 41 23Z"/><path stroke-width="2.8" d="M11 29V20L19 14L27 20V26"/></svg>`;
const paths={
 sliders:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
 search:'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0Zm-1.9 4.6L21 21',
 wa:'M20.8 11.7a8.9 8.9 0 0 1-13.2 7.9L3 21l1.3-4.6a8.9 8.9 0 1 1 16.5-4.7Z',
 qr:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM6.5 6.5h.01M17.5 6.5h.01M6.5 17.5h.01M14 14h3v3h-3v4m7-7v3m-4 4h4',
 copy:'M9 9h11v12H9zM15 6V3H4v12h2',
 arrow:'m9 5 7 7-7 7',up:'M6 18 18 6M6 6h12v12',back:'M20 12H4m7-7-7 7 7 7',
 down:'m6 9 6 6 6-6',more:'M5 12h14M12 5v14',menu:'M3 8h18M3 16h18',close:'m5 5 14 14M5 19 19 5',
 pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
 home:'m2 11 10-9 10 9M5 9v12h5v-7h4v7h5V9',key:'M14 14a6 6 0 1 0-4-4l-8 8v4h4v-3h3v-2h2l3-3ZM17 7h.1',
 loan:'M3 21h18M5 18v-7m5 7V8m5 10v-5m5 5V4M3 7l6-5 6 6 6-6',
 file:'M14 2H5v20h14V7Zm0 0v6h5M8 12h8M8 16h5',
 shield:'m12 2 8 3v6q0 7-8 11-8-4-8-11V5ZM8 12l3 3 5-6',
 map:'m3 5 6-3 6 3 6-3v17l-6 3-6-3-6 3ZM9 2v17m6-14v17',
 guide:'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2Zm0 0v15',
 check:'m5 12 5 5 9-10',reset:'M3 5v6h6M3 11a9 9 0 1 1 2 7',
 print:'M7 8V3h10v5M6 18H2V8h20v10h-4M6 14h12v8H6Zm11-3h1',
 calc:'M6 2h12q2 0 2 2v16q0 2-2 2H6q-2 0-2-2V4q0-2 2-2ZM8 7h8M8 11h.1m4 0h.1m4 0h.1M8 15h.1m4 0h.1m4 0v3M8 18h.1m4 0h.1',
 mail:'M2 5h20v14H2ZM2 6l10 8L22 6'
};
export function icon(name){
 if(!paths[name])throw Error(name);
 return `<svg class="ico i-${name}" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/>${name==='wa'?'<path stroke="none" fill="currentColor" d="M8.1 7.3c.3-.3.7-.3 1-.3.4 0 .6.1.8.6l.9 2c.2.4 0 .7-.3 1l-.6.7q.9 2 3.6 3l.9-1c.2-.3.5-.3.9-.1l2 .9c.3.2.3.5.2 1-.2 1.2-1.4 1.9-2.6 1.8-3.6-.5-7.7-4.3-7.7-7.6 0-.8.4-1.6.9-2Z"/>':''}</svg>`;
}
export const link=(href,label,kind='arrow')=>`<a class="text-link" href="${href}">${label}${icon(kind)}</a>`;
const chatURL=topic=>'https://wa.me/'+phone+'?text='+encodeURIComponent(chatMessage(topic));
export function whatsapp(label='WhatsApp',topic='general',style=''){
 return `<a class="pill whatsapp ${style}" href="${chatURL(topic)}" target="_blank" rel="noopener noreferrer">${icon('wa')}${label}</a>`;
}
export const logo=`<a class="brand" href="/" aria-label="Infinito Inmobiliario, inicio">${mark}<span>Infinito <small>Inmobiliario</small></span></a>`;
export const nav=[['conoceme','Conóceme'],['propiedades','Propiedades'],['necesitas','Servicios'],['herramientas','Herramientas'],['blog','Blog']];
export function languageSwitch(en,destination){
 return `<a class="language-switch" href="${destination}" hreflang="${en?'es-MX':'en'}" aria-label="ES / EN · ${en?'Switch to Spanish':'Cambiar a inglés'}"><span class="${en?'':'current'}">ES</span> <span aria-hidden="true">/</span> <span class="${en?'current':''}">EN</span></a>`;
}
export function header(slug,section){
 return `<a href="#contenido" class="skip">Saltar al contenido</a>
 <header class="top"><div class="shell bar">${logo}<div class="print-id">Almendra Nuñez · ${printedPhone}<br>infinitoinmobiliario.com</div>
 <nav id="site-nav" aria-label="Navegación principal">${nav.map(([id,label])=>`<a href="/${id}"${slug===id?' aria-current="page"':section===id?' aria-current="true"':''}>${label}</a>`).join('')}</nav>
 <div class="nav-actions"><!--idioma-->${whatsapp('<span>WhatsApp</span>','general','nav-cta')}</div><button type="button" aria-controls="site-nav" aria-expanded="false" aria-label="Abrir menú" class="menu-button">${icon('menu')}${icon('close')}</button></div></header>`;
}
export function footer(){
 return `<footer class="end"><div class="shell">
 <div class="footer-grid"><div>${logo}<p>Almendra Nuñez<br>CDMX y Estado de México</p><img src="/assets/kw-premier-white.png" alt="Asociada a KW Premier" loading="lazy" width="118"></div>
 <div><strong>Servicios</strong><a href="/comprar">Comprar</a><a href="/vender">Vender</a><a href="/rentar">Rentar vivienda</a><a href="/poner-en-renta">Poner en renta</a><a href="/locales-comerciales-cdmx">Locales comerciales</a></div>
 <div><strong>Explora</strong><a href="/zonas">Zonas</a><a href="/herramientas">Herramientas</a><a href="/guias">Guías</a><a href="/blog">Blog</a><a href="/preguntas-frecuentes">Preguntas frecuentes</a></div>
 <div><strong>Habla con Almendra</strong><a href="${chatURL('general')}" target="_blank" rel="noopener noreferrer">${icon('wa')} ${printedPhone}</a><a href="mailto:${email}">${email}</a><a href="/contacto">${icon('mail')} Escribir por correo</a><a href="/formulario">Formulario de asesoría</a></div></div>
 <a class="signature" href="/">Infinito Inmobiliario</a>
 <div class="fine"><span>© Infinito Inmobiliario</span><nav aria-label="Información legal"><a href="/aviso-de-privacidad">Aviso de privacidad</a><a href="/terminos">Términos y derechos</a><a href="/cookies">Cookies</a><button type="button" data-consent-settings>Preferencias de privacidad</button></nav><a href="#contenido">Volver arriba ${icon('arrow')}</a></div></div></footer>`;
}
export const photo=(name,cls='',priority=false)=>`<img class="${cls}" alt="" ${priority?'fetchpriority="high"':'loading="lazy"'} decoding="async" src="/assets/editorial-${name}.webp" srcset="/assets/thumb-${name}.webp 720w, /assets/editorial-${name}.webp 1440w" sizes="${cls==='wide'?'(max-width: 960px) 94vw, 920px':priority?'(max-width: 740px) 92vw, 50vw':'(max-width: 740px) 85vw, 420px'}">`;
export const intro=(kicker,title,sub,photoName,cta='')=>`<section class="page-hero shell"><div><p class="eyebrow">${kicker}</p><h1>${title}</h1><p class="lead">${sub}</p>${cta}</div>${photo(photoName,'cover',true)}</section>`;
export const heading=(tag,title,action='')=>`<div class="heading"><div>${tag?`<p class="eyebrow">${tag}</p>`:''}<h2>${title}</h2></div>${action}</div>`;
export const closePage=(topic='general',title='¿Lo revisamos juntos?')=>`<section class="shell outro"><h2>${title}</h2>${whatsapp('Hablar con Almendra',topic)}</section>`;
export function disclosure(title,content,group='',open=false){
 return `<details ${group?`name="${group}"`:''} ${open?'open':''}><summary>${title}${icon('more')}</summary><div class="answer">${content}</div></details>`;
}
export const chips=(labels,key,values,selected=0)=>`<div class="chips">${labels.map((item,i)=>`<button type="button" data-${key}="${values?.[i]??i}" aria-pressed="${i===selected}">${item}</button>`).join('')}</div>`;
