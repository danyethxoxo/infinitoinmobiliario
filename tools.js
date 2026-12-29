/* Recursos de Infinito. Los cálculos se ejecutan en el dispositivo. */
(() => {
  'use strict';
  const one = (s, root = document) => root.querySelector(s);
  const all = (s, root = document) => [...root.querySelectorAll(s)];
  const mxn = new Intl.NumberFormat('es-MX', {style:'currency',currency:'MXN'});
  const pesos = new Intl.NumberFormat('es-MX', {style:'currency',currency:'MXN',maximumFractionDigits:0});
  const decimal = new Intl.NumberFormat('es-MX', {maximumFractionDigits:2});
  const money = n => mxn.format(n);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const summary = one('.summary');
  const showSummary = () => {
    summary.focus({preventScroll:true});
    summary.scrollIntoView({behavior:reduced.matches ? 'instant' : 'smooth',block:'start'});
  };
  function numeric(field) {
    const value = field.value.trim();
    if (value === '') return NaN;
    const raw = field.hasAttribute('data-pesos') ? value.replaceAll(',', '') : value.replace(',', '.');
    return /^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(raw) ? Number(raw) : NaN;
  }
  const set = (key,text) => {
    const el = one('[data-val="' + key + '"]');
    if (el && el.textContent !== text) el.textContent = text;
    if (key === 'payment') {
      el.classList.toggle('long', text.length > 12);
      const quote = one('.mobile-result strong');
      if (quote) quote.textContent = text;
    }
  };

  function slider(el, value, label) {
    el.value = value;
    const fraction = (el.valueAsNumber - Number(el.min)) / (Number(el.max) - Number(el.min));
    el.style.setProperty('--position', fraction * 100 + '%');
    el.setAttribute('aria-valuetext', label);
  }

  // Para pagos mensuales se divide la tasa nominal anual entre 12.
  function mortgage(principal, rate, years) {
    const r = rate / 1200;
    const n = years * 12;
    const discount = months => -Math.expm1(-months * Math.log1p(r));
    const denominator = r ? discount(n) : n;
    const payment = principal * (r || 1) / denominator;
    function balance(year) {
      const left = n - year * 12;
      if (left <= 0) return 0;
      return principal * (r ? discount(left) : left) / denominator;
    }
    return {payment, total:r ? payment * n : principal, balance, principal, years};
  }

  // Solo se pasa el precio al seguir el enlace, sin guardarlo en la URL.
  const transfer = 'infinito:precio';
  const readPrice = () => {
    try {
      const data = JSON.parse(sessionStorage.getItem(transfer));
      sessionStorage.removeItem(transfer);
      if (data?.path === location.pathname && Date.now() - data.at < 120000 &&
          Number.isFinite(data.price) && data.price >= 1 && data.price <= 1e9) return data.price;
    } catch { /* La simulación funciona también con almacenamiento desactivado. */ }
  };
  const carry = one('[data-carry]');
  carry?.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return;
    const priceField = one('#quick') || one('input[name="price"]');
    const price = numeric(priceField);
    if (!(price >= 1 && price <= 1e9)) {
      event.preventDefault();
      priceField.focus();
      return;
    }
    try {
      sessionStorage.setItem(transfer, JSON.stringify({price, path:carry.pathname, at:Date.now()}));
    } catch { /* El enlace conserva su destino original. */ }
  });

  const quick = one('#quick');
  if (quick) {
    function preview() {
      const price = quick.valueAsNumber;
      const amount = pesos.format(price);
      slider(quick, price, amount + ' pesos');
      one('#quick-value').textContent = amount;
      one('#quick-result').textContent = money(mortgage(price * .8, 10, 20).payment);
    }
    quick.addEventListener('input', preview);
    window.addEventListener('pageshow', preview);
    preview();
  }

  function graph() {
    const year = one('#year');
    let loan;
    function point(t) {
      return [6 + 348 * (t / loan.years), 7 + 80 * (1 - loan.balance(t) / loan.principal)];
    }
    function inspect() {
      const t = year.valueAsNumber;
      const [x,y] = point(t);
      const balance = money(loan.balance(t));
      const yearText = t ? 'Año ' + t : 'Al contratar';
      slider(year, t, yearText + ', saldo de ' + balance + ' pesos');
      set('balance', balance);
      set('year', yearText);
      set('term', loan.years + (loan.years === 1 ? ' año' : ' años'));
      one('#marker').setAttribute('d', 'M' + x + ' 7V87');
      one('#point').setAttribute('cx', x);
      one('#point').setAttribute('cy', y);
    }
    year.addEventListener('input', () => { if (loan) inspect(); });
    return next => {
      loan = next;
      year.max = loan.years;
      const points = Array.from({length:101}, (_,i) => point(i * loan.years / 100).map(x => x.toFixed(2)).join(' '));
      const curve = 'M' + points.join('L');
      one('#curve').setAttribute('d',curve);
      one('#area').setAttribute('d',curve + 'V87H6Z');
      inspect();
    };
  }

  const form = one('.calculation');
  if (form) {
    const loan = form.id === 'loan';
    const f = form.elements;
    const feedback = one('.feedback');
    const fields = all('[data-max]', form);
    const discount = one('#discount');
    const amountSlider = one('[data-slide="price"]');
    const downSlider = one('[data-slide="initial"]');
    const terms = all('[data-term]');
    const draw = loan && graph();
    let ratio = .2;

    function validate(data) {
      const errors = [];
      for (const field of fields) {
        const key = field.name;
        if (field.matches(':disabled')) continue;
        const v = data[key];
        const fail = msg => errors.push([field,msg]);
        if (!Number.isFinite(v) || v < 0) fail('Revisa «' + field.closest('label').firstElementChild.textContent + '». Usa un número positivo con hasta dos decimales.');
        else if (v > Number(field.dataset.max)) fail('El máximo para «' + field.closest('label').firstElementChild.textContent + '» es ' + decimal.format(field.dataset.max) + '.');
        else if (key === 'price' && v < 1) fail('Indica un precio de al menos un peso.');
        else if (key === 'initial' && v >= data.price) fail('El enganche debe ser menor que el precio del inmueble.');
        else if (key === 'years' && (v < 1 || !Number.isInteger(v))) fail('Elige un plazo de 1 a 40 años completos.');
        else if (key === 'percent' && v === 0) fail('Indica qué porcentaje del precio representan los gastos.');
        else if (key === 'base' && (!v || v > data.price * data.percent / 100 + 1e-7)) fail('Los gastos con descuento deben ser positivos y no pueden superar los gastos antes de la reducción.');
        else if (key === 'cut' && !v) fail('Indica el porcentaje de reducción confirmado por la notaría.');
      }
      for (const field of fields) {
        const error = errors.find(([input]) => input === field);
        field.setAttribute('aria-invalid', String(!!error));
        if (error) field.setAttribute('aria-describedby','error');
        else field.removeAttribute('aria-describedby');
      }
      feedback.id = 'error';
      feedback.textContent = errors[0]?.[1] || '';
      const valid = !errors.length;
      feedback.hidden = valid;
      one('.invalid-result').hidden = valid;
      one('.detail-result').hidden = !valid;
      one('[data-print]').disabled = !valid;
      one('[data-share]').disabled = !valid;
      if (!valid) set('payment', 'Sin estimación');
      return valid;
    }

    function update() {
      if (discount) {
        discount.hidden = !f.benefit.checked;
        discount.disabled = discount.hidden;
      }
      const values = Object.fromEntries(fields.map(input => [input.name,numeric(input)]));
      const {price,initial,rate,years,percent,base,cut} = values;
      if (price >= 1 && price <= 1e9) {
        amountSlider.max = Math.max(15000000, Math.ceil(price / 50000) * 50000);
        slider(amountSlider, price, pesos.format(price) + ' pesos');
      }
      if (loan) {
        const p = initial / price;
        const usable = price >= 1 && p >= 0 && p < 1;
        if (usable) {
          ratio = p;
          slider(downSlider, p*100, decimal.format(p*100) + '% del precio');
        }
        one('#pct').textContent = usable ? decimal.format(p * 100) + '% del precio' : '';
        terms.forEach(b => {
          b.setAttribute('aria-pressed', String(+b.dataset.term === years));
          b.setAttribute('aria-label', b.dataset.term + ' años');
        });
      }
      if (!validate(values)) return false;
      if (loan) {
        const credit = mortgage(price - initial, rate, years);
        set('payment', money(credit.payment));
        set('principal', money(credit.principal));
        set('interest', money(Math.max(0,credit.total-credit.principal)));
        set('total', money(credit.total));
        draw(credit);
      } else {
        const cost = price * percent / 100;
        const saving = f.benefit.checked ? Math.min(cost,base * cut / 100) : 0;
        const net = cost - saving;
        set('payment', money(net));
        set('cost', money(cost));
        set('saving', money(saving));
        set('total', money(price + net));
        const fraction = saving ? saving * 100 / cost : percent;
        one('#before').style.width = (100 - fraction) + '%';
        one('#saved').style.width = fraction + '%';
        one('.saving-bar').classList.toggle('reduced', saving > 0);
        set('benefit', saving ? 'Ahorras ' + decimal.format(fraction) + '% de los gastos estimados.' :
          'Los gastos equivalen al ' + decimal.format(percent) + '% del precio del inmueble.');
      }
      return true;
    }

    form.addEventListener('input', e => {
      if (e.target === amountSlider) {
        const price = amountSlider.valueAsNumber;
        f.price.value = decimal.format(price);
        if (loan) f.initial.value = decimal.format(price * ratio);
      } else if (e.target === downSlider) {
        const price = numeric(f.price);
        if (price >= 1) f.initial.value = decimal.format(price * downSlider.valueAsNumber / 100);
      }
      update();
    });
    terms.forEach(b => b.addEventListener('click', () => {
      f.years.value = b.dataset.term;
      update();
    }));
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (update()) showSummary();
      else one('[aria-invalid=true]',form)?.focus();
    });
    form.addEventListener('reset', () => requestAnimationFrame(() => {
      if (loan) {
        one('#year').max = 20;
        one('#year').value = 5;
      }
      update();
    }));
    const dialog = one('#share');
    const draft = one('textarea',dialog);
    one('[data-share]').addEventListener('click', () => {
      if (!update()) return;
      const intro = loan ? 'mi crédito hipotecario' : 'los gastos de escrituración en CDMX';
      const parts = ['Hola, Almendra. Me gustaría revisar ' + intro + '.', '',
        'Precio del inmueble de ' + money(numeric(f.price)) + ' MXN.'];
      if (loan) {
        const years = numeric(f.years);
        parts.push('Enganche de ' + money(numeric(f.initial)) + ', tasa anual del ' + decimal.format(numeric(f.rate)) +
          '% y plazo de ' + years + (years === 1 ? ' año.' : ' años.'));
      } else {
        parts.push('Gastos del ' + decimal.format(numeric(f.percent)) + '% sobre el precio.');
        if (f.benefit.checked) parts.push('Reducción del ' + decimal.format(numeric(f.cut)) + '% sobre ' + money(numeric(f.base)) + '.');
      }
      parts.push((loan ? 'Mensualidad estimada de ' : 'Gastos estimados de ') + one('[data-val=payment]').textContent + ' MXN.');
      draft.value = parts.join('\n');
      draft.setCustomValidity('');
      dialog.showModal();
      draft.setSelectionRange(0,0);
      draft.scrollTop = 0;
    });
    draft.addEventListener('input', () => draft.setCustomValidity(draft.value.trim() ? '' : 'Escribe tu mensaje.'));
    all('[data-close]', dialog).forEach(button => button.addEventListener('click', () => dialog.close()));
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener('close', () => { draft.value = ''; one('.consent-check',dialog).checked = false; });
    one('form', dialog).addEventListener('submit', () => requestAnimationFrame(() => dialog.close()));

    function paperValues() {
      for (const input of fields) {
        const n = numeric(input);
        const label = input.closest('.field');
        let value = 'Por confirmar';
        if (input.getAttribute('aria-invalid') !== 'true' && Number.isFinite(n)) {
          value = input.hasAttribute('data-pesos') ? money(n) + ' MXN'
            : input.name === 'years' ? n + (n === 1 ? ' año' : ' años') : decimal.format(n) + '%';
          if (input.name === 'initial' && one('#pct').textContent) value += ' (' + one('#pct').textContent + ')';
        }
        label.dataset.paper = value;
      }
      one('.tool-head').dataset.date = new Intl.DateTimeFormat('es-MX',{dateStyle:'long'}).format(new Date());
    }
    window.addEventListener('beforeprint', paperValues);
    const printMode = matchMedia('print');
    printMode.addEventListener('change', e => { if (e.matches) paperValues(); });
    const price = readPrice();
    if (price) {
      f.price.value = decimal.format(price);
      if (loan) f.initial.value = decimal.format(price * ratio);
    }
    window.addEventListener('pageshow',update);
    update();
  }


  // Las respuestas personales se insertan como texto, nunca como HTML.
  const initialInfo = one('#initial-info');
  const result = one('.response');
  function clearResult() {
    initialInfo.hidden = false;
    result.hidden = true;
    result.replaceChildren();
  }
  function report(title, context, steps, link, label) {
    const h = document.createElement('h2');
    const p = document.createElement('p');
    const list = document.createElement('ol');
    const a = document.createElement('a');
    h.textContent = title;
    p.textContent = context;
    steps.forEach(step => {
      const li = document.createElement('li');
      li.textContent = step;
      list.append(li);
    });
    a.href = '/' + link;
    a.textContent = label;
    a.className = 'pill light';
    result.replaceChildren(h,p,list,a);
    initialInfo.hidden = true;
    result.hidden = false;
    showSummary();
  }
  const isr = one('#isr-form');
  if (isr) {
    const f = isr.elements;
    const rates = JSON.parse(one('#udi-dates').textContent);
    const reference = one('#tax-reference');
    const day = new Intl.DateTimeFormat('es-MX',{dateStyle:'long', timeZone:'UTC'});
    const localDay = new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Mexico_City'});
    const rateOfDay = () => rates[f.signed.value] ?? f.udi.valueAsNumber;
    f.signed.value = localDay.format(new Date());
    function updateLimit() {
      const date = f.signed.value;
      const official = rates[date];
      one('#manual-rate').hidden = !!official;
      f.udi.disabled = !!official;
      const unit = rateOfDay();
      const valid = date && f.signed.validity.valid && unit > 0 && (official || f.udi.validity.valid);
      one('#udi-caption').textContent = official ? 'Una UDI equivale a $' + official.toFixed(6) + ' MXN.' :
        'No hay una cifra guardada para esa fecha. Puedes consultar el valor en';
      reference.hidden = !valid;
      if (valid) {
        one('strong',reference).textContent = money(700000 * unit) + ' MXN';
        one('small',reference).textContent = (official ? 'Banxico' : 'Valor capturado') + ' · ' + day.format(new Date(date+'T00:00:00Z'));
      }
    }
    isr.addEventListener('input', e => {
      clearResult();
      f.price.setCustomValidity('');
      if (e.target === f.signed) f.udi.value = '';
      updateLimit();
    });
    window.addEventListener('pageshow',updateLimit);
    updateLimit();
    isr.addEventListener('submit', e => {
      e.preventDefault();
      const price = numeric(f.price);
      if (!(price >= 1 && price <= 1e9)) {
        f.price.setCustomValidity('Indica un precio en pesos de 1 a 1,000,000,000.');
        f.price.reportValidity();
        return;
      }
      const home = f.home.value === 'yes';
      const prior = f.prior.value === 'yes';
      const title = home && !prior ? 'Consulta la posible exención' : 'Prepara una revisión individual';
      const context = 'Precio de venta que indicaste, ' + money(price) + ' MXN.';
      const steps = [];
      if (!home) steps.push('Pregunta cómo acreditar el uso como casa habitación antes de contar con una exención.');
      if (prior) steps.push('Confirma la fecha de la última exención. Haberla usado en los tres años anteriores impide aplicar este beneficio de nuevo en ese periodo.');
      if (home && !prior) steps.push('Lleva comprobantes de domicilio y confirma ante el fedatario que cumples el requisito de los tres años.');
      if (rateOfDay() > 0) {
        const limit = 700000 * rateOfDay();
        steps.push('Tu precio ' + (price <= limit ? 'no supera esa referencia.' : 'supera esa referencia por ' + money(price-limit) + '. El excedente no es el impuesto.'));
      } else {
        steps.push('Verifica la equivalencia de 700,000 UDIS en la fecha de firma. Puedes ingresar el valor de Banxico para comparar el monto en pesos.');
      }
      steps.push('Reúne la escritura de compra y las facturas de mejoras, gastos notariales y comisiones para que la notaría evalúe las deducciones.');
      report(title,context,steps,'exencion-isr-venta-casa','Leer la guía de ISR');
    });
  }

  const pathForm = one('#path-form');
  if (pathForm) {
    const tabs = all('[data-path]');
    const box = one('#question');
    const back = one('[data-back]');
    const next = one('[data-next]');
    const options = (key,values) => values.map(([value,label]) =>
      '<label><input required type="radio" name="' + key + '" value="' + value + '"><span>' + label + '</span></label>').join('');
    const text = (key,hint) => '<label><input name="' + key + '" maxlength="80" required autocomplete="off" placeholder="' + hint + '"></label>';
    const paths = {
      comprar: [
        ['¿Cuál es tu presupuesto máximo?', '<label>Importe en pesos<input name="budget" inputmode="numeric" data-pesos required maxlength="16" placeholder="Ej. 3,000,000"></label>'],
        ['¿Cómo planeas pagar?',options('credit',[['bancario','Crédito bancario'],['infonavit','Infonavit o Cofinavit'],['contado','Recursos propios']])],
        ['¿En qué zona te gustaría vivir?',text('zone','Colonia, alcaldía o municipio')]
      ],
      vender: [
        ['¿Dónde está tu propiedad?',text('colony','Ej. Del Valle, Benito Juárez')],
        ['¿Cómo es tu inmueble?','<label>Superficie construida (m²)<input name="area" type="number" min="1" max="10000000" step="any" inputmode="decimal" required placeholder="Ej. 95"></label><label>Recámaras<select name="rooms" required><option value="">Selecciona</option><option>0</option><option>1</option><option>2</option><option>3</option><option>4 o más</option></select></label>'],
        ['¿En qué situación está la escritura?',options('deed',[['inscrita','Escritura inscrita'],['hipoteca','Hipoteca vigente'],['sucesion','Sucesión o herencia en trámite'],['revisar','Necesito revisarlo']])]
      ],
      rentar: [
        ['¿Qué necesitas hacer?',options('role',[['inquilino','Busco un inmueble para rentar'],['propietario','Quiero poner mi propiedad en renta']])],
        ['¿En qué zona?',text('rentzone','Colonia, alcaldía o municipio')],
        ['¿Qué te preocupa más?',options('concern',[['documentos','Documentos y requisitos'],['tiempo','Tiempo para concretar'],['seguridad','Seguridad de la operación']])]
      ]
    };
    const drafts = {comprar:{}, vender:{}, rentar:{}};
    let mode = 'comprar';
    let step = 0;
    function render(focus) {
      const [label, controls] = paths[mode][step];
      box.innerHTML = '<fieldset><legend tabindex="-1">' + label + '</legend>' + controls + '</fieldset>';
      const saved = drafts[mode];
      all('input,select', box).forEach(el => {
        if (!el.labels[0].textContent.trim()) el.setAttribute('aria-label',label);
        if (el.type === 'radio') el.checked = saved[el.name] === el.value;
        else if (saved[el.name]) el.value = saved[el.name];
      });
      one('#step-label').textContent = 'Pregunta ' + (step + 1) + ' de 3';
      one('.step-line>div').style.width = (step + 1) * 100 / 3 + '%';
      back.disabled = step === 0;
      next.firstChild.textContent = step === 2 ? 'Ver mi plan ' : 'Continuar ';
      if (focus) one('legend',box).focus({preventScroll:true});
    }
    pathForm.addEventListener('input', e => {
      const el = e.target;
      el.setCustomValidity('');
      drafts[mode][el.name] = el.value.trim();
      clearResult();
    });
    tabs.forEach(tab => tab.addEventListener('click', () => {
      if (mode === tab.dataset.path) return;
      mode = tab.dataset.path;
      tabs.forEach(t => t.setAttribute('aria-pressed', String(t === tab)));
      clearResult();
      step = 0;
      render(false);
    }));
    back.addEventListener('click', () => {
      clearResult();
      step = Math.max(0,step-1);
      render(true);
    });
    pathForm.addEventListener('submit', e => {
      e.preventDefault();
      const data = drafts[mode];
      for (const [name,value] of new FormData(pathForm)) {
        const el = pathForm.elements[name];
        if (!value.trim()) {
          el.setCustomValidity('Escribe una zona de interés.');
          el.reportValidity();
          return;
        }
        if (name === 'budget' && !(numeric(el) >= 1 && numeric(el) <= 1e9)) {
          el.setCustomValidity('Indica tu presupuesto en pesos de 1 a 1,000,000,000.');
          el.reportValidity();
          return;
        }
        data[name] = value.trim();
      }
      if (step < 2) {
        step++;
        render(true);
        return;
      }
      if (mode === 'comprar') {
        const cash = data.credit === 'contado';
        const plan = {
          contado:'Confirma cuánto efectivo quedará después de separar gastos de cierre y mudanza.',
          infonavit:'Revisa tu precalificación y el saldo de tu Subcuenta de Vivienda antes de agendar visitas.',
          bancario:'Compara la mensualidad, los seguros y el costo anual total de al menos dos propuestas.'
        };
        report('Tu plan de compra','Buscas en ' + data.zone + ' con un máximo de $' + data.budget + ' MXN.',[
          plan[data.credit],
          'Pide a la notaría una estimación de gastos de escrituración y resérvalos en tu presupuesto.',
          'Visita la zona en tus horarios habituales. Compara el estado del inmueble y los gastos de mantenimiento.'
        ],cash ? 'escrituracion' : 'hipoteca',cash ? 'Estimar escrituración' : 'Simular mi crédito');
      } else if (mode === 'vender') {
        const review = {
          inscrita:'Contrasta los datos de la escritura con el predial y prepara los comprobantes de pago.',
          hipoteca:'Solicita al acreedor el saldo actualizado y consulta la cancelación de la hipoteca con la notaría.',
          sucesion:'Confirma con la notaría quién puede intervenir en la venta y en qué etapa está la sucesión.',
          revisar:'Ubica la escritura y verifica con la notaría la titularidad y posibles gravámenes.'
        };
        const special = ['hipoteca','sucesion'].includes(data.deed);
        report('Tu plan de venta', data.colony + ' · ' + data.area + ' m² · ' + data.rooms + (data.rooms === '1' ? ' recámara' : ' recámaras'),[
          review[data.deed],
          'Compara inmuebles de la zona con superficie, antigüedad y estado similares. Distingue el precio de oferta del precio de cierre.',
          'Calcula el monto que recibirías después de los gastos, impuestos y adeudos pendientes.'
        ],special ? 'guia-casa-heredada-hipoteca' : 'isr',special ? 'Revisar casos especiales' : 'Revisar exención de ISR');
      } else {
        const owner = data.role === 'propietario';
        const concern = {
          tiempo:'Fija fechas de visita, firma, entrega de llaves y lectura de medidores.',
          seguridad:'Verifica identidad, facultades para arrendar y condiciones de devolución del depósito antes de cualquier pago.',
          documentos:'Pide la lista de documentos y confirma las garantías solicitadas por escrito.'
        };
        report(owner ? 'Tu plan como propietario' : 'Tu plan como inquilino','Zona de interés en ' + data.rentzone + '.',[
          concern[data.concern],
          owner ? 'Compara rentas y cuotas de mantenimiento por separado para definir un precio.' : 'Presupuesta el depósito, la primera renta, la póliza si aplica y la mudanza.',
          'Documenta muebles y desperfectos en el inventario de entrega. Guarda una copia firmada por ambas partes.'
        ],owner ? 'poner-en-renta' : 'guia-renta-segura', owner ? 'Preparar mi propiedad' : 'Consultar guía de renta');
      }
    });
    render(false);
  }
})();
