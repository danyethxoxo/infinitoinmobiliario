// Auditoría local reproducible, sin dependencias ni peticiones a servicios de terceros.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {root,phone} from './marca.mjs';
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
let articles=0;
for(const path of paths) {
  const html=read((path.slice(1)||'index')+'.html');
  const check=(ok,msg)=>assert(ok,path+' · '+msg);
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
      links.add(url.pathname);
    }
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
  if(path!=='/')check(schema.some(item=>item['@type']==='BreadcrumbList'),'Ruta de navegación');
  if(path==='/conoceme')check(schema[0].mainEntity?.alternateName===owner,'Identidad profesional');
  if(path==='/aviso-de-privacidad')check(html.includes(owner)&&html.includes(office.streetAddress),'Responsable');
  if(path==='/preguntas-frecuentes'||path==='/')check(schema.some(item=>item['@type']==='FAQPage'&&item.mainEntity.length),'Preguntas frecuentes');
  if(schema[0]['@type']==='BlogPosting'&&schema[0].datePublished)articles++;
  check(!/<script[^>]*src="https?:/.test(html),'Scripts externos sin consentimiento');
  check(html.includes('data-ga="'+google.measurementId+'"'),'Configuración de Analytics');
  check(html.includes('google-site-verification')===!!(path==='/'&&google.siteVerification),'Verificación de Google');
  if(['/','/propiedades','/formulario'].includes(path)) {
    check(html.includes('data-whatsapp="https://wa.me/'+phone+'"'),'Destino de la consulta');
    check(html.includes('name="high"')&&!html.includes('name="low"'),'Solo importe máximo');
    check(html.includes('required class="consent-check"'),'Autorización para los datos');
    for(const op of ['comprar','rentar','vender'])check(html.includes('data-mode-key="'+op+'"'),op);
  }
}
assert.equal(articles,10);
for(const asset of assets)assert(existsSync('.'+asset),'No existe '+asset);
for(const path of paths)assert(links.has(path),'Página sin enlaces entrantes '+path);
console.log(`Verificados ${pages.size} destinos, ${articles} artículos y ${assets.size} recursos locales.`);
