import {information} from './asesoria.mjs';
﻿import fs from 'node:fs';
const sub=[
['contacto','faq','preguntas-frecuentes','Preguntas frecuentes','Documentos, comisiones y tiempos para vender o comprar en CDMX.'],
['propiedades','zonas','zonas','Colonias de CDMX','Compara ubicaciones por trayectos, servicios y vida cotidiana.'],
['necesitas','diagnostico','diagnostico','Diagnóstico inmobiliario','Ordena tu presupuesto, tus tiempos y los documentos que necesitas.'],
['herramientas','isr','isr','ISR al vender tu vivienda','Revisa qué información llevar a la notaría para evaluar tu caso.'],
['herramientas','escrituracion','escrituracion','Gastos de escrituración','Compara los conceptos de dos cotizaciones de notaría en CDMX.'],
['herramientas','guias','guias','Guías inmobiliarias','Seis lecturas para elegir colonia, financiar una compra y preparar una venta.']
];
const pics=['sale','rental','visit','city'];
export function sections(pages){
for(const [parent,id,slug,title,description] of sub){
 const file=parent+'.html',raw=fs.readFileSync(file,'utf8'),blocks=raw.match(/<section\b.*?<\/section>/gs);
 const i=id==='guias'?blocks.length-1:blocks.findIndex(b=>b.includes('id="'+id+'"'));
 const part=blocks.slice(i,i+(['isr','escrituracion'].includes(id)?2:1)).join('');
 let body=part.replace(/<h2>.*?<\/h2>/,'');
 if(id==='zonas')body=body.replace('<div class="guide-grid">','<div class="feature-list">'+[['Del Valle y Narvarte','Camina desde la entrada hasta el parque o supermercado que usarías. Compara el ruido de una avenida con el de la calle paralela.'],['Roma y Condesa','Vuelve al anochecer. Revisa la actividad de los locales vecinos y cuánto tardas en encontrar estacionamiento.'],['Coyoacán y Tlalpan','Haz el trayecto hasta tu trabajo a la hora habitual. Anota las conexiones de transporte y los minutos a pie.']].map(([a,b])=>'<article class="feature"><h3>'+a+'</h3><p>'+b+'</p></article>').join('')+'</div><div class="guide-grid">');
 const faq=raw.match(/<script type="application\/ld\+json">.*?<\/script>/)?.[0]||'';
 const page=raw.slice(0,raw.indexOf('<main>')).replace(/<title>.*?<\/title>/,'<title>'+title+' | Infinito Inmobiliario</title>').replace(/name="description" content="[^"]+"/,'name="description" content="'+description+'"').replace(' aria-current="page"','')+'<main><section class="page-hero shell"><a class="eyebrow" href="/'+parent+'">← '+({contacto:'Contacto',necesitas:'Servicios',herramientas:'Herramientas',propiedades:'Propiedades'})[parent]+'</a><h1>'+title+'</h1><p>'+description+'</p></section>'+body+'</main>'+raw.split('</main>')[1];
 fs.writeFileSync(slug+'.html',page);
 let updated=raw.replace(blocks[i],'<a class="directory shell" href="/'+slug+'"><strong>'+title+'</strong><span>'+description+'</span><b>↗</b></a>');
 if(['isr','escrituracion'].includes(id))updated=updated.replace(blocks[i+1],'');
 if(id==='faq')updated=updated.replace(faq,'');
 fs.writeFileSync(file,updated);
 pages.push({file:slug+'.html'});
}}
export function polish(html,file){
const slug=file.split('.')[0],idx=['comprar','rentar','vender','locales-comerciales-cdmx'].indexOf(slug);
const pic=pics[idx>=0?idx:slug.length%4];
html=html.replace(/href="([\w-]+)\.html#([\w-]+)"/g,(all,p,id)=>{const row=sub.find(r=>r[0]===p&&r[1]===id);return row? 'href="/'+row[2]+'"':p==='necesitas'&&['comprar','vender','rentar'].includes(id)?'href="/'+id+'"':all})
.replace(/href="#(faq|isr|escrituracion|diagnostico|zonas)"/g,(_,id)=>'href="/'+sub.find(r=>r[1]===id)[2]+'"')
.replace(/href="([\w-]+)\.html/g,(_,p)=>'href="/'+(p==='index'?'':p))
.replace('<div class="links">','<div class="links"><a href="/guias">Guías</a><a href="/zonas">Zonas</a><a href="/diagnostico">Diagnóstico</a>')
.replace('<section class="page-hero shell">','<section class="page-hero shell"><div class="intro">').replace(/(<div class="intro">.*?)<\/section>/s,'$1</div><img class="cover" alt="" src="assets/editorial-'+pic+'.webp"></section>')
.replace('<div class="guide-body">','<img class="wide" alt="" src="assets/editorial-'+pic+'.webp"><div class="guide-body">')
.replace('<section class="advisor-section shell">','<section class="advisor-section shell"><img loading="lazy" alt="" class="portrait" src="assets/editorial-visit.webp">')
.replace('<section class="content shell editorial-strip">','<section class="shell local"><p class="eyebrow">Ciudad de México</p><h2>La vida en cada colonia</h2><p>Del Valle, Narvarte, Roma, Condesa, Coyoacán y Tlalpan. Compara dos calles con la misma ruta al trabajo, de día y de noche.</p><a class="text-link" href="/zonas">Explorar zonas</a></section><section class="content shell editorial-strip">')
.replace('</main>',slug==='index'||slug==='contacto'?'</main>':'<section class="next shell"><h2>¿Lo revisamos juntos?</h2><a class="button-light" href="/contacto'+(idx>=0?'?tema='+slug:'')+'">Consultar con Almendra ↗</a></section></main>');
if(slug==='index'){
  html=html.replace('<head>', '<head><script>if(/^[/]index[.]html$/i.test(location.pathname)&&location.protocol.startsWith("http"))location.replace("/"+location.search+location.hash)</script>');
}
return information(html,slug).replace('src="site.js"', 'src="site.js?v=kw3"');
}
