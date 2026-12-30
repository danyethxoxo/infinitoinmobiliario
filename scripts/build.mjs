import fs from 'node:fs';
import {english,englishMarkup,englishSchema,verifyLanguages,reportOnly} from './idiomas.mjs';
import {pathFor,routesEN} from './rutas.mjs';
import {leadPage} from './consultas.mjs';
import {google,owner,office} from './config.mjs';
import {legalPages,consentUI} from './legal.mjs';
import {root,mark,header,languageSwitch,footer,email,phone,esc} from './marca.mjs';
import {home,properties,about,locations,questions,services,service,serviceIndex,contact} from './asesoria.mjs';
import {tools,hub,calculator,orientation} from './secciones.mjs';
import {homeFAQ,faq} from './contenido.mjs';
import {stories,readingList,blog,reading,published} from './portal.mjs';

if(google.measurementId&&!/^G-[A-Z0-9]{6,20}$/.test(google.measurementId))throw Error('Usa un ID público de flujo web GA4.');
if(google.siteVerification&&!/^[A-Za-z0-9_-]{10,200}$/.test(google.siteVerification))throw Error('Revisa el token de Search Console.');
const portraitURL=root+'/assets/almendra-nunez-1440.webp';
const advisor={'@type':'Person','@id':root+'/conoceme#almendra',name:'Almendra Nuñez',alternateName:owner,
  jobTitle:'Asesora inmobiliaria',url:root+'/conoceme',image:portraitURL,telephone:'+'+phone,email,
  affiliation:{'@type':'Organization',name:'KW Premier',url:'https://kwpremiermx.kw.com/es-419/'}};
const agent={'@type':'RealEstateAgent','@id':root+'/#infinito',name:'Infinito Inmobiliario',url:root+'/',telephone:'+'+phone,email,
  areaServed:['Ciudad de México','Estado de México'],address:{'@type':'PostalAddress',...office},
  image:root+'/assets/home-infinito.webp',logo:root+'/icon.svg',contactPoint:{'@type':'ContactPoint',name:advisor.name,contactType:'Asesoría inmobiliaria',telephone:'+'+phone,email,availableLanguage:'es'}};
const serviceRoutes=new Set(services.map(([id])=>id));
const pages=new Map();
const relatedGuides=['exencion-isr-venta-casa','escrituracion','hipoteca','guia-casa-heredada-hipoteca','isr','poner-en-renta','guia-renta-segura'];
const guidePaths=JSON.stringify(Object.fromEntries(relatedGuides.map(k=>[k,pathFor(k,true)])));
const version='20261230d';
const site={'@type':'WebSite','@id':root+'/#sitio',url:root+'/',name:agent.name,inLanguage:'es-MX'};
const titles={
 index:'Bienes raíces en CDMX y Edomex',
 conoceme:'Almendra Nuñez, asesora en CDMX',
 propiedades:'Casas, departamentos y locales en CDMX',
 necesitas:'Compra, venta y renta en CDMX',
 formulario:'Solicita asesoría inmobiliaria',
 'preguntas-frecuentes':'Preguntas sobre bienes raíces en CDMX',
 herramientas:'Calculadoras inmobiliarias',
 blog:'Blog inmobiliario de CDMX y Edomex',
 'guia-fraudes-inmobiliarios':'Cómo prevenir fraudes inmobiliarios',
 'guia-credito-hipotecario':'Guía de crédito hipotecario en México',
 'guia-plusvalia-colonias-cdmx':'Plusvalía de las colonias en CDMX',
 'colonias-invertir-cdmx-2026':'5 colonias para invertir en CDMX en 2026',
 'escriturar-casa-cdmx':'Cómo escriturar una casa en CDMX',
 'jornada-notarial-cdmx':'Jornada Notarial en CDMX y requisitos',
 'exencion-isr-venta-casa':'Exención de ISR al vender tu casa',
 'cdmx-o-estado-de-mexico':'Comprar casa en CDMX o Estado de México',
 'checklist-departamento-usado':'Qué revisar en un departamento usado',
 'costo-real-renta-cdmx':'Cuánto cuesta rentar en CDMX',
 'errores-al-vender':'5 errores que frenan la venta de tu casa',
 'credito-bancario-infonavit-cofinavit':'Hipoteca bancaria, Infonavit o Cofinavit',
 'asesor-inmobiliario-certificado':'Qué hace un asesor inmobiliario'
};
const descriptions={
 hipoteca:'Calcula tu mensualidad hipotecaria en pesos, ajusta el enganche, el plazo y la tasa fija y consulta el saldo pendiente al final de cada año.',
 escrituracion:'Estima cuánto reservar para escriturar tu casa o departamento en CDMX y compara los gastos con y sin el beneficio de Jornada Notarial.',
 diagnostico:'Responde tres preguntas para preparar la compra, venta o renta de una propiedad en CDMX o Edomex. Obtén una lista de próximos pasos.',
 isr:'Revisa las condiciones de la exención de ISR al vender tu casa en México y compara el precio con la referencia en UDIS de la fecha elegida.',
 blog:'Lee diez artículos sobre compraventa y renta en CDMX y Estado de México. Explora guías legales, colonias, créditos y consejos para vender.',
 guias:'Seis guías para comparar créditos y colonias, preparar una venta, detectar señales de fraude y rentar vivienda en Ciudad de México.',
 'guia-comprar-rentar-cdmx':'Compara el enganche, los gastos de cierre, la renta mensual y tus planes de mudanza para decidir si comprar o rentar vivienda en CDMX.',
 'guia-fraudes-inmobiliarios':'Revisa identidad, documentos y condiciones de pago antes de dar un apartado o firmar la compra o renta de una propiedad.',
 'guia-credito-hipotecario':'Compara el crédito hipotecario de un banco con Infonavit y Cofinavit. Prepara tu precalificación y estima los gastos de compra.',
 'guia-renta-segura':'Consulta qué revisar al rentar una propiedad en CDMX, desde los requisitos del contrato hasta la entrega de llaves y el inventario.',
 'guia-plusvalia-colonias-cdmx':'Aprende a comparar viviendas similares, revisar los servicios y evaluar la movilidad de una colonia antes de invertir en CDMX.',
 'guia-casa-heredada-hipoteca':'Organiza los documentos y las preguntas para la notaría antes de vender una casa heredada o con hipoteca vigente en México.'
};
const parents={necesitas:'Servicios',propiedades:'Propiedades',herramientas:'Herramientas',blog:'Blog',guias:'Guías'};
function breadcrumb(id,title,section){
 const chain=[['','Inicio']];
 if(section!==id&&parents[section])chain.push([section,parents[section]]);
 if(id.startsWith('guia-'))chain.push(['guias',parents.guias]);
 chain.push([id,title]);
 return {'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:chain.map(([path,name],i)=>({
  '@type':'ListItem',position:i+1,name,item:root+'/'+path
 }))};
}
function page(id,title,description,body,{section=id,image,article=false,questions=[],theme=''}={}){
 const url=root+'/'+(id==='index'?'':id),cover=id==='conoceme'?portraitURL:root+(image?'/assets/editorial-'+image+'.webp':'/assets/home-infinito.webp');
 description=descriptions[id] || description;
 const kind={formulario:'ContactPage',contacto:'ContactPage',conoceme:'AboutPage',blog:'CollectionPage',guias:'CollectionPage'};
 const schema={'@context':'https://schema.org','@type':article?'BlogPosting':kind[id]||'WebPage',isPartOf:site,
  name:title,description,url,inLanguage:'es-MX',image:cover,publisher:agent,
  ...(article?{headline:title,mainEntityOfPage:url,author:{'@type':'Organization',name:agent.name,url:root+'/'},...(article==='post'?{datePublished:published}:{})}:{})};
 if(id==='conoceme')schema.mainEntity=advisor;
 if(id==='blog'||id==='guias')schema.mainEntity={'@type':'ItemList',
   itemListElement:(id==='blog'?stories:readingList).map(({slug,title},i)=>({
     '@type':'ListItem',position:i+1,name:title,url:root+'/'+slug
   }))};
 if(id==='index')schema.about=advisor;
 if(serviceRoutes.has(id))schema.mainEntity={'@type':'Service','@id':url+'#servicio',name:title,description,url,
   provider:{'@id':agent['@id']},areaServed:agent.areaServed,serviceType:title};
 const structured=[schema];
 if(id!=='index')structured.push(breadcrumb(id,title,section));
 if(questions.length)structured.push({'@context':'https://schema.org','@type':'FAQPage',mainEntity:questions.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))});
 const content=`${header(id,section)}
<main id="contenido">${['hipoteca','escrituracion','isr','diagnostico'].includes(id)?'<noscript><p class="shell fallback">Activa JavaScript para usar la herramienta o consulta a Almendra por WhatsApp.</p></noscript>':''}${body}</main>
${footer()}
${consentUI()}
`;
 for(const en of [false,true]){
   const route=pathFor(id,en), other=pathFor(id,!en), current=root+route;
   if(pages.has(route))throw Error('Ruta duplicada '+route);
   const lang=en?'en':'es-MX', locale=en?'en_US':'es_MX';
   const t=en?english:s=>s;
   const markup=en?englishMarkup(content):content;
   const document=`<!doctype html>
<html lang="${lang}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(t(titles[id] || title))} | Infinito Inmobiliario</title>
<meta name="referrer" content="no-referrer">
<meta name="robots" content="max-image-preview:large">
${!en&&id==='index'&&google.siteVerification?`<meta name="google-site-verification" content="${google.siteVerification}">`:''}
<meta name="description" content="${esc(t(description))}">
<link rel="canonical" href="${current}"><link rel="icon" href="/icon.svg">
<link rel="alternate" hreflang="es-MX" href="${url}">
<link rel="alternate" hreflang="en" href="${root+pathFor(id,true)}">
<link rel="alternate" hreflang="x-default" href="${url}">
<meta property="og:locale" content="${locale}"><meta property="og:locale:alternate" content="${en?'es_MX':'en_US'}">
<meta property="og:site_name" content="Infinito Inmobiliario">
<meta property="og:url" content="${current}"><meta property="og:title" content="${esc(t(title))}">
<meta property="og:description" content="${esc(t(description))}"><meta property="og:image" content="${cover}">
<meta property="og:image:alt" content="${esc(t(id==='conoceme'?'Almendra Nuñez, asesora de Infinito Inmobiliario':title))}">
<meta property="og:type" content="${article?'article':'website'}"><meta name="twitter:card" content="summary_large_image">
<link rel="preload" as="font" href="/assets/dm-sans.woff2" type="font/woff2" crossorigin>
${['styles','content','portal','consultas','privacy','motion'].map(f=>`<link rel="stylesheet" href="/${f}.css?v=${version}">`).join('\n')}
${structured.map(s=>`<script type="application/ld+json">${JSON.stringify(en?englishSchema(s):s).replaceAll('<','\\u003c')}</script>`).join('\n')}
${id==='index'?`<script>if(location.pathname==="${route}index.html")location.replace("${route}"+location.search+location.hash)</script>`:''}
${en&&['diagnostico','isr'].includes(id)?`<script type="application/json" id="guide-routes">${guidePaths}</script>`:''}
<noscript><link rel="stylesheet" href="/fallback.css?v=${version}"></noscript>
<script defer src="/site.js?v=${version}"></script>
<script defer src="/privacy.js?v=${version}" data-ga="${google.measurementId}"></script>
${['index','propiedades'].includes(id)?`<script defer src="/busqueda.js?v=${version}"></script>`:''}
${['index','propiedades','formulario'].includes(id)?`<script defer src="/consultas.js?v=${version}"></script>`:''}
${['hipoteca','escrituracion','isr','diagnostico','herramientas'].includes(id)?`<script defer src="/tools.js?v=${version}"></script>`:''}
</head><body class="${theme||'interior'}" data-page="${id}">
${markup.replace('<!--idioma-->',languageSwitch(en,other))}
</body></html>`;
   const file=(route.endsWith('/')?route.slice(1)+'index':route.slice(1))+'.html';
   pages.set(route,{document:document.replace(/[ \t]+$/gm,''),url:current,file});
 }
}
page('index','Bienes raíces en CDMX y Estado de México','Almendra Nuñez te acompaña a comprar, vender o rentar casas, departamentos y locales comerciales en Ciudad de México y Estado de México.',home(),{theme:'home',questions:homeFAQ});
page('conoceme','Almendra Nuñez, asesora inmobiliaria en CDMX','Conoce cómo trabaja Almendra Nuñez con el respaldo de KW Premier en la compra, venta y renta de inmuebles.',about());
page('propiedades','Casas, departamentos y locales en CDMX y Edomex','Explora casas, departamentos y locales en venta o renta en CDMX y Edomex. Filtra el mapa por zona, tipo de inmueble, recámaras y baños con Almendra Nuñez.',properties(),{theme:'home',image:'budget'});
page('necesitas','Asesoría para comprar, vender y rentar en CDMX','Prepara una venta, elige vivienda o encuentra un local con asesoría para cada etapa.',serviceIndex(),{image:'rental'});
services.forEach((row,i)=>page(row[0],row[2],row[3],service(row,i),{image:['visit','rental','agreement','shop','kitchen'][i],section:'necesitas'}));
page('zonas','Colonias de CDMX y municipios del Edomex','Compara tiempos de traslado, servicios y ubicación de colonias y municipios metropolitanos.',locations(),{section:'propiedades',image:'city'});
page('formulario','Solicita asesoría inmobiliaria en CDMX y Edomex','Comparte tu zona, tipo de propiedad y presupuesto con Almendra Nuñez para comprar, vender o rentar por WhatsApp o correo.',leadPage(),{image:'living'});
for(const args of legalPages)page(...args);
page('contacto','Contacto con Almendra Nuñez','Escribe a Almendra Nuñez por WhatsApp o correo para recibir asesoría inmobiliaria en CDMX y Estado de México.',contact());
page('preguntas-frecuentes','Preguntas frecuentes sobre bienes raíces en CDMX','Resuelve dudas sobre comisiones, trámites, ventas con hipoteca y asesoría inmobiliaria.',questions(),{questions:faq.map(row=>row.slice(1))});
page('herramientas','Calculadoras y herramientas inmobiliarias','Simula tu crédito, estima gastos de escrituración en CDMX y consulta guías para comprar o vender.',hub(),{image:'budget'});
tools.slice(0,4).forEach(([id,name,desc],i)=>page(id,[name,'Gastos de escrituración en CDMX','ISR al vender tu vivienda',name][i],desc,i<2?calculator(i===0):orientation(i===2),{section:'herramientas'}));
page('blog','Blog inmobiliario de CDMX y Estado de México','Guías sobre trámites, colonias, hipotecas y venta de vivienda en CDMX y Edomex.',blog());
page('guias','Guías inmobiliarias de CDMX','Seis guías sobre crédito, compraventa, prevención de fraude y renta de vivienda.',blog(true),{section:'herramientas'});
for(const a of [...stories,...readingList])page(a.slug,a.title,a.description,reading(a),{article:a.time?'post':'guide',section:a.time?'blog':'herramientas',image:a.image});
verifyLanguages();
if(reportOnly)process.exit(0);
if(pages.size!==Object.keys(routesEN).length*2)throw Error('Revisa el número de rutas');
fs.mkdirSync('en',{recursive:true});
for(const [route,{document,file}] of pages){
 for(const [,path] of document.matchAll(/href="\/([^"?#]*)/g)){
  if(!pages.has('/'+path)&&!path.includes('.'))throw Error('Enlace sin destino en '+route+': '+path);
 }
 if(document.match(/<h1\b/g)?.length!==1||document.includes('>undefined<'))throw Error('Contenido incompleto en '+route);
 fs.writeFileSync(file,document);
}
fs.writeFileSync('asesora.html','<!doctype html><html lang="es-MX"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=/conoceme"><meta name="robots" content="noindex"><link rel="canonical" href="'+root+'/conoceme"><title>Almendra Nuñez</title></head><body><a href="/conoceme">Conoce a Almendra</a></body></html>');
fs.writeFileSync('icon.svg',mark.replaceAll('currentColor','#b40101'));
fs.writeFileSync('robots.txt','User-agent: *\nAllow: /\nSitemap: '+root+'/sitemap.xml\n');
fs.writeFileSync('sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[...pages.values()].map(({url})=>'<url><loc>'+url+'</loc></url>').join('\n')+'\n</urlset>');
console.log('Generadas '+pages.size+' páginas y mapa del sitio.');
