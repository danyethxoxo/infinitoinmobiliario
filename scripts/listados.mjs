import {heading,icon,esc} from './marca.mjs';
import {bounds} from './encuadres.mjs';

// Enlaces directos de Almendra. Tlalpan corresponde a la localidad, no a toda la alcaldía.
export const maps = {
  sale: 'https://almendranunez.kw.com/search/sale?viewport=19.430256116803484%2C-99.1255996875%2C19.367189772137923%2C-99.2134903125',
  rent: 'https://almendranunez.kw.com/search/rent?viewport=19.397633444250292%2C-99.1407884430403%2C19.36609700480408%2C-99.1847337555403',
  tlalpan: 'https://almendranunez.kw.com/search/sale/Tlalpan-MEX/1327845346405504?viewport=19.31873670843004%2C-99.085634875%2C19.19249350056324%2C-99.261416125&q=Tlalpan%2C+MEX&price=null%2Cnull'
};

// Identificadores de municipio o alcaldía confirmados en el buscador público de KW.
// Los nombres solos son ambiguos y los identificadores no se derivan de la clave INEGI.
export const boundaries = {
  '15013': 'Atizapn-de-Zaragoza-MEX/1030724580936208',
  '15037': 'Huixquilucan-MEX/1030726011932912',
  '15057': 'Naucalpan-de-Jurez-MEX/1030731762739888',
  '15104': 'Tlalnepantla-de-Baz-MEX/1030724881644256',
  '09002': 'Azcapotzalco-MEX/1030719181839616',
  '09003': 'Coyoacn-MEX/1030734614810512',
  '09004': 'Cuajimalpa-de-Morelos-MEX/1030731956075376',
  '09005': 'Gustavo-A-Madero-MEX/1030723623155312',
  '09006': 'Iztacalco-MEX/1030719427786800',
  '09007': 'Iztapalapa-MEX/1030721172717872',
  '09008': 'La-Magdalena-Contreras-MEX/1030725899033168',
  '09009': 'Milpa-Alta-MEX/1030725012198400',
  '09011': 'Tlhuac-MEX/1030734507276480',
  '09012': 'Tlalpan-MEX/1030731862956128'
};

const labels = {sale:'Propiedades en venta',rent:'Propiedades en renta',tlalpan:'Ver propiedades en venta en Tlalpan'};
const external = 'target="_blank" rel="noopener noreferrer"';
const newTab = '<span class="sr">Se abre en otra pestaña</span>';

export function mapLink(key) {
  return `<a class="text-link kw-link" href="${esc(maps[key])}" ${external}>${icon('map')}${labels[key]}${newTab}</a>`;
}

function mapCard(key,photo) {
  return `<a class="kw-card" aria-describedby="kw-description" data-map="${key}" href="${esc(maps[key])}" ${external}>
  <div class="kw-image"><img src="/assets/thumb-${photo}.webp" alt="" loading="lazy" decoding="async"></div>
  <div><h3>${labels[key]}</h3><span class="kw-action">${icon('map')}Ver en el mapa</span>${newTab}</div></a>`;
}

function filter(id,label,options) {
  return `<label class="kw-field" for="kw-${id}">${label}<span><select id="kw-${id}">${options}</select>${icon('down')}</span></label>`;
}
const rooms = n => '<option value="">Sin mínimo</option>'+Array.from({length:n},(_,i)=>`<option value="${i+1}">${i+1}+</option>`).join('');
export function mapData(code) {
  const area = boundaries[code];
  return ` data-viewport="${bounds[code]}"${area?` data-boundary="${area}"`:''}`;
}

export function listings() {
  const toggle = `<button type="button" class="pill light" id="kw-toggle" aria-expanded="false" aria-controls="kw-filters" hidden>${icon('sliders')}Filtrar propiedades${icon('down')}</button>`;
  return `<section class="tinted kw-listings" id="listados" aria-label="Mapas de propiedades">
  <div class="shell">
  ${heading('Almendra Nuñez · Keller Williams','Explora el mapa.',toggle)}
  <div id="kw-filters" hidden>
    <div class="kw-field kw-area-field"><label id="kw-label" for="kw-area">Alcaldía o municipio</label>
      <div class="query-part"><button id="kw-area" type="button" role="combobox" aria-expanded="false" aria-haspopup="listbox" aria-controls="zones" aria-labelledby="kw-label"><span>Mapa inicial</span>${icon('down')}</button></div>
    </div>
    ${filter('type','Tipo de propiedad','<option value="">Todos los tipos</option><option value="HOUSE">Casas</option><option value="APARTMENT">Departamentos</option>')}
    ${filter('beds','Recámaras',rooms(5))}
    ${filter('baths','Baños',rooms(4))}
  </div>
  <div class="kw-summary" hidden><span id="kw-description" role="status" aria-atomic="true"></span><button id="kw-reset" type="button">${icon('reset')}Limpiar filtros</button></div>
  <p id="kw-notice" hidden>Para buscar una colonia, elige su alcaldía o municipio en los filtros o escribe su nombre al abrir el mapa.</p>
  <div class="kw-cards">${mapCard('sale','living')}${mapCard('rent','apartment')}</div>
  <p class="kw-note">Los mapas se abren en otra pestaña en el sitio de Keller Williams. Ahí puedes ajustar el precio y otros filtros.</p>
  </div></section>`;
}
