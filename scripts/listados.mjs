import {heading,icon,esc} from './marca.mjs';
import {catalog} from './catalogo.mjs';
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

function filter(id,label,options,prefix='kw') {
  return `<label class="kw-field" for="${prefix}-${id}">${label}<span><select id="${prefix}-${id}">${options}</select>${icon('down')}</span></label>`;
}
const rooms = n => '<option value="">Sin mínimo</option>'+Array.from({length:n},(_,i)=>`<option value="${i+1}">${i+1}+</option>`).join('');
export function mapData(code) {
  const area = boundaries[code];
  return ` data-viewport="${bounds[code]}"${area?` data-boundary="${area}"`:''}`;
}

function moreFields(prefix) {
  return `${filter('type','Tipo de propiedad','<option value="">Todos los tipos</option><option value="HOUSE">Casas</option><option value="APARTMENT">Departamentos</option>',prefix)}
    ${filter('beds','Recámaras',rooms(5),prefix)}
    ${filter('baths','Baños',rooms(4),prefix)}`;
}

export function listings() {
  const toggle = `<button type="button" class="pill light" id="kw-toggle" aria-expanded="false" aria-controls="kw-filters" hidden>${icon('sliders')}Filtrar propiedades${icon('down')}</button>`;
  return `<section class="tinted kw-listings" id="listados" aria-label="Mapas de propiedades">
  <div class="shell">
  <div id="kw-browse">
  ${heading('Almendra Nuñez · Keller Williams','Explora el mapa.',toggle)}
  <div id="kw-filters" hidden>
    <div class="kw-field kw-area-field"><label id="kw-label" for="kw-area">Alcaldía o municipio</label>
      <div class="query-part"><button id="kw-area" type="button" role="combobox" aria-expanded="false" aria-haspopup="listbox" aria-controls="zones" aria-labelledby="kw-label"><span>Mapa inicial</span>${icon('down')}</button></div>
    </div>
    ${moreFields('kw')}
  </div>
  <div class="kw-summary" hidden><span id="kw-description" role="status" aria-atomic="true"></span><button id="kw-reset" type="button">${icon('reset')}Limpiar filtros</button></div>
  <p id="kw-notice" hidden>Para buscar una colonia, elige su alcaldía o municipio en los filtros o escribe su nombre al abrir el mapa.</p>
  <div class="kw-cards">${mapCard('sale','living')}${mapCard('rent','apartment')}</div>
  <p class="kw-note">Los mapas se abren en otra pestaña en el sitio de Keller Williams. Ahí puedes ajustar el precio y otros filtros.</p>
  </div>
  <div hidden id="search-results">
    <div class="heading"><div><p class="eyebrow" id="search-context">Tu búsqueda</p>
      <h2 tabindex="-1" id="search-heading"></h2></div>
      <button type="button" class="pill light" id="edit-search">${icon('sliders')}Editar búsqueda</button>
    </div>
    <div class="search-chips" id="criteria"></div>
    <p id="results-notice" role="status" aria-live="polite"></p>
    <div id="property-list" class="property-list"></div>
    <button id="load-properties" class="text-link" type="button" hidden>${icon('more')}Ver más propiedades</button>
    <div class="result-actions">
      <a id="kw-results" class="pill dark" ${external}>${icon('map')}Ver resultados en KW${newTab}</a>
      <button type="button" id="ask-options" class="pill whatsapp">${icon('wa')}Pedir opciones a Almendra</button>
    </div>
    <button type="button" id="back-to-maps" class="text-link">${icon('back')}Ver ambos mapas</button>
  </div>
  <div class="property-links" hidden>
    <div><h3>¿Viste una propiedad que te gustó?</h3>
      <p>Copia el enlace de la ficha de KW y pégalo aquí para preguntarme por ella.</p>
    </div>
    <form id="add-property" method="dialog" novalidate>
      <label for="property-url">Enlace de la propiedad</label>
      <div><input type="url" autocomplete="off" placeholder="https://…" id="property-url" inputmode="url" maxlength="1600" required aria-describedby="link-help"><button class="pill dark" type="submit">${icon('more')}Añadir</button></div>
      <small id="link-help">Tu lista solo dura mientras esta página siga abierta.</small>
      <p id="link-error" role="alert" class="query-error" hidden></p>
    </form>
    <span id="link-status" role="status" class="sr"></span>
    <div id="saved-homes"></div>
  </div>
  </div>
  <template id="inquiry-action"><button type="button" class="pill whatsapp" data-ask>${icon('wa')}Me interesa</button></template>
  <template id="saved-home">
    <div class="saved-home">
      <a ${external}>${icon('home')}<span></span>${newTab}</a>
      <button type="button" data-remove aria-label="Quitar propiedad">${icon('close')}</button>
    </div>
  </template>
  <script type="application/json" id="public-listings">${catalog}</script>
  </section>
  <dialog class="search-dialog" id="filter-dialog" aria-labelledby="filter-title">
    <form id="more-properties" method="dialog">
      <div class="dialog-head"><h2 id="filter-title">Más filtros</h2><button type="button" data-close aria-label="Cerrar">${icon('close')}</button></div>
      <div class="dialog-fields">${moreFields('extra')}</div>
      <div class="dialog-actions"><button type="button" id="reset-extra" class="text-link">Limpiar filtros</button>
      <button class="pill dark" type="submit">Aplicar filtros</button></div>
    </form>
  </dialog>
  <dialog class="search-dialog" id="message-dialog" aria-labelledby="message-title">
    <form id="prepare-message" method="dialog">
      <div class="dialog-head"><h2 id="message-title">Escríbele a Almendra</h2><button type="button" data-close aria-label="Cerrar">${icon('close')}</button></div>
      <label for="message-draft">Revisa tu mensaje</label>
      <textarea id="message-draft" rows="7" required maxlength="2000"></textarea>
      <label class="approval"><input type="checkbox" required class="consent-check"><span>Autorizo a Almendra Nuñez a usar los datos de este mensaje para atender mi consulta. <a href="/aviso-de-privacidad" ${external}>Aviso de privacidad</a></span></label>
      <button type="submit" class="pill whatsapp">${icon('wa')}Continuar a WhatsApp</button>
    </form>
  </dialog>`;
}
