/* Las consultas se preparan en esta pestaña y se entregan al canal elegido. */
(() => {
  'use strict';
  const form = document.querySelector('.inquiry');
  if (!form) return;
  const one = selector => form.querySelector(selector);
  const all = selector => [...form.querySelectorAll(selector)];
  const english = document.documentElement.lang.startsWith('en');
  const say = (es,en) => english ? en : es;
  const operations = {comprar:'buy',rentar:'rent',vender:'sell'};
  const modes = all('[data-mode-key]');
  const places = all('[data-place]:not(#custom-zone)');
  const custom = one('#custom-zone');
  const zone = one('#zone');
  const amount = one('#high');
  const mode = one('[name="op"]');
  const trigger = one('#op-choice');
  const submit = one('.query-submit');
  const approval = one('.consent-check');
  const lead = form.id === 'prospect';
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
  const locations = {button:zone, list:one('#zone-menu')};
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
  // Solo se admite la clave pública del lugar y una cantidad numérica válida.
  const transitionKey = 'infinito:idioma';
  switcher.addEventListener('click', e => {
    if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const place = match()?.id, price = readAmount(amount.value.trim());
    try {
      sessionStorage.removeItem(transitionKey);
      if (!place && !price) return;
      const destination = switcher.pathname + switcher.search;
      sessionStorage.setItem(transitionKey, JSON.stringify({place,price,destination,at:Date.now()}));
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
    } catch { /* La consulta funciona también sin almacenamiento de sesión. */ }
  }
  function chooseCurrency(item) {
    unit.value = item.dataset.currency;
    one('#money-unit').textContent = unit.value;
    one('#currency-sign').textContent = item.dataset.symbol;
    units.forEach(el=>el.setAttribute('aria-selected',String(el===item)));
    syncLanguage();
    clearError();
  }
  function refreshAction() {
    if (!lead) {
      submit.querySelector('span').textContent = mode.value === 'vender' ? say('Pedir asesoría','Get advice') : say('Pedir opciones','Find options');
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
    const sale = next === 'vender', rent = next === 'rentar';
    modes.forEach(item => item.setAttribute('aria-selected', String(item === option)));
    one('#chosen-op').textContent = option.querySelector('strong').textContent;
    one('.op-icon').replaceChildren(option.querySelector('svg').cloneNode(true));
    one('#zone-title').textContent = sale ? say('¿Dónde está tu propiedad?','Where is your property?') :
      say('¿Dónde quieres ' + next + '?','Where would you like to ' + operations[next] + '?');
    one('#price-title').textContent = sale ? say('¿Tienes un precio en mente?','Have a price in mind?') :
      rent ? say('Presupuesto al mes','Monthly budget') : say('Presupuesto máximo','Maximum budget');
    one('#pricing-tip').hidden = !sale;
    amount.required = !sale;
    amount.setAttribute('aria-describedby', sale ? 'money-unit pricing-tip' : 'money-unit');
    refreshAction();
    syncLanguage();
    clearError();
  }
  function filterPlaces(filter) {
    const needle = filter ? normalize(zone.value) : '';
    const selected = match();
    for (const {el,region,term} of search) {
      el.hidden = (scope !== 'all' && scope !== region) || !term.includes(needle);
      el.setAttribute('aria-selected', String(el === selected));
    }
    filters.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.scope===scope)));
    all('#zones [role="group"]').forEach(group => {
      group.hidden = !group.querySelector('[data-place]:not([hidden])');
    });
    custom.hidden = !needle || !!selected;
    one('#no-zone').hidden = !needle || places.some(el=>!el.hidden);
    custom.dataset.place = zone.value.trim();
    custom.querySelector('span').textContent = custom.hidden ? '' : say('Usar «' + custom.dataset.place + '»','Use “' + custom.dataset.place + '”');
  }
  function close() {
    if (!open) return;
    open.list.hidden = true;
    open.button.setAttribute('aria-expanded','false');
    open.button.removeAttribute('aria-activedescendant');
    active?.classList.remove('highlight');
    if (open === locations) scope = 'all';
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
    const up = below < Math.min(open.list.scrollHeight, 305) && above > below;
    open.list.classList.toggle('above', up);
    open.list.style.maxHeight = Math.max(94, Math.min(318, up ? above : below)) + 'px';
  }
  function highlight(item) {
    active?.classList.remove('highlight');
    active = item;
    if (!active) {
      open.button.removeAttribute('aria-activedescendant');
      return;
    }
    active.classList.add('highlight');
    open.button.setAttribute('aria-activedescendant',active.id);
    const rect = active.getBoundingClientRect(), list = open.list.getBoundingClientRect();
    if (rect.bottom > list.bottom - 7) open.list.scrollTop += rect.bottom - list.bottom + 8;
    const top = list.top + (open === locations ? one('.region-select').offsetHeight : 0);
    if (rect.top < top + 7) open.list.scrollTop -= top - rect.top + 8;
  }
  const options = () => [...open.list.querySelectorAll('[role="option"]:not([hidden])')];
  function show(menu, filtering = false) {
    if (open !== menu) close();
    open = menu;
    if (menu === locations) filterPlaces(filtering);
    menu.list.hidden = false;
    menu.list.scrollTop = 0;
    menu.button.setAttribute('aria-expanded','true');
    position();
    highlight(options().find(o => o.getAttribute('aria-selected') === 'true'));
  }
  function choose(item) {
    const {button} = open;
    if (open === picker) chooseMode(item);
    else if (open === currencies) chooseCurrency(item);
    else {
      zone.value = item.dataset.place;
      clearError();
    }
    close();
    button.focus({preventScroll:true});
    if (button === zone) zone.setSelectionRange(0,0);
  }
  for (const menu of [picker,locations,currencies]) {
    const {button,list} = menu;
    button.addEventListener('click', () => {
      if (open === menu && menu !== locations) close();
      else if (open !== menu) show(menu);
    });
    button.addEventListener('keydown', e => {
      if (e.isComposing) return;
      const key = e.key;
      if (key === 'Tab') {
        if (menu !== locations || e.shiftKey) close();
        return;
      }
      if (key === 'Escape' && open) {
        e.preventDefault();
        return close();
      }
      if (menu !== locations && (key === ' ' || key === 'Enter')) {
        e.preventDefault();
        return open === menu && active ? choose(active) : show(menu);
      }
      if (key === 'Enter' && open === menu) {
        e.preventDefault();
        if (active) return choose(active);
        if (!normalize(zone.value)) return close();
        const first = options()[0];
        if (!first) return close();
        return choose(first);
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
    });
    list.addEventListener('mousedown', e => e.preventDefault());
    list.addEventListener('click', e => {
      const item = e.target.closest('[role="option"]');
      if (item && open === menu) choose(item);
    });
  }
  for (const btn of filters) {
    btn.addEventListener('click', () => {
      scope = btn.dataset.scope;
      show(locations,!!zone.value && !match());
      zone.focus({preventScroll:true});
    });
    btn.addEventListener('keydown', e => {
      if (e.key === 'Escape') { close(); zone.focus({preventScroll:true}); }
    });
  }
  one('.zone-part .query-control').addEventListener('click', e => {
    if (e.target.closest('input,button')) return;
    zone.focus({preventScroll:true});
    show(locations);
  });
  one('.amount-part .query-control').addEventListener('click', e => {
    if (!e.target.closest('button')) { close(); amount.focus(); }
  });
  one('.zone-toggle').addEventListener('click', () => {
    if (matchMedia('(pointer:fine)').matches) zone.focus({preventScroll:true});
    if (open === locations) close();
    else show(locations);
  });
  zone.addEventListener('input', () => show(locations,true));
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
    const property = (lead && ({
      Casa:say('una casa','a house'), Departamento:say('un departamento','an apartment'),
      'Local comercial':say('un local comercial','a commercial space'),
      Oficina:say('una oficina','an office'), Terreno:say('un terreno','a plot of land')
    })[form.elements.property.value]) || say('una propiedad','a property');
    const known = match();
    const inCity = known?.parentElement.dataset.region === '0';
    const locationText = known ? known.dataset.place + (inCity ? say(', CDMX',', Mexico City') :
      say(', Estado de México',', State of Mexico')) : zone.value.trim();
    const currency = unit.value;
    const money = (currency === 'EUR' ? '€' : '$') + format.format(price) + ' ' + currency;
    return [
      say('¡Hola, Almendra!' + (name ? ' Soy ' + name + '.' : ''),'Hi, Almendra!' + (name ? ' My name is ' + name + '.' : '')),
      say('Me interesa tu asesoría para ' + operation + ' ' + property + ' en ' + locationText + '.',
          'I’d like your help to ' + operations[operation] + ' ' + property + ' in ' + locationText + '.'),
      operation === 'vender' ?
        (price ? say('Tengo en mente un precio de venta de ' + money + '.','I’m thinking of listing it for ' + money + '.') :
          say('Aún no tengo un precio en mente. ¿Me ayudas a estimarlo?','I don’t have a price in mind yet. Could you help me estimate it?')) :
        say('Mi presupuesto máximo es de ','My maximum budget is ') + money + (operation === 'rentar' ? say(' al mes.',' per month.') : '.'),
      lead && form.elements.details.value.trim(),
      say('¡Gracias!','Thank you!')
    ].filter(Boolean).join('\n\n');
  }
  form.addEventListener('submit', e => {
    e.preventDefault();
    close();
    clearError();
    const name = lead ? form.elements.client.value.trim() : '';
    if (lead && !name) return flag(form.elements.client,say('Escribe tu nombre para iniciar la conversación.','Enter your name to start the conversation.'));
    if (!/\p{L}/u.test(zone.value)) return flag(zone,say('Elige una alcaldía, escribe tu colonia o indica un municipio.','Choose a borough or municipality, or enter your neighborhood.'));
    const entry = amount.value.trim();
    const price = readAmount(entry);
    if ((entry || amount.required) && !price) {
      return flag(amount, amount.required ?
        say('Indica un presupuesto mayor que cero en ','Enter a budget greater than zero in ') + unit.value + '.' :
        say('Escribe un precio mayor que cero en ' + unit.value + ' o déjalo en blanco.',
          'Enter a price greater than zero in ' + unit.value + ' or leave this field blank.'));
    }
    if (!approval.checked) return flag(approval,say('Autoriza el uso de tus datos para preparar el mensaje.','Please consent to the use of your details to prepare the message.'));
    const body = encodeURIComponent(draft(name,price));
    if (byMail()) {
      const subject = encodeURIComponent(say('Asesoría para ' + mode.value + ' una propiedad','Looking to ' + operations[mode.value] + ' a property'));
      location.href = one('#contact-email').href + '?subject=' + subject + '&body=' + body;
    } else {
      window.open(form.dataset.whatsapp + '?text=' + body,'_blank','noopener,noreferrer');
    }
    form.dispatchEvent(new CustomEvent('consulta-lista',{bubbles:true, detail:byMail() ? 'correo' : 'whatsapp'}));
  });
  const params = new URLSearchParams(location.search);
  const requested = params.get('operacion') || Object.keys(operations).find(key=>operations[key]===params.get('operation'));
  chooseCurrency(units.find(option => option.dataset.currency === params.get('currency')) || units[0]);
  chooseMode(modes.find(option => option.dataset.modeKey === requested) || modes[0]);
  restoreInquiry();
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
