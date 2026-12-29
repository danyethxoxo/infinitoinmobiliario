/* Las consultas se preparan en esta pestaña y se entregan al canal elegido. */
(() => {
  'use strict';
  const form = document.querySelector('.inquiry');
  if (!form) return;
  const one = selector => form.querySelector(selector);
  const all = selector => [...form.querySelectorAll(selector)];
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
  const match = () => places.find(p => normalize(p.dataset.place) === normalize(zone.value));
  const pesos = new Intl.NumberFormat('es-MX', {maximumFractionDigits:2});
  const picker = {button:trigger, list:one('#operations')};
  const locations = {button:zone, list:one('#zones')};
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
  function refreshAction() {
    if (!lead) {
      submit.querySelector('span').textContent = mode.value === 'vender' ? 'Pedir asesoría' : 'Pedir opciones';
      return;
    }
    const mail = byMail();
    one('#contact-email').hidden = !mail;
    submit.querySelector('span').textContent = mail ? 'Preparar correo' : 'Continuar a WhatsApp';
    submit.querySelector('svg').replaceWith(one('.via input:checked + svg').cloneNode(true));
    one('#delivery').textContent = mail
      ? 'Revisa el borrador y envíalo desde tu aplicación de correo. Te responderé a esa dirección.'
      : 'Revisa el borrador y envíalo desde WhatsApp. Tu número servirá para responderte.';
  }
  function chooseMode(option) {
    const next = option.dataset.modeKey;
    if (mode.value !== next) {
      values.set(mode.value, amount.value);
      amount.value = values.get(next) || '';
      mode.value = next;
    }
    const sale = next === 'vender', rent = next === 'rentar';
    modes.forEach(item => item.setAttribute('aria-selected', String(item === option)));
    one('#chosen-op').textContent = option.querySelector('strong').textContent;
    one('.op-icon').replaceChildren(option.querySelector('svg').cloneNode(true));
    one('#zone-title').textContent = sale ? '¿En qué alcaldía está tu propiedad?' : '¿En qué alcaldía quieres ' + next + '?';
    one('#price-title').textContent = sale ? '¿Tienes un precio en mente?' : rent ? 'Presupuesto al mes' : 'Presupuesto máximo';
    one('#pricing-tip').hidden = !sale;
    one('.max-word').hidden = sale;
    amount.placeholder = sale ? 'Opcional' : rent ? '18,000' : '3,000,000';
    amount.required = !sale;
    amount.setAttribute('aria-describedby', sale ? 'money-unit pricing-tip' : 'money-unit');
    refreshAction();
    clearError();
  }
  function filterPlaces(filter) {
    const needle = filter ? normalize(zone.value) : '';
    const selected = match();
    for (const option of places) {
      option.hidden = !normalize(option.dataset.place).includes(needle);
      option.setAttribute('aria-selected', String(option === selected));
    }
    all('#zones [role="group"]').forEach(group => {
      group.hidden = !group.querySelector('[data-place]:not([hidden])');
    });
    custom.hidden = !needle || !!selected;
    custom.dataset.place = zone.value.trim();
    custom.querySelector('span').textContent = custom.hidden ? '' : 'Usar «' + custom.dataset.place + '»';
  }
  function close() {
    if (!open) return;
    open.list.hidden = true;
    open.button.setAttribute('aria-expanded','false');
    open.button.removeAttribute('aria-activedescendant');
    active?.classList.remove('highlight');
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
    if (rect.top < list.top + 7) open.list.scrollTop -= list.top - rect.top + 8;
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
    else {
      zone.value = item.dataset.place;
      clearError();
    }
    close();
    button.focus({preventScroll:true});
    if (button === zone) zone.setSelectionRange(0,0);
  }
  for (const menu of [picker,locations]) {
    const {button,list} = menu;
    button.addEventListener('click', () => {
      if (open === picker && menu === picker) close();
      else if (open !== menu) show(menu);
    });
    button.addEventListener('keydown', e => {
      if (e.isComposing) return;
      const key = e.key;
      if (key === 'Tab') return close();
      if (key === 'Escape' && open) {
        e.preventDefault();
        return close();
      }
      if (menu === picker && (key === ' ' || key === 'Enter')) {
        e.preventDefault();
        return open === menu && active ? choose(active) : show(menu);
      }
      if (key === 'Enter' && open === menu) {
        e.preventDefault();
        if (active) return choose(active);
        if (!normalize(zone.value)) return close();
        const first = options()[0];
        return choose(normalize(first.dataset.place).includes(normalize(zone.value)) ? first : custom);
      }
      if (menu === picker && /^[crv]$/i.test(key) && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        if (!open) show(menu);
        highlight(modes.find(el => el.dataset.modeKey.startsWith(key.toLowerCase())));
        return;
      }
      if (!['ArrowDown','ArrowUp'].includes(key) &&
          !(menu === picker && ['Home','End'].includes(key))) return;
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
  one('.zone-part .query-control').addEventListener('click', e => {
    if (e.target.closest('input,button')) return;
    zone.focus({preventScroll:true});
    show(locations);
  });
  one('.amount-part .query-control').addEventListener('click', () => amount.focus());
  one('.zone-toggle').addEventListener('click', () => {
    zone.focus({preventScroll:true});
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
    const property = lead && ({
      Casa:'una casa', Departamento:'un departamento', 'Local comercial':'un local comercial',
      Oficina:'una oficina', Terreno:'un terreno'
    })[form.elements.property.value] || 'una propiedad';
    const known = match();
    const region = known?.closest('[role="group"]').querySelector('.zone-heading').textContent;
    const locationText = known ? known.dataset.place + (region === 'Ciudad de México' ? ', CDMX' : ', Estado de México') : zone.value.trim();
    const money = '$' + pesos.format(price) + ' MXN';
    return [
      '¡Hola, Almendra!' + (name ? ' Soy ' + name + '.' : ''),
      'Me interesa tu asesoría para ' + operation + ' ' + property + ' en ' + locationText + '.',
      operation === 'vender' ?
        (price ? 'Tengo en mente un precio de venta de ' + money + '.' : 'Aún no tengo un precio en mente. ¿Me ayudas a estimarlo?') :
        'Mi presupuesto máximo es de ' + money + (operation === 'rentar' ? ' al mes.' : '.'),
      lead && form.elements.details.value.trim(),
      '¡Gracias!'
    ].filter(Boolean).join('\n\n');
  }
  form.addEventListener('submit', e => {
    e.preventDefault();
    close();
    clearError();
    const name = lead ? form.elements.client.value.trim() : '';
    if (lead && !name) return flag(form.elements.client,'Escribe tu nombre para iniciar la conversación.');
    if (!/\p{L}/u.test(zone.value)) return flag(zone,'Elige una alcaldía, escribe tu colonia o indica un municipio.');
    const raw = amount.value.replaceAll(',','').trim();
    const price = Number(raw);
    if ((raw || amount.required) && (!/^\d{1,12}(\.\d{1,2})?$/.test(raw) || price <= 0)) {
      return flag(amount, amount.required ? 'Indica tu presupuesto máximo en pesos, mayor que cero.' :
        'Escribe un precio en pesos mayor que cero o deja el campo vacío.');
    }
    if (!approval.checked) return flag(approval,'Autoriza el uso de tus datos para preparar el mensaje.');
    const body = encodeURIComponent(draft(name,price));
    if (byMail()) {
      const subject = encodeURIComponent('Asesoría para ' + mode.value + ' una propiedad');
      location.href = one('#contact-email').href + '?subject=' + subject + '&body=' + body;
    } else {
      window.open(form.dataset.whatsapp + '?text=' + body,'_blank','noopener,noreferrer');
    }
    form.dispatchEvent(new CustomEvent('consulta-lista',{bubbles:true, detail:byMail() ? 'correo' : 'whatsapp'}));
  });
  const requested = new URLSearchParams(location.search).get('operacion');
  chooseMode(modes.find(option => option.dataset.modeKey === requested) || modes[0]);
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
        copy.querySelector('span').textContent = 'Enlace copiado';
        document.querySelector('#copy-status').textContent = 'Enlace copiado';
        setTimeout(() => { copy.querySelector('span').textContent = 'Copiar enlace'; },3000);
      } catch {
        copy.querySelector('span').textContent = url;
        document.querySelector('#copy-status').textContent = 'Selecciona y copia el enlace.';
      }
    });
  }
})();
