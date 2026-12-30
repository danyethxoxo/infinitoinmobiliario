/* Las consultas se preparan en esta pestaña y se entregan al canal elegido. */
(() => {
  'use strict';
  const form = document.querySelector('.inquiry');
  if (!form) return;
  const one = selector => form.querySelector(selector);
  const all = selector => [...form.querySelectorAll(selector)];
  const english = document.documentElement.lang.startsWith('en');
  const say = (es,en) => english ? en : es;
  const modes = all('[data-mode-key]');
  const operations = Object.fromEntries(modes.map(el=>[el.dataset.modeKey,el.dataset.modeEn]));
  const ownerMode = key => key === 'vender' || key === 'poner-en-renta';
  const actionText = key => key === 'poner-en-renta' ? say('poner en renta','rent out') : say(key,operations[key]);
  const pricingTip = one('#pricing-tip');
  const places = all('[data-place]:not(#custom-zone)');
  const custom = one('#custom-zone');
  const zone = one('#zone');
  const zoneSearch = one('#zone-search');
  const clearSearch = one('#clear-zone-search');
  const zoneToggle = one('.zone-toggle');
  const zoneStatus = one('#zone-status');
  const amount = one('#high');
  const mode = one('[name="op"]');
  const trigger = one('#op-choice');
  const submit = one('.query-submit');
  const approval = one('.consent-check');
  const lead = form.id === 'prospect';
  let propertySearch;
  const byMail = () => lead && form.elements.channel.value === 'mail';
  const error = one('.query-error');
  const values = new Map();
  const normalize = s => s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
    .replace(/[.,]/g, '').trim().replace(/\s+/g, ' ');
  const alias = {'gustavo a madero':'gam gustavo madero','nezahualcoyotl':'neza','la paz':'los reyes la paz',
    'la magdalena contreras':'magdalena contreras','valle de chalco solidaridad':'valle de chalco'};
  const areaNames = new Map(places.map(el => [normalize(el.dataset.place), el]));
  const search = places.map(el => {
    const name = normalize(el.dataset.place);
    return {el,region:el.parentElement.dataset.region,term:name + ' ' + (alias[name] || '')};
  });
  const match = () => areaNames.get(normalize(zone.value));
  const switcher = document.querySelector('.language-switch');
  const units = all('[data-currency]');
  const unit = one('[name="currency"]');
  const format = new Intl.NumberFormat(english?'en-US':'es-MX',{maximumFractionDigits:2});
  const filters = all('[data-scope]');
  let scope = 'all';
  const picker = {button:trigger, list:one('#operations')};
  const locations = {button:zone, list:one('#zone-menu'), results:one('.zone-results')};
  // El formulario y los mapas comparten una sola lista con búsqueda.
  const zoneList = one('#zones');
  const zoneNote = one('#zone-note');
  const zoneDefault = one('#zone-default');
  const mapArea = document.querySelector('#kw-area');
  let mapPlace;
  const choosingMap = () => locations.button === mapArea;
  const currencies = {button:one('#currency-choice'), list:one('#currencies')};
  let open, active, invalid;

  function clearError() {
    if (!invalid) return;
    invalid.removeAttribute('aria-invalid');
    invalid.removeAttribute('aria-errormessage');
    invalid = null;
    error.hidden = true;
    error.textContent = '';
  }
  function flag(control, message) {
    invalid = control;
    control.setAttribute('aria-invalid','true');
    control.setAttribute('aria-errormessage', error.id);
    error.hidden = false;
    error.textContent = message;
    control.focus({preventScroll:true});
    control.scrollIntoView({block:'center',behavior:'instant'});
  }
  // El enlace de idioma lleva solo la operación y la moneda.
  // Los importes, datos de contacto y el consentimiento nunca aparecen en la URL.
  function syncLanguage() {
    const url = new URL(switcher.href);
    url.search = '';
    if (mode.value !== 'comprar') url.searchParams.set(english ? 'operacion' : 'operation',english ? mode.value : operations[mode.value]);
    if (unit.value !== 'MXN') url.searchParams.set('currency',unit.value);
    switcher.href = url.pathname + url.search + url.hash;
  }
  function readAmount(entry) {
    const raw = /^\d{1,3}(?:,\d{3})+(\.\d{1,2})?$/.test(entry) ? entry.replaceAll(',','') : entry;
    return /^\d{1,12}(\.\d{1,2})?$/.test(raw) && Number(raw) > 0 ? Number(raw) : null;
  }
  // Traspaso de una sola lectura entre versiones de la misma página.
  // Solo viajan claves de catálogo, filtros cerrados y una cantidad numérica válida.
  let mapPreferences = () => null;
  const transitionKey = 'infinito:idioma';
  switcher.addEventListener('click', e => {
    if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const place = match()?.id, price = readAmount(amount.value.trim());
    try {
      sessionStorage.removeItem(transitionKey);
      const maps = mapPreferences();
      if (!place && !price && !maps) return;
      const destination = switcher.pathname + switcher.search;
      sessionStorage.setItem(transitionKey, JSON.stringify({place,price,maps,destination,at:Date.now()}));
    } catch { /* Sin almacenamiento, se conservan operación y moneda. */ }
  });
  function restoreInquiry() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(transitionKey));
      sessionStorage.removeItem(transitionKey);
      if (!saved || saved.destination !== location.pathname + location.search ||
          !(saved.at <= Date.now() && Date.now() - saved.at < 60000)) return;
      const place = places.find(el => el.id === saved.place);
      if (place) zone.value = place.dataset.place;
      if (typeof saved.price === 'number' && readAmount(String(saved.price))) amount.value = format.format(saved.price);
      return saved.maps;
    } catch { /* La consulta funciona también sin almacenamiento de sesión. */ }
  }
  function chooseCurrency(item) {
    unit.value = item.dataset.currency;
    propertySearch?.hint();
    one('#money-unit').textContent = unit.value;
    one('#currency-sign').textContent = item.dataset.symbol;
    units.forEach(el=>el.setAttribute('aria-selected',String(el===item)));
    syncLanguage();
    clearError();
  }
  function refreshAction() {
    if (!lead) {
      const owner = ownerMode(mode.value);
      submit.querySelector('span').textContent = owner ? say('Pedir asesoría','Get advice') : say('Buscar propiedades','Search properties');
      form.classList.toggle('is-owner',owner);
      const options = one('.finder-options');
      options.hidden = owner;
      submit.setAttribute('aria-describedby',owner ? 'pricing-tip' : 'search-hint');
      if (owner) submit.setAttribute('aria-haspopup','dialog');
      else submit.removeAttribute('aria-haspopup');
      propertySearch?.hint();
      return;
    }
    const mail = byMail();
    one('#contact-email').hidden = !mail;
    submit.querySelector('span').textContent = mail ? say('Preparar correo','Draft email') : say('Continuar a WhatsApp','Continue to WhatsApp');
    submit.querySelector('svg').replaceWith(one('.via input:checked + svg').cloneNode(true));
    one('#delivery').textContent = mail
      ? say('Revisa el borrador y envíalo desde tu aplicación de correo. Te responderé a esa dirección.',"Review and send the draft in your email app. I’ll reply to that address.")
      : say('Revisa el borrador y envíalo desde WhatsApp. Tu número servirá para responderte.',"Review and send the draft in WhatsApp. I’ll reply to that number.");
  }
  function chooseMode(option) {
    const next = option.dataset.modeKey;
    if (mode.value !== next) {
      values.set(mode.value, {amount:amount.value,currency:unit.value});
      const saved = values.get(next);
      amount.value = saved?.amount || '';
      if (saved) chooseCurrency(units.find(u=>u.dataset.currency===saved.currency));
      mode.value = next;
    }
    const owner = ownerMode(next), landlord = next === 'poner-en-renta';
    modes.forEach(item => item.setAttribute('aria-selected', String(item === option)));
    one('#chosen-op').textContent = !lead && owner ?
      (landlord ? say('Poner en renta','Rent out') : say('Vender','Sell')) : option.querySelector('strong').textContent;
    one('.op-icon').replaceChildren(option.querySelector('svg').cloneNode(true));
    one('#zone-title').textContent = owner ? say('Ubicación del inmueble','Property location') :
      say('¿Dónde quieres ' + next + '?','Where do you want to ' + operations[next] + '?');
    one('#price-title').textContent = landlord ? say('Renta mensual deseada','Target monthly rent') :
      owner ? say('Precio deseado','Asking price') : next === 'rentar' ? say('Presupuesto al mes','Monthly budget') : say('Presupuesto máximo','Maximum budget');
    pricingTip.hidden = !lead && !owner;
    pricingTip.textContent = landlord ? say('La renta es opcional. Te ayudo a definirla.','Rent is optional. I can help you set it.') :
      owner ? say('El precio es opcional. Te ayudo a definirlo.','Price is optional. I can help you set it.') :
      next === 'rentar' ? say('¿Cuánto te gustaría pagar al mes?','How much would you like to pay each month?') :
      say('Indica cuánto quieres invertir como máximo.','Enter the most you would like to spend.');
    zone.required = lead || owner;
    amount.required = lead && !owner;
    amount.setAttribute('aria-describedby', pricingTip.hidden ? 'money-unit' : 'money-unit pricing-tip');
    refreshAction();
    syncLanguage();
    clearError();
  }
  // El texto de búsqueda es temporal. Solo una elección cambia la zona del mensaje.
  function filterPlaces() {
    const query = zoneSearch.value.trim();
    const needle = normalize(query);
    const selected = choosingMap() ? mapPlace : match();
    if (zoneDefault) {
      zoneDefault.hidden = !choosingMap() || !!query || scope !== 'all';
      zoneDefault.setAttribute('aria-selected',String(!selected));
    }
    let count = 0;
    for (const {el,region,term} of search) {
      el.hidden = (scope !== 'all' && scope !== region) || !term.includes(needle);
      el.setAttribute('aria-selected', String(el === selected));
      if (!el.hidden) count++;
    }
    filters.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.scope===scope)));
    zoneList.querySelectorAll('[role="group"]').forEach(group => {
      group.hidden = !group.querySelector('[data-place]:not([hidden])');
    });
    clearSearch.hidden = !zoneSearch.value;
    locations.list.querySelector('#no-zone').hidden = count > 0;
    custom.hidden = choosingMap() || !/\p{L}/u.test(query) || areaNames.has(needle);
    custom.dataset.place = query;
    custom.querySelector('span').textContent = custom.hidden ? '' : say('Usar «' + query + '»','Use “' + query + '”');
    zoneStatus.textContent = count === 1 ? say('1 coincidencia','1 match') : count + say(' coincidencias',' matches');
  }
  function close() {
    if (!open) return;
    open.list.hidden = true;
    open.button.setAttribute('aria-expanded','false');
    open.button.removeAttribute('aria-activedescendant');
    active?.classList.remove('highlight');
    if (open === locations) {
      scope = 'all';
      zoneToggle.setAttribute('aria-expanded','false');
      zoneSearch.removeAttribute('aria-activedescendant');
      zoneSearch.value = '';
      zoneStatus.textContent = '';
      if (choosingMap()) {
        zoneDefault.hidden = true;
        zoneNote.before(locations.list);
        zoneList.setAttribute('aria-labelledby','zone-title');
        zoneSearch.setAttribute('aria-describedby','zone-note');
        locations.button = zone;
      }
    }
    open = active = null;
  }
  function position() {
    if (!open) return;
    const vv = window.visualViewport;
    const rect = open.button.closest('.query-part').getBoundingClientRect();
    const bar = document.querySelector('.top').getBoundingClientRect();
    const top = Math.max(bar.bottom, vv?.offsetTop || 0);
    const bottom = vv ? vv.height + vv.offsetTop : innerHeight;
    const above = rect.top - top - 18, below = bottom - rect.bottom - 18;
    const placesOpen = open === locations;
    const up = below < (placesOpen ? 356 : Math.min(open.list.scrollHeight,305)) && above > below;
    open.list.classList.toggle('above', up);
    let space = up ? above : below;
    if (placesOpen) {
      // Con el teclado abierto, usar el área visible si la lista no cabe a un lado.
      const compact = space < 200;
      open.list.style.top = compact ? (top + 8 - rect.top) + 'px' : '';
      open.list.style.bottom = compact ? 'auto' : '';
      if (compact) space = bottom - top - 16;
    }
    open.list.style.maxHeight = Math.max(94, Math.min(placesOpen ? 356 : 318, space)) + 'px';
  }
  function announceActive() {
    if (!open) return;
    open.button.removeAttribute('aria-activedescendant');
    if (open === locations) zoneSearch.removeAttribute('aria-activedescendant');
    const input = open === locations && document.activeElement === zoneSearch ? zoneSearch : open.button;
    if (active) input.setAttribute('aria-activedescendant',active.id);
  }
  function highlight(item) {
    active?.classList.remove('highlight');
    active = item;
    announceActive();
    if (!active) return;
    active.classList.add('highlight');
    const view = open.results || open.list;
    const rect = active.getBoundingClientRect(), list = view.getBoundingClientRect();
    if (rect.bottom > list.bottom) view.scrollTop += rect.bottom - list.bottom;
    else if (rect.top < list.top) view.scrollTop -= list.top - rect.top;
  }
  const options = () => [...open.list.querySelectorAll('[role="option"]:not([hidden])')];
  function show(menu) {
    if (open !== menu) close();
    open = menu;
    if (menu === locations) {
      filterPlaces();
      if (!choosingMap()) zoneToggle.setAttribute('aria-expanded','true');
    }
    menu.list.hidden = false;
    (menu.results || menu.list).scrollTop = 0;
    menu.button.setAttribute('aria-expanded','true');
    position();
    const needle = menu === locations && normalize(zoneSearch.value);
    const selected = needle ? areaNames.get(needle) : options().find(o => o.getAttribute('aria-selected') === 'true');
    highlight(selected?.hidden ? null : selected);
  }
  function choose(item, pointer = false) {
    const {button} = open;
    if (open === picker) chooseMode(item);
    else if (open === currencies) chooseCurrency(item);
    else if (choosingMap()) {
      mapPlace = item === zoneDefault ? undefined : item;
      mapArea.dispatchEvent(new Event('change',{bubbles:true}));
    } else {
      zone.value = item.dataset.place;
      zone.dispatchEvent(new Event('change',{bubbles:true}));
      clearError();
    }
    close();
    if (button === zone && pointer && matchMedia('(pointer:coarse)').matches) {
      zone.blur();
      return;
    }
    button.focus({preventScroll:true});
    if (button === zone) zone.setSelectionRange(0,0);
  }
  for (const menu of [picker,locations,currencies]) {
    const {button,list} = menu;
    button.addEventListener('click', () => {
      if (open === menu && menu !== locations) close();
      else if (open !== menu) show(menu);
    });
    function navigate(e) {
      if (e.isComposing) return;
      const key = e.key;
      if (key === 'Tab') {
        if (menu !== locations || e.shiftKey) close();
        return;
      }
      if (key === 'Escape' && open) {
        e.preventDefault();
        const trigger = menu.button;
        close();
        if (menu === locations) trigger.focus({preventScroll:true});
        return;
      }
      if (menu !== locations && (key === ' ' || key === 'Enter')) {
        e.preventDefault();
        return open === menu && active ? choose(active) : show(menu);
      }
      if (key === 'Enter' && menu === locations) {
        e.preventDefault();
        if (open !== menu) {
          show(menu);
          zoneSearch.focus({preventScroll:true});
          return;
        }
        if (active) return choose(active);
        const first = options()[0];
        if (first && normalize(zoneSearch.value)) choose(first);
        return;
      }
      if (menu !== locations && /^[a-z]$/i.test(key) && !e.metaKey && !e.ctrlKey) {
        const item = (menu === picker ? modes : units).find(el =>
          el.querySelector('strong').textContent.toLowerCase().startsWith(key.toLowerCase()));
        if (item) {
          e.preventDefault();
          if (!open) show(menu);
          highlight(item);
        }
        return;
      }
      if (!['ArrowDown','ArrowUp'].includes(key) &&
          !(menu !== locations && ['Home','End'].includes(key))) return;
      e.preventDefault();
      if (open !== menu) show(menu);
      const items = options();
      const index = items.indexOf(active);
      const next = key === 'Home' ? 0 : key === 'End' ? items.length - 1 :
        key === 'ArrowDown' ? Math.min(index+1, items.length-1) : (index < 0 ? items.length-1 : Math.max(index-1,0));
      highlight(items[next]);
    }
    button.addEventListener('keydown',navigate);
    if (menu === locations) zoneSearch.addEventListener('keydown',navigate);
    list.addEventListener('mousedown', e => {
      if (e.target !== zoneSearch) e.preventDefault();
    });
    list.addEventListener('click', e => {
      const item = e.target.closest('[role="option"]');
      if (item && open === menu) choose(item,e.detail > 0);
    });
  }
  for (const btn of filters) {
    btn.addEventListener('click', () => {
      scope = btn.dataset.scope;
      show(locations);
    });
  }
  locations.list.addEventListener('keydown', e => {
    if (e.key === 'Escape' && open === locations) {
      e.preventDefault();
      const trigger = locations.button;
      close();
      trigger.focus({preventScroll:true});
    }
  });
  zone.addEventListener('focus',announceActive);
  zoneSearch.addEventListener('focus',announceActive);
  zoneSearch.addEventListener('input', () => show(locations));
  clearSearch.addEventListener('click', () => {
    zoneSearch.value = '';
    show(locations);
    zoneSearch.focus({preventScroll:true});
  });
  one('.zone-search').addEventListener('click', e => {
    if (!e.target.closest('button,input')) zoneSearch.focus({preventScroll:true});
  });
  one('.zone-part .query-control').addEventListener('click', e => {
    if (e.target.closest('input,button')) return;
    zone.focus({preventScroll:true});
    show(locations);
  });
  one('.amount-part .query-control').addEventListener('click', e => {
    if (!e.target.closest('button')) { close(); amount.focus(); }
  });
  zoneToggle.addEventListener('click', () => {
    if (open === locations) return close();
    show(locations);
    if (matchMedia('(pointer:fine)').matches) zoneSearch.focus({preventScroll:true});
  });
  zone.addEventListener('input', () => {
    zoneSearch.value = zone.value;
    show(locations);
  });
  function outside(event) {
    if (open && !open.list.parentElement.contains(event.target)) close();
  }
  document.addEventListener('pointerdown',outside);
  document.addEventListener('focusin',outside);
  window.addEventListener('resize',position);
  window.addEventListener('scroll',position,{passive:true});
  window.visualViewport?.addEventListener('resize',position);
  window.visualViewport?.addEventListener('scroll',position,{passive:true});
  form.addEventListener('input',clearError);
  form.addEventListener('change', e => {
    if (e.target.name === 'channel') refreshAction();
  });


  function draft(name, price) {
    const operation = mode.value;
    const owner = ownerMode(operation);
    const property = (lead && ({
      Casa:owner ? say('mi casa','my house') : say('una casa','a house'),
      Departamento:owner ? say('mi departamento','my apartment') : say('un departamento','an apartment'),
      'Local comercial':owner ? say('mi local comercial','my commercial space') : say('un local comercial','a commercial space'),
      Oficina:owner ? say('mi oficina','my office') : say('una oficina','an office'),
      Terreno:owner ? say('mi terreno','my plot of land') : say('un terreno','a plot of land')
    })[form.elements.property.value]) || (owner ? say('mi propiedad','my property') : say('una propiedad','a property'));
    const known = match();
    const inCity = known?.parentElement.dataset.region === '0';
    const locationText = known ? known.dataset.place + (inCity ? say(', CDMX',', Mexico City') :
      say(', Estado de México',', State of Mexico')) : zone.value.trim();
    const currency = unit.value;
    const money = price ? (currency === 'EUR' ? '€' : '$') + format.format(price) + ' ' + currency : '';
    const project = say('Quiero ','I’d like to ') + actionText(operation) + ' ' + property +
      say(' en ',' in ') + locationText + '.';
    let budget, question;
    if (operation === 'poner-en-renta') {
      budget = price ? say('Pensaba pedir ' + money + ' al mes.','I was thinking of charging ' + money + ' per month.') : '';
      question = price ?
        say('¿Me ayudas a revisar la renta y a encontrar un buen inquilino?','Could you help me check the rent and find the right tenant?') :
        say('¿Me ayudas a saber cuánto cobrar al mes y a encontrar un buen inquilino?','Could you help me set the monthly rent and find the right tenant?');
    } else if (operation === 'vender') {
      budget = price ? say('Pensaba pedir ' + money + '.','I was thinking of asking ' + money + '.') : '';
      question = price ?
        say('¿Cómo ves ese precio? Me gustaría que me ayudaras con la venta.','What do you think of that price? I’d love your help with the sale.') :
        say('¿Me ayudas a saber cuánto podría pedir y cómo empezar?','Could you help me set a price and get started?');
    } else {
      budget = say('Tengo un presupuesto de hasta ','My budget is up to ') + money + (operation === 'rentar' ? say(' al mes.',' per month.') : '.');
      question = say('¿Me ayudas a encontrar opciones?','Could you help me find a few options?');
    }
    return [
      say('¡Hola, Almendra!' + (name ? ' Soy ' + name + '.' : ''),'Hi, Almendra!' + (name ? ' I’m ' + name + '.' : '')),
      [project,budget].filter(Boolean).join(' '),
      lead && form.elements.details.value.trim(),
      question + say(' ¡Gracias!',' Thanks!')
    ].filter(Boolean).join('\n\n');
  }
  form.addEventListener('submit', e => {
    e.preventDefault();
    close();
    clearError();
    const name = lead ? form.elements.client.value.trim() : '';
    if (lead && !name) return flag(form.elements.client,say('Escribe tu nombre para iniciar la conversación.','Enter your name to start the conversation.'));
    const seeking = !lead && !ownerMode(mode.value);
    if ((!seeking || zone.value.trim()) && !/\p{L}/u.test(zone.value)) return flag(zone,say('Elige una alcaldía, escribe tu colonia o indica un municipio.','Choose a borough or municipality, or enter your neighborhood.'));
    const entry = amount.value.trim();
    const price = readAmount(entry);
    if ((entry || amount.required) && !price) {
      return flag(amount, amount.required ?
        say('Indica un presupuesto mayor que cero en ','Enter a budget greater than zero in ') + unit.value + '.' :
        say('Escribe un precio mayor que cero en ' + unit.value + ' o déjalo en blanco.',
          'Enter a price greater than zero in ' + unit.value + ' or leave this field blank.'));
    }
    if (seeking) return propertySearch.run(price);
    if (!lead) return propertySearch.message(draft('',price));
    if (!approval.checked) return flag(approval,say('Autoriza el uso de tus datos para preparar el mensaje.','Please consent to the use of your details to prepare the message.'));
    const body = encodeURIComponent(draft(name,price));
    if (byMail()) {
      const subject = encodeURIComponent(say('Asesoría para ','Looking to ') + actionText(mode.value) +
        (ownerMode(mode.value) ? say(' mi propiedad',' my property') : say(' una propiedad',' a property')));
      location.href = one('#contact-email').href + '?subject=' + subject + '&body=' + body;
    } else {
      window.open(form.dataset.whatsapp + '?text=' + body,'_blank','noopener,noreferrer');
    }
    form.dispatchEvent(new CustomEvent('consulta-lista',{bubbles:true, detail:byMail() ? 'correo' : 'whatsapp'}));
  });
  // Los mapas generales conservan los enlaces originales de Almendra.
  // Solo una búsqueda explícita puede añadir el tope de precio en MXN.
  function initMaps(saved) {
    const section = document.querySelector('#listados');
    if (!section) return;
    const toggle = section.querySelector('#kw-toggle');
    const filters = section.querySelector('#kw-filters');
    const type = section.querySelector('#kw-type');
    const beds = section.querySelector('#kw-beds');
    const baths = section.querySelector('#kw-baths');
    const label = mapArea.querySelector('span');
    const defaultLabel = label.textContent;
    const summary = section.querySelector('.kw-summary');
    const description = section.querySelector('#kw-description');
    const cards = [...section.querySelectorAll('[data-map]')].map(link => ({link,base:link.href}));
    const areaNotice = section.querySelector('#kw-notice');
    propertySearch = window.createPropertySearch({
      form,mode,zone,unit,match,normalize,places,filters:[type,beds,baths],
      cards,format,say,close,update,getMapArea:()=>mapPlace,
      editMap(op,area) {
        chooseMode(modes.find(item=>item.dataset.modeKey===op));
        zone.value = area;
        followZone();
      }
    });
    mapPreferences = () => {
      if (!mapPlace && !match() && !type.value && !beds.value && !baths.value && filters.hidden) return null;
      return {area:mapPlace?.id, type:type.value, beds:beds.value, baths:baths.value, expanded:!filters.hidden};
    };

    function update() {
      const {viewport,boundary,place} = mapPlace?.dataset || {};
      propertySearch.hint();
      label.textContent = place || defaultLabel;
      areaNotice.hidden = !!place || !zone.value.trim() || !!match();
      const criteria = [];
      if (place) criteria.push(place);
      if (type.value) criteria.push(type.selectedOptions[0].textContent);
      if (beds.value) criteria.push(beds.value + say('+ recámaras','+ bedrooms'));
      if (baths.value) criteria.push(baths.value + say('+ baños','+ bathrooms'));
      const note = viewport && !boundary ? say('Mapa aproximado. Puede incluir zonas cercanas.','Approximate map. Nearby areas may be included.') : '';
      description.textContent = [...criteria,note].filter(Boolean).join(' · ');
      summary.hidden = !criteria.length;
      for (const {link,base} of cards) {
        link.href = propertySearch.mapURL(base,mapPlace);
      }
    }
    function followZone() {
      mapPlace = match();
      update();
    }
    function expand(open) {
      filters.hidden = !open;
      toggle.setAttribute('aria-expanded',String(open));
    }
    function openArea() {
      if (choosingMap()) return close();
      close();
      locations.button = mapArea;
      mapArea.after(locations.list);
      zoneList.setAttribute('aria-labelledby','kw-label');
      zoneSearch.removeAttribute('aria-describedby');
      show(locations);
      zoneSearch.focus({preventScroll:true});
    }
    mapArea.addEventListener('click',openArea);
    mapArea.addEventListener('keydown',e => {
      if (!['ArrowDown','ArrowUp'].includes(e.key)) return;
      e.preventDefault();
      openArea();
    });
    toggle.hidden = false;
    toggle.addEventListener('click', () => expand(filters.hidden));
    filters.addEventListener('change',update);
    filters.addEventListener('keydown', e => {
      if (e.defaultPrevented || e.key !== 'Escape') return;
      toggle.focus();
      expand(false);
    });
    section.querySelector('#kw-reset').addEventListener('click',() => {
      mapPlace = undefined;
      for (const field of [type,beds,baths]) field.value = '';
      toggle.focus({preventScroll:true});
      update();
    });
    zone.addEventListener('input', followZone);
    zone.addEventListener('change', followZone);
    window.addEventListener('pageshow',update);
    if (saved) {
      mapPlace = places.find(el => el.id === saved.area);
      for (const field of [type,beds,baths]) {
        const value = saved[field.id.slice(3)];
        if ([...field.options].some(option => option.value === value)) field.value = value;
      }
      expand(saved.expanded === true);
      update();
    } else followZone();
  }

  const params = new URLSearchParams(location.search);
  const requested = params.get('operacion') || Object.keys(operations).find(key=>operations[key]===params.get('operation'));
  chooseCurrency(units.find(option => option.dataset.currency === params.get('currency')) || units[0]);
  chooseMode(modes.find(option => option.dataset.modeKey === requested) || modes[0]);
  const savedMaps = restoreInquiry();
  initMaps(savedMaps);
  submit.disabled = false;
  window.addEventListener('pageshow', event => {
    if (event.persisted) close();
    refreshAction();
  });
  const copy = document.querySelector('.copy-form');
  if (copy && navigator.clipboard?.writeText) {
    copy.hidden = false;
    copy.addEventListener('click',async () => {
      const url = document.querySelector('link[rel="canonical"]').href;
      try {
        await navigator.clipboard.writeText(url);
        copy.querySelector('span').textContent = say('Enlace copiado','Link copied');
        document.querySelector('#copy-status').textContent = say('Enlace copiado','Link copied');
        setTimeout(() => { copy.querySelector('span').textContent = say('Copiar enlace','Copy link'); },3000);
      } catch {
        copy.querySelector('span').textContent = url;
        document.querySelector('#copy-status').textContent = say('Selecciona y copia el enlace.','Select and copy the link.');
      }
    });
  }
})();
