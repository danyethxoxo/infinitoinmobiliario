// Traducción en compilación. El navegador recibe HTML completo en el idioma elegido.
import fs from 'node:fs';
import {esc,root} from './marca.mjs';
import {pathFor} from './rutas.mjs';
import {operationsEN} from './consultas.mjs';
import {regions} from './municipios.mjs';
import {owner} from './config.mjs';

const catalog = JSON.parse(fs.readFileSync(new URL('./en.json', import.meta.url),'utf8'));
const names = new Set([
  'Infinito','Inmobiliario','Infinito Inmobiliario','KW Premier','Almendra Nuñez',owner,'WhatsApp',
  'CDMX','Edomex','MXN','USD','EUR','Banxico','Blog','Google Analytics','Infonavit',
  ...regions.flat().map(([,name])=>name)
]);
const missing = new Set();
const used = new Set();
export const reportOnly = process.argv.includes('--mensajes');

export function english(s) {
  if (!s || names.has(s) || !/\p{L}/u.test(s) || /^([\w.-]+@|https?:|infinito:|_ga|infinitoinmobiliario\.com)/.test(s)) return s;
  if (/^Guía \d\d$/.test(s)) return s.replace('Guía','Guide');
  if (/^· \d+ min$/.test(s)) return s;
  const result = Object.hasOwn(catalog,s) && catalog[s];
  if (!result) {
    missing.add(s);
    return s;
  }
  used.add(s);
  return result;
}

export function verifyLanguages() {
  if (reportOnly) {
    console.log(JSON.stringify([...missing]));
    return;
  }
  if (missing.size) throw Error('Faltan '+missing.size+' traducciones. Revisa node scripts/build.mjs --mensajes. '+[...missing].slice(0,4).join(' | '));
  const stale = Object.keys(catalog).filter(key=>!used.has(key));
  if (stale.length) throw Error('Textos sin uso en en.json: '+stale.join(', '));
}

const decode = str => str.replaceAll('&amp;','&').replaceAll('&quot;','"').replaceAll('&lt;','<').replaceAll('&gt;','>');
function englishLink(value) {
  if (value.startsWith('https://wa.me/') && value.includes('?text=')) {
    const [chat,body] = value.split('?text=');
    return chat+'?text='+encodeURIComponent(english(decodeURIComponent(body)));
  }
  if (value==='/assets/formulario-qr.png') return '/assets/inquiry-qr.png';
  if (!value.startsWith('/') || value.startsWith('/assets/')) return value;
  const [,id,suffix] = value.match(/^\/([^?#]*)(.*)$/);
  return pathFor(id||'index',true)+suffix.replace(/^\?operacion=([\w-]+)$/,(_,op)=>{
    if (!Object.hasOwn(operationsEN,op)) throw Error('Operación sin traducción '+op);
    return '?operation='+operationsEN[op];
  });
}

// Las plantillas son nuestras. Se traducen nodos y atributos de texto completos,
// sin cambiar identificadores, datos de formulario, SVG ni las tablas de UDI.
export function englishMarkup(markup) {
  return markup.replace(/<script\b[^>]*>[\s\S]*?<\/script>|<[^>]+>|[^<]+/g, token => {
    if (token.startsWith('<script')) return token;
    if (token.startsWith('<')) return token.replace(/ (aria-label|title|placeholder|alt|href|download)="([^"]+)"/g,
      (_,key,value) => {
        if (key==='href') return ' href="'+englishLink(value)+'"';
        if (key==='download') return ' download="Infinito-Inmobiliario-Inquiry.png"';
        return ' '+key+'="'+esc(english(decode(value)))+'"';
      });
    if (!token.trim()) return token;
    return token.replace(/^(\s*)(.*?)(\s*)$/s,(_,start,copy,end)=>start+esc(english(decode(copy)))+end);
  });
}

export function englishSchema(schema) {
  return JSON.parse(JSON.stringify(schema,(key,value)=>{
    if (typeof value!=='string') return value;
    if (['name','headline','text','jobTitle','serviceType','contactType','description'].includes(key)) return english(value);
    if (key==='inLanguage') return 'en';
    if (['item','url','mainEntityOfPage'].includes(key) || (key==='@id' && value.endsWith('#servicio'))) {
      if (value.startsWith(root+'/')) return root+englishLink(value.slice(root.length));
    }
    return value;
  }));
}
