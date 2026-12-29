import {esc,photo,icon,whatsapp,link,closePage,chips} from './marca.mjs';
import {posts,categories} from './articulos.mjs';
import {guides} from './contenido.mjs';
export const published='2026-12-28';
const pictures=['city','kitchen','agreement','visit','avenue','apartment','living','sale','budget','rental'];
const related=[
 ['zonas','Comparar colonias'],['escrituracion','Estimar gastos de escritura'],['escrituracion','Simular una reducción de Jornada Notarial'],
 ['isr','Revisar mi caso de ISR'],['zonas','Explorar zonas'],['comprar','Planear una visita'],['rentar','Buscar vivienda en renta'],
 ['vender','Preparar mi venta'],['hipoteca','Calcular mi mensualidad'],['conoceme','Conocer a Almendra']
];
export const stories=posts.map(([slug,cat,title,description,lead,...sections],i)=>({
 slug,cat,title,description,lead,sections:sections.map(s=>s.split('|')),image:pictures[i],related:related[i],
 time:Math.max(1,Math.ceil([lead,...sections].join(' ').split(/\s+/).length/160))
}));
export const readingList=guides.map((g,i)=>({...g,image:['avenue','agreement','budget','kitchen','city','visit'][i],lead:g.intro,description:g.intro,related:[['diagnostico','Iniciar diagnóstico'],['comprar','Preparar mi compra'],['hipoteca','Calcular mi mensualidad'],['rentar','Preparar mi renta'],['zonas','Explorar zonas'],['isr','Revisar mi caso de ISR']][i]}));
export function storyCards(list,level=2){
 return `<div class="stories">${list.map(({slug,cat,image,time,title,description},i)=>`<a class="story" ${time?`data-cat="${cat}"`:''} href="/${slug}"><div class="media">${photo(image)}</div>
 <div class="story-copy"><small>${time?categories[cat]+' <span>· '+time+' min</span>':'Guía 0'+(i+1)}</small><h${level}>${title}</h${level}><p>${description}</p></div></a>`).join('')}</div>`;
}
export function blog(guide=false){
 return `<section class="shell library"><div class="title">${guide?`<a class="crumb" href="/herramientas">${icon('back')} Herramientas</a><h1>Guías inmobiliarias</h1><p class="lead">Seis lecturas para preparar una visita, comparar créditos y saber qué preguntar antes de firmar.</p>`:`<p class="eyebrow">CDMX y Estado de México</p><h1>Blog inmobiliario</h1><p class="lead">Ideas para elegir dónde vivir, planear tu compra y preparar una venta.</p>`}</div>
 ${guide?'':chips(['Todos',...categories],'filter',[-1,0,1,2,3])+`<label class="filter-select"><select aria-label="Filtrar por categoría"><option value="-1">Todos los artículos</option>${categories.map((c,i)=>`<option value="${i}">${c}</option>`).join('')}</select>${icon('down')}</label>`}<p class="sr" id="filter-status" role="status"></p>
 ${storyCards(guide?readingList:stories)}</section>${closePage()}`;
}
const jornada=['https://www.cdmx.gob.mx/public/InformacionTramite.xhtml?idTramite=637','Constancia de reducción · Gobierno de la CDMX'];
const sources={
 'escriturar-casa-cdmx':jornada,'jornada-notarial-cdmx':jornada,
 'exencion-isr-venta-casa':['https://www.diputados.gob.mx/LeyesBiblio/pdf/LISR.pdf#page=119','Ley del ISR, artículo 93 · Cámara de Diputados (PDF)'],
 'credito-bancario-infonavit-cofinavit':['https://portalmx.infonavit.org.mx/','Portal Infonavit']
};
export function reading(a){
 const guide=a.slug.startsWith('guia-'),back=guide?'/guias':'/blog',source=a.source?[a.source,'Consulta oficial · Infonavit']:sources[a.slug];
 return `<article class="shell reading">
 <div class="read-head"><a class="crumb" href="${back}">${icon('back')}${guide?'Todas las guías':'Blog inmobiliario'}</a>
 <p class="eyebrow">${guide?'Guía inmobiliaria':categories[a.cat]}</p>
 <h1>${a.title}</h1><p class="lead">${a.lead}</p>
 <div class="byline">Infinito Inmobiliario ${guide?'':` · <time datetime="${published}">28 de diciembre de 2026</time> · ${a.time} min de lectura`}</div></div>
 ${photo(a.image,'wide',true)}
 <div class="read-body">${a.sections.map(([q,p])=>`<section><h2>${q}</h2><p>${p}</p></section>`).join('')}
 ${source?`<p class="source-note">Fuente · <a href="${esc(source[0])}">${source[1]}</a></p>`:''}
 ${guide?'<p class="note">Contenido orientativo. Confirma los requisitos de tu operación con el especialista correspondiente.</p>':''}
 <aside class="read-links">${link('/'+a.related[0],a.related[1])}${link(back,guide?'Ver las seis guías':'Más artículos')}</aside>
 ${whatsapp('¿Tienes dudas sobre tu propiedad? Escríbeme','Tengo una consulta sobre «'+a.title+'».')}</div></article>`;
}
