/* Navegación, filtros y formatos compartidos. */
(() => {
  'use strict';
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
    history.replaceState(null, '', '/' + (path === 'index' ? '' : path) + location.search + location.hash);
  }

  const header = one('.top');
  const menu = one('.menu-button');
  const nav = one('#site-nav');
  const mobile = matchMedia('(max-width:960px)');
  function switchMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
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
        one('#filter-status').textContent = visible + (visible === 1 ? ' artículo' : ' artículos');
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
      one('output', panel).textContent = checked + ' de ' + fields.length + ' listos';
    }
    panel.addEventListener('change', count);
    window.addEventListener('pageshow', count);
    count();
  }
  all('[data-print]').forEach(button => button.addEventListener('click', () => window.print()));

  // El importe se guarda solo en el campo visible. Se conserva la posición del cursor.
  const integer = new Intl.NumberFormat('es-MX', {maximumFractionDigits: 0});
  function formatField(input) {
    const before = input.value;
    const raw = before.replace(/[,$\s]/g, '').replace(/MXN$/i, '');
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
    if (e.target.matches('input[data-pesos]') && !e.isComposing) formatField(e.target);
  }, true);

  const finder = one('#finder');
  if (finder) {
    const {zone, low, high, op} = finder.elements;
    const valueOf = field => /^\d[\d,]*(\.\d{0,2})?$/.test(field.value)
      ? Number(field.value.replaceAll(',', '')) : NaN;
    function validate() {
      const a = low.value ? valueOf(low) : 0;
      const b = valueOf(high);
      zone.setCustomValidity(zone.value.trim() ? '' : 'Escribe una alcaldía, municipio o colonia.');
      low.setCustomValidity(a >= 0 ? '' : 'Usa un precio mínimo en pesos.');
      high.setCustomValidity(!(b > 0) ? 'Indica el presupuesto máximo en pesos.' :
        a > b ? 'El máximo debe ser igual o mayor al mínimo.' : '');
    }
    finder.addEventListener('input', validate);
    finder.addEventListener('submit', e => {
      e.preventDefault();
      validate();
      if (!finder.reportValidity()) return;
      const budget = valueOf(low) > 0 ? 'de $' + low.value + ' a $' : 'hasta $';
      const message = 'Hola, Almendra. ¿Puedes enviarme opciones de ' + op.value.toLowerCase() +
        ' en ' + zone.value.trim() + ', ' + budget + high.value + ' MXN' + (op.value === 'Renta' ? ' al mes' : '') + '?';
      const target = new URL(finder.action);
      target.searchParams.set('text', message);
      window.open(target.href, '_blank', 'noopener,noreferrer');
    });
  }
  const brief = one('#brief');
  if (brief) {
    const {tema, zona, mensaje} = brief.elements;
    const topic = new URLSearchParams(location.search).get('tema');
    if ([...tema.options].some(o => o.value === topic)) tema.value = topic;
    mensaje.addEventListener('input', () => mensaje.setCustomValidity(mensaje.value.trim() ? '' : 'Escribe tu consulta.'));
    brief.addEventListener('submit', e => {
      e.preventDefault();
      const label = tema.selectedOptions[0].text;
      const body = ['Hola, Almendra. Mi consulta es sobre ' + label.toLowerCase() + '.',
        zona.value.trim(), mensaje.value.trim()].filter(Boolean).join('\n');
      location.href = one('a[href^="mailto:"]', one('.contact')).href +
        '?subject=' + encodeURIComponent('Consulta inmobiliaria · ' + label) + '&body=' + encodeURIComponent(body);
    });
  }
})();
