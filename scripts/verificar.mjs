// Auditoría local reproducible, sin dependencias ni peticiones a servicios de terceros.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {root,phone} from './marca.mjs';
import {pathFor,routesEN} from './rutas.mjs';
import {regions} from './municipios.mjs';
import {bounds} from './encuadres.mjs';
import {maps,boundaries} from './listados.mjs';
import {catalog,validateCatalog} from './catalogo.mjs';
import {google,owner,office} from './config.mjs';

const read = file => readFileSync(file,'utf8');
const canonical = html => html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
const paths = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(([,url])=>{
  const parsed = new URL(url);
  assert.equal(parsed.origin,root);
  assert.equal(parsed.href,root+parsed.pathname);
  assert(!parsed.pathname.endsWith('.html'));
  return parsed.pathname;
});
const pages = new Set(paths);
const titles = new Set(),descriptions = new Set(),links = new Set(),assets = new Set();
assert.equal(paths.length,pages.size,'Hay rutas repetidas en el sitemap');
assert.equal(read('CNAME').trim(),new URL(root).hostname);
assert(read('robots.txt').includes('Sitemap: '+root+'/sitemap.xml'));
assert.equal(canonical(read('asesora.html')), root+'/conoceme');
for(const path of ['/','/conoceme','/formulario','/aviso-de-privacidad','/terminos','/cookies','/blog','/guias']) assert(pages.has(path),path);
const articles = {'es-MX':0,en:0};
assert.equal(pages.size,Object.keys(routesEN).length*2,'Páginas en ambos idiomas');
assert.deepEqual(regions.map(region=>region.length),[16,125]);
const places=regions.flat();
assert.deepEqual(Object.keys(bounds).sort(),places.map(([code])=>code).sort(),'Cobertura del mapa');
for (const [code,[n,e,s,w]] of Object.entries(bounds)) {
  assert(n>s && e>w && n<21 && s>18 && w>-101 && e< -98, 'Encuadre fuera del área esperada '+code);
}
for (const [code,area] of Object.entries(boundaries)) {
  assert(bounds[code] && /^[a-zA-Z0-9-]+-MEX\/\d+$/.test(area),'Ruta de KW para '+code);
}
assert.equal(new Set(Object.values(boundaries)).size,Object.keys(boundaries).length,'Identificadores de KW únicos');
assert.equal(new Set(places.map(([id])=>id)).size,141,'Claves de INEGI únicas');
assert.equal(new Set(places.map(([,name])=>name)).size,141,'Nombres únicos en el selector');
assert.throws(()=>validateCatalog([null]),/ficha/);
assert.throws(()=>validateCatalog([{contacto:''}]),/campos no publicables/);
const selection = JSON.parse(catalog);
for (const item of selection) {
  assert.throws(()=>validateCatalog([item,item]),/id único/);
  assert.throws(()=>validateCatalog([{...item,precio:0}]),/precio y moneda/);
  assert.throws(()=>validateCatalog([{...item,vigencia:'2026-02-30'}]),/vigencia/);
}
for (const id of Object.keys(routesEN)) {
  assert(pages.has(pathFor(id))&&pages.has(pathFor(id,true)),id+' en ambos idiomas');
}
for(const path of paths) {
  const html=read(path.slice(1)+(path.endsWith('/')?'index':'')+'.html');
  const en=path.startsWith('/en/'), lang=en?'en':'es-MX';
  const id=html.match(/<body [^>]*data-page="([^"]+)"/)?.[1];
  const other=pathFor(id,!en);
  const check=(ok,msg)=>assert(ok,path+' · '+msg);
  check(pathFor(id,en)===path,'Ruta e identificador');
  check(html.includes('<html lang="'+lang+'">'),'Idioma del documento');
  check(html.includes('class="language-switch" href="'+other+'" hreflang="'+(en?'es-MX':'en')+'"'),'Enlace a la otra versión');
  const alternatives=[...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].map(m=>m.slice(1));
  assert.deepEqual(alternatives,[['es-MX',root+pathFor(id)],['en',root+pathFor(id,true)],['x-default',root+pathFor(id)]],path+' · hreflang');
  check(canonical(html)===root+path,'URL canónica');
  check(html.includes('property="og:url" content="'+root+path+'"'),'URL de vista previa');
  check(html.match(/<h1\b/g)?.length===1,'Un solo encabezado principal');
  check(!html.includes('\uFFFD')&&!html.includes('undefined'),'Contenido válido');
  const title=html.match(/<title>(.+)<\/title>/)?.[1];
  const description=html.match(/<meta name="description" content="([^"]+)"/)?.[1];
  check(title&&!titles.has(title),'Título único');
  check(description&&!descriptions.has(description),'Descripción única');
  titles.add(title);
  descriptions.add(description);
  const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
  check(ids.length===new Set(ids).size,'Identificadores únicos');
  for(const [,ref] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    if(ref.startsWith('#'))check(ids.includes(ref.slice(1)),'Ancla '+ref);
    const url=new URL(ref,root+path);
    check(url.protocol!=='http:','Contenido HTTP');
    if(url.hostname==='wa.me') {
      check(url.pathname==='/'+phone,'Número de WhatsApp');
      check(url.searchParams.get('text')?.startsWith(en?'Hi, Almendra! ':'¡Hola, Almendra! '),'Saludo del borrador de WhatsApp');
    }
    if(url.origin!==root) continue;
    if(url.pathname.includes('.')) {
      check(!url.pathname.endsWith('.html'),'URL pública sin extensión');
      assets.add(url.pathname);
    } else {
      check(pages.has(url.pathname),'Enlace a '+ref);
    }
  }
  for(const [,href] of html.matchAll(/<a\b[^>]*\shref="(\/[^"]*)"/g)) {
    const dest=new URL(href,root).pathname;
    if(dest===other || dest.startsWith('/assets/'))continue;
    check(dest.startsWith('/en/')===en,'Idioma del enlace a '+href);
    if(dest!==path)links.add(dest);
  }
  for(const [,srcset] of html.matchAll(/srcset="([^"]+)"/g)) {
    srcset.split(',').forEach(src=>assets.add(src.trim().split(' ')[0]));
  }
  const image=new URL(html.match(/<meta property="og:image" content="([^"]+)"/)[1]);
  check(image.origin===root,'Imagen local');
  assets.add(image.pathname);
  const schema=[...html.matchAll(/<script type="application\/ld\+json">(.+?)<\/script>/g)].map(m=>JSON.parse(m[1]));
  check(schema[0]?.url===root+path,'Datos estructurados de la página');
  check(schema[0].publisher?.address?.postalCode===office.postalCode,'Oficina');
  check(schema[0]?.inLanguage===lang,'Idioma de datos estructurados');
  if(id!=='index')check(schema.some(item=>item['@type']==='BreadcrumbList'),'Ruta de navegación');
  if(id==='conoceme')check(schema[0].mainEntity?.alternateName===owner,'Identidad profesional');
  if(id==='aviso-de-privacidad')check(html.includes(owner)&&html.includes(office.streetAddress),'Responsable');
  if(id==='preguntas-frecuentes'||id==='index')check(schema.some(item=>item['@type']==='FAQPage'&&item.mainEntity.length),'Preguntas frecuentes');
  if(schema[0]['@type']==='BlogPosting'&&schema[0].datePublished)articles[lang]++;
  check(!/<script[^>]*src="https?:/.test(html),'Scripts externos sin consentimiento');
  check(html.includes('data-ga="'+google.measurementId+'"'),'Configuración de Analytics');
  check(html.includes('google-site-verification')===!!(path==='/'&&google.siteVerification),'Verificación de Google');
  const mapLinks=[...html.matchAll(/<a\b[^>]* href="(https:\/\/almendranunez\.kw\.com\/search\/[^"]+)"[^>]*>/g)];
  const expected=['index','propiedades'].includes(id)?[maps.sale,maps.rent]:
    id==='comprar'?[maps.sale]:id==='rentar'?[maps.rent]:id==='zonas'?[maps.tlalpan]:[];
  assert.deepEqual(mapLinks.map(([,url])=>url.replaceAll('&amp;','&')),expected,path+' · mapas de Almendra');
  for (const [tag] of mapLinks) check(tag.includes('target="_blank" rel="noopener noreferrer"'),'Pestaña independiente de KW');
  const searchScript=html.indexOf('<script defer src="/busqueda.js?');
  const hasFinder=['index','propiedades'].includes(id);
  check((searchScript!==-1)===hasFinder && ids.includes('public-listings')===hasFinder,'Buscador solo en Inicio y Propiedades');
  if(hasFinder) {
    check(searchScript<html.indexOf('<script defer src="/consultas.js?'),'Orden de carga del buscador');
    const finder=html.match(/<form id="finder"[^>]*>[\s\S]*?<\/form>/)?.[0];
    check(finder && !finder.includes('consent-check') && finder.includes('ico i-search') &&
      finder.includes('<span>'+(en?'Search properties':'Buscar propiedades')+'</span></button>'),'Buscar sin pedir datos personales');
    check(['extra-filters','filter-dialog','extra-type','extra-beds','extra-baths','search-results','edit-search',
      'kw-results','ask-options','property-list','load-properties','add-property','property-url','inquiry-action',
      'message-dialog','message-draft'].every(k=>ids.includes(k)),'Controles de búsqueda, fichas y consultas');
    const draft=html.match(/<form id="prepare-message"[^>]*>[\s\S]*?<\/form>/)?.[0];
    check(draft?.includes('required class="consent-check"') && draft.includes('<textarea id="message-draft"'),
      'Autorización y revisión al contactar');
    const published=html.match(/<script type="application\/json" id="public-listings">([\s\S]*?)<\/script>/)?.[1];
    assert.deepEqual(JSON.parse(published),selection,path+' · fichas vigentes');
    check(!/<iframe\b/i.test(html),'Mapas externos mediante enlaces');
    check(['listados','kw-area','kw-type','kw-beds','kw-baths','kw-reset'].every(k=>ids.includes(k)),'Filtros del mapa');
    const areas=[...html.matchAll(/id="place-(\d{5})"[^>]* data-viewport="([^"]+)"(?: data-boundary="([^"]+)")?/g)];
    assert.deepEqual(areas.map(m=>m.slice(1)),places.map(([code])=>[code,String(bounds[code]),boundaries[code]]),path+' · filtros por zona');
  }
  if(id==='poner-en-renta')check(html.includes(en?'/en/inquiry?operation=rent-out':'/formulario?operacion=poner-en-renta'),'Formulario para arrendadores');
  if(id==='formulario')check(html.includes('href="/assets/'+(en?'inquiry':'formulario')+'-qr.png"'),'QR del formulario');
  if(['index','propiedades','formulario'].includes(id)) {
    check(html.includes('data-whatsapp="https://wa.me/'+phone+'"'),'Destino de la consulta');
    check(html.includes('name="high"')&&!html.includes('name="low"'),'Solo importe máximo');
    check(html.includes('required class="consent-check"'),'Autorización para los datos');
    const field=html.match(/<input id="high"[^>]*>/)?.[0];
    check(field&&!/placeholder=|value=/.test(field),'Importe vacío, sin precio de ejemplo');
    check(html.includes('id="currency-sign" aria-hidden="true">$</span>'),'Símbolo inicial');
    assert.deepEqual([...html.matchAll(/data-currency="([^"]+)"/g)].map(m=>m[1]),['MXN','USD','EUR'],path+' · monedas');
    assert.deepEqual([...html.matchAll(/id="place-(\d{5})" role="option" data-place="([^"]+)"/g)].map(m=>m.slice(1)),places,path+' · cobertura de zonas');
    const search=html.match(/<input id="zone-search"[^>]*>/)?.[0];
    check(search?.includes('type="search"')&&search.includes('aria-controls="zones"')&&!search.includes('name='),'Búsqueda de zonas independiente');
    check(html.includes('id="clear-zone-search"')&&html.includes('id="zone-status"'),'Borrado y resultados de búsqueda');
    const operations=[...html.matchAll(/data-mode-key="([^"]+)" data-mode-en="([^"]+)"/g)].map(m=>m.slice(1));
    assert.deepEqual(operations,[['comprar','buy'],['rentar','rent'],['vender','sell'],['poner-en-renta','rent-out']],path+' · operaciones');
    const labels=[...html.matchAll(/<div class="mode-choice"[^>]*>.*?<strong>([^<]+)<\/strong><small>([^<]+)<\/small>/g)].map(m=>m.slice(1));
    const home=en?'Find my next home':'Encontrar mi próximo hogar';
    check(labels.length===4&&labels[0][1]===home&&labels[1][1]===home,'Compra y renta de vivienda');
    check(labels[2][0]===(en?'Sell my property':'Vender mi propiedad')&&labels[3][0]===(en?'Rent out my property':'Poner en renta mi propiedad'),'Opciones para propietarios');
  }
}
assert.deepEqual(articles,{'es-MX':10,en:10});
for(const asset of assets)assert(existsSync('.'+asset),'No existe '+asset);
for(const path of paths)assert(links.has(path),'Página sin enlaces entrantes '+path);
console.log(`Verificados ${pages.size} destinos, ${articles.en} artículos por idioma y ${assets.size} recursos locales.`);
