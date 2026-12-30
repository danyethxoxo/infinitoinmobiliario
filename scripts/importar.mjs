// Convierte la hoja Propiedades exportada como texto tabulado. No modifica el sitio.
import {readFileSync, writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {regions} from './municipios.mjs';
import {validateCatalog} from './catalogo.mjs';

const headers=['Referencia','Operación','Tipo','Alcaldía o municipio','Colonia','Precio','Moneda',
  'Recámaras','Baños','Vigente hasta','Superficie (m²)','Ficha en KW','Foto'];
const codes=new Map(regions.flat().map(([code,name])=>[name,code]));
const modes=new Map([['Venta','comprar'],['Renta','rentar']]);
const types=new Map([['Casa','HOUSE'],['Departamento','APARTMENT']]);

function number(s) {
  if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(s)) return NaN;
  return Number(s.replaceAll(',',''));
}

export function fromTable(bytes) {
  const encoding=bytes[0]===0xff && bytes[1]===0xfe ? 'utf-16le' : 'utf-8';
  const text=new TextDecoder(encoding,{fatal:true}).decode(bytes).normalize('NFC');
  const [first,...lines]=text.split(/\r\n?|\n/);
  if (first!==headers.join('\t')) throw Error('Usa la hoja Propiedades con sus 13 encabezados y columnas separadas por tabulaciones.');
  const rows=[];
  for (const [index,line] of lines.entries()) {
    if (!line.trim()) continue;
    const cells=line.split('\t').map(cell=>cell.trim());
    if (cells.length<10 || cells.length>headers.length || line.includes('"')) {
      throw Error('Revisa las columnas y quita las comillas en la fila '+(index+2));
    }
    const [id,mode,type,zone,colonia,price,moneda,beds,baths,vigencia,area,url,file]=cells;
    const item={id,operacion:modes.get(mode),tipo:types.get(type),zona:codes.get(zone),colonia,
      precio:number(price),moneda,recamaras:number(beds),banos:number(baths),vigencia};
    if (area) item.metros=number(area);
    if (file) item.imagen='/assets/fichas/'+file;
    if (url) {
      const link=new URL(url);
      item.enlace=link.origin+link.pathname;
    }
    rows.push(item);
  }
  if (!rows.length) throw Error('La hoja está vacía. El catálogo sigue intacto.');
  return validateCatalog(rows);
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url) {
  const [, , input, output]=process.argv;
  if (!input || !output || !output.endsWith('.json')) throw Error('Uso: node scripts/importar.mjs entrada.txt revision.json');
  const rows=fromTable(readFileSync(input));
  writeFileSync(output,JSON.stringify(rows,null,2)+'\n',{flag:'wx'});
  console.log('Fichas para revisión: '+rows.length+'. El catálogo publicado sigue intacto.');
}
