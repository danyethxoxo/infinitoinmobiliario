/* Recursos de Infinito. Los cálculos se ejecutan en el dispositivo. */
(() => {
  'use strict';
  const english = document.documentElement.lang.startsWith('en');
  const say = (es,en) => english ? en : es;
  const locale = english ? 'en-US' : 'es-MX';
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
    const currency = field.hasAttribute('data-pesos');
    if (currency && value.includes(',') && !/^\d{1,3}(?:,\d{3})+(\.\d{0,2})?$/.test(value)) return NaN;
    const raw = currency ? value.replaceAll(',', '') : value.replace(',', '.');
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
      const yearText = t ? say('Año ','Year ') + t : say('Al contratar','At signing');
      slider(year, t, yearText + say(', saldo de ',', balance of ') + balance + ' pesos');
      set('balance', balance);
      set('year', yearText);
      set('term', loan.years + (loan.years === 1 ? say(' año',' year') : say(' años',' years')));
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
        if (!Number.isFinite(v) || v < 0) fail(say('Revisa «','Check “') + field.closest('label').firstElementChild.textContent + say('». Usa un número positivo con hasta dos decimales.','”. Enter a positive number with up to two decimal places.'));
        else if (v > Number(field.dataset.max)) fail(say('El máximo para «','The maximum for “') + field.closest('label').firstElementChild.textContent + say('» es ','” is ') + decimal.format(field.dataset.max) + '.');
        else if (key === 'price' && v < 1) fail(say('Indica un precio de al menos un peso.','Enter a price of at least one peso.'));
        else if (key === 'initial' && v >= data.price) fail(say('El enganche debe ser menor que el precio del inmueble.','The down payment must be less than the property price.'));
        else if (key === 'years' && (v < 1 || !Number.isInteger(v))) fail(say('Elige un plazo de 1 a 40 años completos.','Choose a term of 1 to 40 whole years.'));
        else if (key === 'percent' && v === 0) fail(say('Indica qué porcentaje del precio representan los gastos.','Enter closing costs as a percentage of the purchase price.'));
        else if (key === 'base' && (!v || v > data.price * data.percent / 100 + 1e-7)) fail(say('Los gastos con descuento deben ser positivos y no pueden superar los gastos antes de la reducción.','Eligible costs must be above zero and cannot exceed total costs before the discount.'));
        else if (key === 'cut' && !v) fail(say('Indica el porcentaje de reducción confirmado por la notaría.','Enter the discount percentage confirmed by the notary.'));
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
      if (!valid) set('payment', say('Sin estimación','No estimate'));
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
          slider(downSlider, p*100, decimal.format(p*100) + say('% del precio','% of the price'));
        }
        one('#pct').textContent = usable ? decimal.format(p * 100) + say('% del precio','% of the price') : '';
        terms.forEach(b => {
          b.setAttribute('aria-pressed', String(+b.dataset.term === years));
          b.setAttribute('aria-label', b.dataset.term + say(' años',' years'));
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
        set('benefit', saving ? say('Ahorras ','You save ') + decimal.format(fraction) + say('% de los gastos estimados.','% of estimated closing costs.') :
          say('Los gastos equivalen al ','Closing costs are ') + decimal.format(percent) + say('% del precio del inmueble.','% of the property price.'));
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
      const price = money(numeric(f.price)) + ' MXN';
      const estimate = one('[data-val=payment]').textContent + ' MXN';
      const greeting = say('¡Hola, Almendra! ','Hi, Almendra! ');
      const parts = [];
      if (loan) {
        const years = numeric(f.years);
        const term = years + (years === 1 ? say(' año',' year') : say(' años',' years'));
        const down = money(numeric(f.initial)) + ' MXN';
        const rate = decimal.format(numeric(f.rate)) + '%';
        parts.push(greeting + say('Estoy pensando en comprar una propiedad de ' + price + '.','I’m looking at a property priced at ' + price + '.'));
        parts.push(say(
          'En tu simulador probé con un enganche de ' + down + ', una tasa anual del ' + rate + ' y un plazo de ' + term + '. Me salió una mensualidad de ' + estimate + '.',
          'I tried your calculator with ' + down + ' down, an annual rate of ' + rate + ' and a term of ' + term + '. The estimated monthly payment came to ' + estimate + '.'));
        parts.push(say('¿Me ayudas a ver si este crédito me conviene? ¡Gracias!','Could you help me decide if this mortgage would be a good fit? Thanks!'));
      } else {
        const percent = decimal.format(numeric(f.percent)) + '%';
        parts.push(greeting + say('Quiero saber cuánto apartar para escriturar en CDMX.','I’m trying to work out how much to set aside for closing costs in Mexico City.'));
        let details = say('En tu calculadora puse un precio de ' + price + ' y calculé los gastos con el ' + percent + ' de ese monto.',
          'I tried your calculator with a purchase price of ' + price + ' and closing costs of ' + percent + '.');
        if (f.benefit.checked) {
          const cut = decimal.format(numeric(f.cut)) + '%';
          const base = money(numeric(f.base)) + ' MXN';
          details += say(' También probé con un descuento de Jornada Notarial del ' + cut + ' sobre ' + base + '.',
            ' I also tried a Jornada Notarial discount of ' + cut + ' on ' + base + '.');
        }
        parts.push(details);
        parts.push(say('Me dio un estimado de ' + estimate + '. ¿Me ayudas a revisar si voy bien? ¡Gracias!',
          'The estimate came to ' + estimate + '. Could you help me check if that sounds right? Thanks!'));
      }
      draft.value = parts.join('\n\n');
      draft.setCustomValidity('');
      dialog.showModal();
      draft.setSelectionRange(0,0);
      draft.scrollTop = 0;
    });
    draft.addEventListener('input', () => draft.setCustomValidity(draft.value.trim() ? '' : say('Escribe tu mensaje.','Enter a message.')));
    all('[data-close]', dialog).forEach(button => button.addEventListener('click', () => dialog.close()));
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener('close', () => { draft.value = ''; one('.consent-check',dialog).checked = false; });
    one('form', dialog).addEventListener('submit', () => requestAnimationFrame(() => dialog.close()));

    function paperValues() {
      for (const input of fields) {
        const n = numeric(input);
        const label = input.closest('.field');
        let value = say('Por confirmar','To be confirmed');
        if (input.getAttribute('aria-invalid') !== 'true' && Number.isFinite(n)) {
          value = input.hasAttribute('data-pesos') ? money(n) + ' MXN'
            : input.name === 'years' ? n + (n === 1 ? say(' año',' year') : say(' años',' years')) : decimal.format(n) + '%';
          if (input.name === 'initial' && one('#pct').textContent) value += ' (' + one('#pct').textContent + ')';
        }
        label.dataset.paper = value;
      }
      one('.tool-head').dataset.date = new Intl.DateTimeFormat(locale,{dateStyle:'long'}).format(new Date());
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
    const guideRoutes = JSON.parse(one('#guide-routes')?.textContent || '{}');
    a.href = guideRoutes[link] || '/' + link;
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
    const day = new Intl.DateTimeFormat(locale,{dateStyle:'long', timeZone:'UTC'});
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
      one('#udi-caption').textContent = official ? say('Una UDI equivale a $','One UDI is worth $') + official.toFixed(6) + ' MXN.' :
        say('No hay una cifra guardada para esa fecha. Puedes consultar el valor en','There’s no saved rate for this date. Look up the value at');
      reference.hidden = !valid;
      if (valid) {
        one('strong',reference).textContent = money(700000 * unit) + ' MXN';
        one('small',reference).textContent = (official ? 'Banxico' : say('Valor capturado','Entered value')) + ' · ' + day.format(new Date(date+'T00:00:00Z'));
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
        f.price.setCustomValidity(say('Indica un precio en pesos de 1 a 1,000,000,000.','Enter a price from 1 to 1,000,000,000 pesos.'));
        f.price.reportValidity();
        return;
      }
      const home = f.home.value === 'yes';
      const prior = f.prior.value === 'yes';
      const title = home && !prior ? say('Consulta la posible exención','Check whether you qualify for an exemption') : say('Prepara una revisión individual','Discuss your case with the notary');
      const context = say('Precio de venta que indicaste, ','Your sale price is ') + money(price) + ' MXN.';
      const steps = [];
      if (!home) steps.push(say('Pregunta cómo acreditar el uso como casa habitación antes de contar con una exención.','Ask how to prove that the property is your primary residence before relying on an exemption.'));
      if (prior) steps.push(say('Confirma la fecha de la última exención. Haberla usado en los tres años anteriores impide aplicar este beneficio de nuevo en ese periodo.','Check when you last claimed the exemption. You cannot claim it again if you used it within the previous three years.'));
      if (home && !prior) steps.push(say('Lleva comprobantes de domicilio y confirma ante el fedatario que cumples el requisito de los tres años.','Bring proof of address and confirm with the notary that you meet the three-year requirement.'));
      if (rateOfDay() > 0) {
        const limit = 700000 * rateOfDay();
        steps.push(say('Tu precio ','Your price ') + (price <= limit ? say('no supera esa referencia.','is within this limit.') : say('supera esa referencia por ','exceeds this limit by ') + money(price-limit) + say('. El excedente no es el impuesto.','. The excess is not the tax due.')));
      } else {
        steps.push(say('Verifica la equivalencia de 700,000 UDIS en la fecha de firma. Puedes ingresar el valor de Banxico para comparar el monto en pesos.','Check the value of 700,000 UDIs on the signing date. Enter the rate published by Banxico to compare the amount in pesos.'));
      }
      steps.push(say('Reúne la escritura de compra y las facturas de mejoras, gastos notariales y comisiones para que la notaría evalúe las deducciones.','Gather your purchase deed and invoices for improvements, notary fees and commissions so the notary can assess possible deductions.'));
      report(title,context,steps,'exencion-isr-venta-casa',say('Leer la guía de ISR','Read the income tax guide'));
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
    const budget = `<div class="plan-amount">
      <label>${say('Importe','Amount')}<span class="input-wrap"><span aria-hidden="true" data-plan-symbol>$</span>
        <input name="budget" inputmode="decimal" data-pesos required maxlength="17" autocomplete="off"></span>
      </label><label>${say('Moneda','Currency')}
        <select name="currency"><option>MXN</option><option>USD</option><option>EUR</option></select>
      </label></div>`;
    const dimensions = `<label>${say('Superficie construida (m²)','Floor area (m²)')}
      <input name="area" type="number" min="1" max="10000000" step="any" inputmode="decimal" required placeholder="${say('Ej. 95','e.g. 95')}">
      </label><label>${say('Recámaras','Bedrooms')}<select name="rooms" required><option value="">${say('Selecciona','Select')}</option>
      <option>0</option><option>1</option><option>2</option><option>3</option><option>${say('4 o más','4 or more')}</option></select></label>`;
    const locationHint = say('Colonia, alcaldía o municipio','Neighborhood, borough or municipality');
    const paths = {
      comprar: [
        [say('¿Cuál es tu presupuesto máximo?','What is your maximum budget?'),budget],
        [say('¿Cómo planeas pagar?','How do you plan to pay?'),options('credit',[
          ['bancario',say('Crédito bancario','Bank mortgage')],['infonavit',say('Infonavit o Cofinavit','Infonavit or Cofinavit')],['contado',say('Recursos propios','My own funds')]])],
        [say('¿En qué zona te gustaría vivir?','Where would you like to live?'),text('zone',locationHint)]
      ],
      vender: [
        [say('¿Dónde está tu propiedad?','Where is your property?'),text('colony',say('Ej. Del Valle, Benito Juárez','e.g. Del Valle, Benito Juárez'))],
        [say('¿Cómo es tu inmueble?','Tell me about your property'),dimensions],
        [say('¿En qué situación está la escritura?','What is the status of your deed?'),options('deed',[
          ['inscrita',say('Escritura inscrita','Registered deed')],['hipoteca',say('Hipoteca vigente','Active mortgage')],
          ['sucesion',say('Sucesión o herencia en trámite','Inheritance proceedings in progress')],['revisar',say('Necesito revisarlo','I need to check')]])]
      ],
      rentar: [
        [say('¿Qué necesitas hacer?','What would you like to do?'),options('role',[
          ['inquilino',say('Busco un inmueble para rentar','Find a place to rent')],['propietario',say('Quiero poner mi propiedad en renta','Rent out my property')]])],
        [say('¿En qué zona?','Which area?'),text('rentzone',locationHint)],
        [say('¿Qué te preocupa más?','What concerns you most?'),options('concern',[
          ['documentos',say('Documentos y requisitos','Paperwork and requirements')],['tiempo',say('Tiempo para concretar','Time to sign a lease')],
          ['seguridad',say('Seguridad de la operación','A safe rental process')]])]
      ]
    };
    function updateSymbol() {
      const sign = one('[data-plan-symbol]',box);
      if (sign) sign.textContent = pathForm.elements.currency.value === 'EUR' ? '€' : '$';
    }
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
      updateSymbol();
      one('#step-label').textContent = say('Pregunta ','Question ') + (step + 1) + say(' de 3',' of 3');
      one('.step-line>div').style.width = (step + 1) * 100 / 3 + '%';
      back.disabled = step === 0;
      next.firstChild.textContent = step === 2 ? say('Ver mi plan ','View my plan ') : say('Continuar ','Continue ');
      if (focus) one('legend',box).focus({preventScroll:true});
    }
    pathForm.addEventListener('input', e => {
      const el = e.target;
      el.setCustomValidity('');
      drafts[mode][el.name] = el.value.trim();
      if (el.name === 'currency') updateSymbol();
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
          el.setCustomValidity(say('Escribe una zona de interés.','Enter an area of interest.'));
          el.reportValidity();
          return;
        }
        if (name === 'budget' && !(numeric(el) >= 1 && numeric(el) <= 1e9)) {
          el.setCustomValidity(say('Indica un presupuesto de 1 a 1,000,000,000.','Enter a budget between 1 and 1,000,000,000.'));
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
          contado:say('Confirma cuánto efectivo quedará después de separar gastos de cierre y mudanza.','Check how much cash you’ll have left after setting aside closing and moving costs.'),
          infonavit:say('Revisa tu precalificación y el saldo de tu Subcuenta de Vivienda antes de agendar visitas.','Check your prequalification and housing subaccount balance before scheduling viewings.'),
          bancario:say('Compara la mensualidad, los seguros y el costo anual total de al menos dos propuestas.','Compare the monthly payment, insurance and total annual cost of at least two offers.')
        };
        const price = (data.currency === 'EUR' ? '€' : '$') + data.budget + ' ' + data.currency;
        report(say('Tu plan de compra','Your buying plan'),
          say('Buscas en ','You’re looking in ') + data.zone + say(' con un máximo de ',' with a budget of up to ') + price + '.',[
          plan[data.credit],
          say('Pide a la notaría una estimación de gastos de escrituración y resérvalos en tu presupuesto.','Ask the notary for an estimate of closing costs and set aside that amount.'),
          say('Visita la zona en tus horarios habituales. Compara el estado del inmueble y los gastos de mantenimiento.','Visit the neighborhood at the times you’d normally be there. Compare property condition and maintenance fees.')
        ],cash ? 'escrituracion' : 'hipoteca',cash ? say('Estimar escrituración','Estimate closing costs') : say('Simular mi crédito','Estimate my mortgage'));
      } else if (mode === 'vender') {
        const review = {
          inscrita:say('Contrasta los datos de la escritura con el predial y prepara los comprobantes de pago.','Compare the details on the deed with the property tax bill and gather your receipts.'),
          hipoteca:say('Solicita al acreedor el saldo actualizado y consulta la cancelación de la hipoteca con la notaría.','Request the outstanding balance from the lender and discuss the release of the mortgage with the notary.'),
          sucesion:say('Confirma con la notaría quién puede intervenir en la venta y en qué etapa está la sucesión.','Ask the notary who can participate in the sale and how far the inheritance proceedings have progressed.'),
          revisar:say('Ubica la escritura y verifica con la notaría la titularidad y posibles gravámenes.','Locate the deed and ask the notary to verify ownership and check for liens.')
        };
        const special = ['hipoteca','sucesion'].includes(data.deed);
        report(say('Tu plan de venta','Your selling plan'), data.colony + ' · ' + data.area + ' m² · ' + data.rooms + (data.rooms === '1' ? say(' recámara',' bedroom') : say(' recámaras',' bedrooms')),[
          review[data.deed],
          say('Compara inmuebles de la zona con superficie, antigüedad y estado similares. Distingue el precio de oferta del precio de cierre.','Compare nearby properties of similar size, age and condition. Check both asking prices and final sale prices.'),
          say('Calcula el monto que recibirías después de los gastos, impuestos y adeudos pendientes.','Estimate your proceeds after expenses, taxes and outstanding debts.')
        ],special ? 'guia-casa-heredada-hipoteca' : 'isr',special ? say('Revisar casos especiales','Explore special cases') : say('Revisar exención de ISR','Check the income tax exemption'));
      } else {
        const owner = data.role === 'propietario';
        const concern = {
          tiempo:say('Fija fechas de visita, firma, entrega de llaves y lectura de medidores.','Set dates for viewings, lease signing, key handover and meter readings.'),
          seguridad:say('Verifica identidad, facultades para arrendar y condiciones de devolución del depósito antes de cualquier pago.','Verify identities, the right to rent out the property and deposit refund terms before any payment.'),
          documentos:say('Pide la lista de documentos y confirma las garantías solicitadas por escrito.','Request the document checklist and confirm the required guarantees in writing.')
        };
        report(owner ? say('Tu plan como propietario','Your plan as a landlord') : say('Tu plan como inquilino','Your plan as a tenant'),say('Zona de interés en ','Your preferred area is ') + data.rentzone + '.',[
          concern[data.concern],
          owner ? say('Compara rentas y cuotas de mantenimiento por separado para definir un precio.','Compare rents and maintenance fees separately to set your price.') : say('Presupuesta el depósito, la primera renta, la póliza si aplica y la mudanza.','Budget for the deposit, first month’s rent, any legal protection policy and moving costs.'),
          say('Documenta muebles y desperfectos en el inventario de entrega. Guarda una copia firmada por ambas partes.','List furniture and existing damage in the handover inventory. Keep a copy signed by both parties.')
        ],owner ? 'poner-en-renta' : 'guia-renta-segura', owner ? say('Preparar mi propiedad','Prepare my property') : say('Consultar guía de renta','Read the rental guide'));
      }
    });
    render(false);
  }
})();
