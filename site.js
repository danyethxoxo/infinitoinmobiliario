/* Navegación, filtros y formatos compartidos. */
(() => {
  'use strict';
  const english = document.documentElement.lang.startsWith('en');
  const say = (es,en) => english ? en : es;
  const one = (s, root = document) => root.querySelector(s);
  const all = (s, root = document) => [...root.querySelectorAll(s)];

  // Conserva los enlaces que se compartieron antes de separar las páginas.
  const legacy = {
    contacto: {faq: 'preguntas-frecuentes'},
    propiedades: {zonas: 'zonas'},
    necesitas: {diagnostico: 'diagnostico', comprar: 'comprar', rentar: 'rentar', vender: 'vender'},
    herramientas: {isr: 'isr', jornada: 'escrituracion', escrituracion: 'escrituracion', guias: 'guias', hipoteca: 'hipoteca'}
  };
  const path = location.pathname.slice(1).replace(/\.html$/i, '');
  const target = legacy[path]?.[location.hash.slice(1)];
  if (typeof target === 'string') location.replace('/' + target + location.search);
  else if (/\.html$/i.test(location.pathname) && location.protocol.startsWith('http')) {
    history.replaceState(null, '', '/' + path.replace(/(^|\/)index$/, '$1') + location.search + location.hash);
  }

  const otherLanguage = one('.language-switch');
  function mirrorSection() {
    const id = location.hash.slice(1);
    otherLanguage.hash = id && document.getElementById(id) ? id : '';
  }
  window.addEventListener('hashchange',mirrorSection);
  mirrorSection();

  const header = one('.top');
  const menu = one('.menu-button');
  const nav = one('#site-nav');
  const mobile = matchMedia('(max-width:960px)');
  function switchMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? say('Cerrar menú','Close menu') : say('Abrir menú','Open menu'));
    header.classList.toggle('open', open);
  }
  menu.addEventListener('click', e => {
    const open = !header.classList.contains('open');
    switchMenu(open);
    if (open && e.detail === 0) one('a', nav).focus();
  });
  nav.addEventListener('click', () => switchMenu(false));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && header.classList.contains('open')) {
      switchMenu(false);
      menu.focus();
    }
  });
  function outside(e) {
    if (header.classList.contains('open') && !header.contains(e.target)) switchMenu(false);
  }
  document.addEventListener('click', outside);
  document.addEventListener('focusin', outside);
  mobile.addEventListener('change', () => switchMenu(false));
  window.addEventListener('pageshow', () => switchMenu(false));

  if (document.body.classList.contains('home')) {
    if ('IntersectionObserver' in window) {
      const sentinel = document.createElement('span');
      sentinel.className = 'watch-top';
      sentinel.setAttribute('aria-hidden', 'true');
      one('main').prepend(sentinel);
      new IntersectionObserver(([entry]) => {
        header.classList.toggle('solid', !entry.isIntersecting);
      }).observe(sentinel);
    } else header.classList.add('solid');
  }

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!reduced.matches && 'IntersectionObserver' in window) {
    const reveal = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) {
        if (!isIntersecting) continue;
        reveal.unobserve(target);
        if (target.getBoundingClientRect().top < 32) continue;
        target.classList.add('entering');
        target.addEventListener('animationend', () => target.classList.remove('entering'), {once:true});
      }
    });
    all('.tile,.advisor,.pane,.tool-card,.story,.steps article,.check-box').forEach(el => {
      if (el.getBoundingClientRect().top < innerHeight) return;
      const i = [...el.parentElement.children].indexOf(el);
      el.style.setProperty('--delay', (i % 3) * 55 + 'ms');
      reveal.observe(el);
    });
  }

  function group(key, panelKey) {
    const controls = all('[data-' + key + ']');
    const items = all('[data-' + panelKey + ']');
    controls.forEach(button => button.addEventListener('click', () => {
      const value = button.dataset[key];
      controls.forEach(btn => btn.setAttribute('aria-pressed', String(btn === button)));
      items.forEach(item => {
        item.hidden = value !== '-1' && item.getAttribute('data-' + panelKey) !== value;
      });
      if (key === 'filter') {
        one('.filter-select select').value = value;
        const visible = items.filter(item => !item.hidden).length;
        one('#filter-status').textContent = visible + (visible === 1 ? say(' artículo',' article') : say(' artículos',' articles'));
      }
    }));
  }
  group('mode', 'flow');
  group('faq', 'faq-panel');
  group('filter', 'cat');
  one('.filter-select select')?.addEventListener('change', e => {
    one('[data-filter="' + e.target.value + '"]').click();
  });

  for (const panel of all('.check-box')) {
    const fields = all('input', panel);
    function count() {
      const checked = fields.filter(field => field.checked).length;
      one('output', panel).textContent = checked + say(' de ',' of ') + fields.length + say(' listos',' complete');
    }
    panel.addEventListener('change', count);
    window.addEventListener('pageshow', count);
    count();
  }
  all('[data-print]').forEach(button => button.addEventListener('click', () => window.print()));

  // El importe se guarda solo en el campo visible. Se conserva la posición del cursor.
  const integer = new Intl.NumberFormat('es-MX', {maximumFractionDigits: 0});
  const typedComma = new WeakSet();
  function formatField(input, inserted) {
    const before = input.value;
    const currency = input.form?.elements.currency?.value || 'MXN';
    const marker = currency === 'EUR' ? '€' : '$';
    const compact = before.trim().replace(/\s/g,'').toUpperCase();
    const stripped = compact.startsWith(currency) ? compact.slice(3) : compact.endsWith(currency) ? compact.slice(0,-3) : compact;
    const value = stripped.startsWith(marker) ? stripped.slice(1) : stripped.endsWith(marker) ? stripped.slice(0,-1) : stripped;
    let raw = value.replaceAll(',','');
    // El teclado decimal puede enviar una coma. Si se completa un grupo de
    // tres cifras, la coma escrita a mano se interpreta como separador de miles.
    if (inserted === ',' && value.endsWith(',') && !value.includes('.')) {
      typedComma.add(input);
      raw += '.';
    } else if (typedComma.has(input) && /^\d+\.\d{3}$/.test(raw) && inserted?.length === 1) {
      typedComma.delete(input);
      raw = raw.replace('.','');
    } else if (!value.includes('.') || inserted === '.' || inserted?.length > 1) {
      typedComma.delete(input);
    }
    // Al pegar un importe completo admite tanto 1,234.56 como 1.234,56.
    if (inserted?.length > 1) {
      if (/^(?:\d+|\d{1,3}(?:\.\d{3})+),\d{1,2}$/.test(value)) {
        raw = value.replaceAll('.','').replace(',','.');
      } else if (/^\d{1,3}(?:\.\d{3}){2,}$/.test(value)) {
        raw = value.replaceAll('.','');
      } else if (value.includes(',') && !/^\d{1,3}(?:,\d{3})+(\.\d{0,2})?$/.test(value)) return;
    }
    if (!/^\d*(\.\d{0,2})?$/.test(raw)) return;
    const [whole, fraction] = raw.split('.');
    const after = (whole ? integer.format(Number(whole)) : '') + (fraction === undefined ? '' : '.' + fraction);
    if (after === before) return;
    const caret = input.selectionStart ?? before.length;
    const right = before.slice(caret).replace(/[^\d.]/g, '').length;
    input.value = after;
    let position = after.length;
    for (let n = right; n > 0 && position; ) {
      if (after[--position] !== ',') n--;
    }
    input.setSelectionRange(position, position);
  }
  document.addEventListener('input', e => {
    if (e.target.matches('input[data-pesos]') && !e.isComposing) formatField(e.target,e.data);
  }, true);

  const brief = one('#brief');
  if (brief) {
    const {tema, zona, mensaje} = brief.elements;
    const topic = new URLSearchParams(location.search).get('tema');
    if ([...tema.options].some(o => o.value === topic)) tema.value = topic;
    mensaje.addEventListener('input', () => mensaje.setCustomValidity(mensaje.value.trim() ? '' : say('Escribe tu consulta.','Enter your question.')));
    brief.addEventListener('submit', e => {
      e.preventDefault();
      const label = tema.selectedOptions[0].text;
      const body = [say('Hola, Almendra.','Hi, Almendra!'),
        zona.value.trim() && say('Zona de interés · ','Preferred area · ') + zona.value.trim(),
        mensaje.value.trim()].filter(Boolean).join('\n\n');
      location.href = one('a[href^="mailto:"]', one('.contact')).href +
        '?subject=' + encodeURIComponent(say('Consulta inmobiliaria · ','Real estate inquiry · ') + label) + '&body=' + encodeURIComponent(body);
    });
  }
})();
