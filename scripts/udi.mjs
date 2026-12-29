// Actualización manual de la tabla local de UDIS. No se ejecuta en la web.
import {writeFileSync} from 'node:fs';

const source = 'https://www.banxico.org.mx/tipcamb/llenarInflacionAction.do';
const today = new Intl.DateTimeFormat('sv-SE', {timeZone:'America/Mexico_City'}).format(new Date());
const response = await fetch(source, {signal:AbortSignal.timeout(12000)});
if (!response.ok || new URL(response.url).origin !== new URL(source).origin) throw Error('No se pudo consultar el SIE de Banxico');
const document = await response.text();
const table = document.slice(document.indexOf('UDIS'));
const rates = {};
for (const row of table.matchAll(/<tr class="renglon(?:Non|Par)">(.+?)<\/tr>/gs)) {
  const cells = row[1].replace(/<[^>]*>|&nbsp;/g, ' ').trim().split(/\s+/);
  if (cells.length !== 2 || !/^\d{2}\/\d{2}\/\d{4}$/.test(cells[0]) || !/^\d+\.\d{6}$/.test(cells[1])) continue;
  const iso = cells[0].split('/').reverse().join('-');
  const rate = Number(cells[1]);
  if (new Date(iso).toISOString().slice(0,10) !== iso || !(rate > 0) || (rates[iso] && rates[iso] !== rate)) throw Error('Fila de UDI inconsistente');
  rates[iso] = rate;
}
const dates = Object.keys(rates).sort();
if (!rates[today] || dates.length < 10 || dates.length > 17 ||
    dates.some((d,i) => i && Date.parse(d) - Date.parse(dates[i-1]) !== 86400000)) {
  throw Error('No se reconoce la tabla diaria de Banxico. Se conservan los datos anteriores.');
}
const data = {source, date:today, value:rates[today], rates};
writeFileSync('udi-oficial.json', JSON.stringify(data,null,2) + '\n');
console.log('Valores UDI de Banxico verificados del ' + dates[0] + ' al ' + dates.at(-1));
