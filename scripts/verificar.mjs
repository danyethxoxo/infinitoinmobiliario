// Auditoría local reproducible, sin dependencias ni peticiones a servicios de terceros.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {root,phone} from './marca.mjs';
import {pathFor,routesEN} from './rutas.mjs';
import {regions} from './municipios.mjs';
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
assert.equal(new Set(places.map(([id])=>id)).size,141,'Claves de INEGI únicas');
assert.equal(new Set(places.map(([,name])=>name)).size,141,'Nombres únicos en el selector');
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
    if(url.hostname==='wa.me')check(url.pathname==='/'+phone,'Número de WhatsApp');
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
    for(const op of ['comprar','rentar','vender'])check(html.includes('data-mode-key="'+op+'"'),op);
  }
}
assert.deepEqual(articles,{'es-MX':10,en:10});
for(const asset of assets)assert(existsSync('.'+asset),'No existe '+asset);
for(const path of paths)assert(links.has(path),'Página sin enlaces entrantes '+path);
console.log(`Verificados ${pages.size} destinos, ${articles.en} artículos por idioma y ${assets.size} recursos locales.`);
