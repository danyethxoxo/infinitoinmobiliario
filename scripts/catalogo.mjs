// Solo se publica inventario que Almendra puede anunciar en su propio sitio.
import {readFileSync, existsSync} from 'node:fs';
import {bounds} from './encuadres.mjs';

const fields = new Set(['id','operacion','tipo','zona','colonia','precio','moneda','recamaras','banos','metros','imagen','enlace','vigencia']);
const positive = value => Number.isFinite(value) && value>0;

export function validateCatalog(rows) {
  if (!Array.isArray(rows)) throw Error('Se esperaba una lista en propiedades.json');
  const seen = new Set();
  for (const [index,item] of rows.entries()) {
    function check(condition,field) {
      if (!condition) throw Error('propiedades.json · fila '+(index+1)+' · revisa '+field);
    }
    check(item && typeof item==='object' && !Array.isArray(item),'ficha');
    check(Object.keys(item).every(k=>fields.has(k)),'campos no publicables');
    check(typeof item.id==='string' && /^[\w-]{1,64}$/.test(item.id) && !seen.has(item.id),'id único');
    seen.add(item.id);
    check(['comprar','rentar'].includes(item.operacion),'operación');
    check(['HOUSE','APARTMENT'].includes(item.tipo),'tipo');
    check(typeof item.zona==='string' && Object.hasOwn(bounds,item.zona),'clave municipal de INEGI');
    check(typeof item.colonia==='string' && item.colonia.trim() && item.colonia.length<=85 && !/[<>\n\r]/.test(item.colonia),'colonia');
    check(['MXN','EUR','USD'].includes(item.moneda) && positive(item.precio),'precio y moneda');
    check(Number.isInteger(item.recamaras) && item.recamaras>=0,'recámaras');
    check(Number.isFinite(item.banos) && item.banos>=0,'baños');
    if (item.metros!=null) check(positive(item.metros),'superficie');
    if (item.imagen!=null) {
      check(typeof item.imagen==='string' && /^\/assets\/fichas\/[\w-]+\.(?:webp|jpg|avif|png)$/.test(item.imagen)
        && existsSync(new URL('..'+item.imagen,import.meta.url)),'fotografía local');
    }
    if (item.enlace!=null) {
      const url = new URL(item.enlace);
      check(url.protocol==='https:' && !url.username && !url.password && !url.port && !url.search && !url.hash
        && /(^|\.)kw\.com$/.test(url.hostname) && /^\/(?:[\w-]+\/)?property\/.+/.test(url.pathname),'enlace de KW');
    }
    check(typeof item.vigencia==='string' && /^\d{4}-\d{2}-\d{2}$/.test(item.vigencia)
      && Number.isFinite(Date.parse(item.vigencia)) && new Date(item.vigencia).toISOString().startsWith(item.vigencia),'vigencia');
  }
  return rows;
}
const data = JSON.parse(readFileSync(new URL('../propiedades.json',import.meta.url),'utf8'));
const active = validateCatalog(data).filter(item => Date.parse(item.vigencia+'T23:59:59.999-06:00')>=Date.now());
export const catalog = JSON.stringify(active).replaceAll('<','\\u003c');
