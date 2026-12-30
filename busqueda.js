'use strict';
// Buscador de Inicio y Propiedades. No consulta servicios externos al cargar.
window.createPropertySearch = function ({form,mode,zone,unit,match,normalize,places,filters,cards,format,say,close,update,getMapArea,editMap}) {
  const byId = id => document.getElementById(id);
  const [type,beds,baths] = filters;
  const panel = byId('search-results');
  const browse = byId('kw-browse');
  const maps = byId('listados');
  const criteria = byId('criteria');
  const mapLink = byId('kw-results');
  const heading = byId('search-heading');
  const catalog = JSON.parse(byId('public-listings').textContent);
  const money = (price,code) => (code==='EUR' ? '€' : '$') + format.format(price) + ' ' + code;
  const areas = new Map(places.map(el => [el.id.slice(6),el.dataset.place]));
  const isActive = item => Date.parse(item.vigencia+'T23:59:59.999-06:00') >= Date.now();
  const knownCatalog = () => catalog.some(isActive);
  const display = (tag,text,css) => {
    const el = document.createElement(tag);
    el.textContent = text;
    if (css) el.className = css;
    return el;
  };
  const focus = (el,view) => {
    el.focus({preventScroll:true});
    view.scrollIntoView({block:'start',behavior:'instant'});
  };
  const openDialog = dialog => {
    close();
    dialog.showModal();
  };
  for (const dialog of document.querySelectorAll('.search-dialog')) {
    dialog.querySelector('[data-close]').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',event=>{
      if (event.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom) dialog.close();
    });
  }

  const extra = ['type','beds','baths'].map(id=>byId('extra-'+id));
  const extraButton = byId('extra-filters');
  const filterDialog = byId('filter-dialog');
  extraButton.addEventListener('click',()=>{
    filters.forEach((field,i)=>{extra[i].value=field.value;});
    openDialog(filterDialog);
  });
  byId('reset-extra').addEventListener('click',()=>{
    extra.forEach(field=>{field.value='';});
    extra[0].focus();
  });
  byId('more-properties').addEventListener('submit',event=>{
    event.preventDefault();
    filters.forEach((field,i)=>{field.value=extra[i].value;});
    update();
    filterDialog.close();
  });
  function hint() {
    const n = filters.filter(field=>field.value).length;
    extraButton.querySelector('span').textContent = say('Más filtros','More filters') + (n?' ('+n+')':'');
    let note = say('Se abre KW con tu zona y presupuesto en MXN.','Opens KW with your area and budget in MXN.');
    if (unit.value!=='MXN') note = say('KW abre sin tope en '+unit.value+'. Lo incluyo en tu mensaje.','KW won’t filter by '+unit.value+'. Your message will include it.');
    if (knownCatalog()) note = say('Busca en las propiedades de Almendra.','Search Almendra’s listings.');
    if (zone.value.trim() && !match()) note = say('Elige una alcaldía o municipio para filtrar en KW.','Choose a borough or municipality to filter in KW.');
    byId('search-hint').textContent = note;
  }

  // Solo se incluyen parámetros de búsqueda reconocidos, sin texto libre ni datos de contacto.
  function mapURL(base, area, maximum) {
    const {viewport,boundary,place} = area?.dataset || {};
    const url = new URL(base);
    if (viewport) url.searchParams.set('viewport',viewport);
    if (boundary) {
      url.pathname += '/' + boundary;
      url.searchParams.set('q',place + ', MEX');
    }
    if (type.value) url.searchParams.set('property_subtype',type.value);
    if (beds.value) url.searchParams.set('bedrooms',beds.value + ',null');
    if (baths.value) url.searchParams.set('bathrooms',baths.value + ',null');
    if (maximum) url.searchParams.set('price','null,'+maximum);
    return url.href;
  }

  // Todas las consultas personales se revisan antes de preparar el borrador externo.
  const send = byId('prepare-message');
  const draft = byId('message-draft');
  const permission = send.querySelector('.consent-check');
  const messageDialog = byId('message-dialog');
  function message(body) {
    draft.value = body;
    draft.setCustomValidity('');
    permission.checked = false;
    openDialog(messageDialog);
    draft.style.height = 'auto';
    draft.style.height = Math.min(draft.scrollHeight+4,window.innerHeight*.42)+'px';
  }
  draft.addEventListener('input',()=>draft.setCustomValidity(''));
  send.addEventListener('submit',event=>{
    event.preventDefault();
    if (!draft.value.trim()) {
      draft.setCustomValidity(say('Escribe tu mensaje.','Write your message.'));
      return draft.reportValidity();
    }
    if (!permission.checked) return permission.reportValidity();
    window.open(form.dataset.whatsapp+'?text='+encodeURIComponent(draft.value.trim()),'_blank','noopener,noreferrer');
    form.dispatchEvent(new CustomEvent('consulta-lista',{bubbles:true,detail:'whatsapp'}));
    messageDialog.close();
  });
  messageDialog.addEventListener('close',()=>send.reset());

  function requirements(query) {
    return [
      query.beds && query.beds+say('+ recámaras','+ bedrooms'),
      query.baths && query.baths+say('+ baños','+ bathrooms')
    ].filter(Boolean);
  }
  function optionsMessage(q) {
    const subject = q.type==='HOUSE' ? say('una casa','a house') : q.type==='APARTMENT' ?
      say('un departamento','an apartment') : say('una propiedad','a property');
    const where = q.name ? say(' en ',' in ')+q.name+(q.region||'') : '';
    const rooms = [
      q.beds && (q.beds===1 ? say('1 recámara','1 bedroom') : q.beds+say(' recámaras',' bedrooms')),
      q.baths && (q.baths===1 ? say('1 baño','1 bathroom') : q.baths+say(' baños',' bathrooms'))
    ].filter(Boolean).join(say(' y ',' and '));
    const budget = q.price ? say('Mi presupuesto es de hasta ','My budget is up to ') + money(q.price,q.currency) +
      (q.rent ? say(' al mes.',' per month.') : '.') : '';
    return [
      say('¡Hola, Almendra!','Hi, Almendra!'),
      [say('Me interesa ','I’d like to ')+(q.rent?say('rentar','rent'):say('comprar','buy'))+' '+subject+where+'.',
        rooms && say('Busco algo con al menos ','I’m looking for at least ')+rooms+'.',budget].filter(Boolean).join(' '),
      say('¿Qué opciones tienes para mí? ¡Gracias!','What options would you recommend? Thanks!')
    ].join('\n\n');
  }

  function askButton(title,link='') {
    const button = byId('inquiry-action').content.firstElementChild.cloneNode(true);
    button.setAttribute('aria-label',say('Me interesa ','I’m interested in ')+title);
    button.addEventListener('click',()=>message([
      say('¡Hola, Almendra! Me interesa esta propiedad.','Hi, Almendra! I’m interested in this property.'),
      [title,link].filter(Boolean).join('\n'),
      say('¿Sigue disponible? Me encantaría agendar una visita. ¡Gracias!','Is it still available? I’d love to schedule a viewing. Thanks!')
    ].join('\n\n')));
    return button;
  }

  const list = byId('property-list');
  const more = byId('load-properties');
  let results = [], visible = 0, last;
  const kind = (value,plural=false) => value==='HOUSE' ?
    (plural?say('Casas','Houses'):say('Casa','House')) : value==='APARTMENT' ?
    (plural?say('Departamentos','Apartments'):say('Departamento','Apartment')) : say('Propiedades','Properties');
  const action = rent => rent ? say('en renta','for rent') : say('en venta','for sale');
  function propertyCard(item) {
    const card = document.createElement('article');
    const title = kind(item.tipo)+' '+action(item.operacion==='rentar')+say(' en ',' in ')+item.colonia;
    const price = money(item.precio,item.moneda)+(item.operacion==='rentar'?say(' al mes',' / month'):'');
    if (item.imagen) {
      const img = document.createElement('img');
      img.src = item.imagen;
      img.alt = title;
      img.loading = 'lazy';
      card.append(img);
    }
    const body = display('div','','property-body');
    const facts = [
      item.recamaras===1 ? say('1 recámara','1 bedroom') : item.recamaras+say(' recámaras',' bedrooms'),
      item.banos===1 ? say('1 baño','1 bathroom') : item.banos+say(' baños',' bathrooms'),
      item.metros && format.format(item.metros)+' m²'
    ].filter(Boolean);
    body.append(display('p',areas.get(item.zona),'eyebrow'),display('h3',title),display('strong',price),display('p',facts.join(' · ')));
    const actions = display('div','','property-actions');
    actions.append(askButton(title+', '+areas.get(item.zona)+' · '+price+' · Ref. '+item.id,item.enlace));
    if (item.enlace) {
      const link = display('a',say('Ver ficha','View listing'),'text-link');
      link.href = item.enlace;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      actions.append(link);
    }
    body.append(actions);
    card.append(body);
    return card;
  }
  function appendResults() {
    const batch = results.slice(visible,visible+6);
    list.append(...batch.map(propertyCard));
    visible+=batch.length;
    more.hidden = visible>=results.length;
  }
  more.addEventListener('click',()=>{
    const first=visible;
    appendResults();
    const next=list.children[first];
    if (next) {
      next.tabIndex=-1;
      next.focus();
    }
  });
  function render(q,hasCatalog) {
    last=q;
    const local = area => !q.name || (q.code ? area.zona===q.code : normalize(area.colonia).includes(normalize(q.name)));
    results = catalog.filter(item=>isActive(item) && item.operacion===q.op && local(item) &&
      (!q.type || q.type===item.tipo) && (!q.price || item.moneda===q.currency && item.precio<=q.price) &&
      item.recamaras>=q.beds && item.banos>=q.baths);
    const notes=[];
    if (hasCatalog) {
      notes.push(results.length ? results.length===1 ? say('1 propiedad en mi selección.','1 property in my selection.') :
        say(results.length+' propiedades en mi selección.',results.length+' properties in my selection.') :
        say('No encontré coincidencias en mi selección. Puedes ampliar la búsqueda en KW o pedirme otras opciones.',
          'My selection has no matches. Try a wider search on KW or ask me for more options.'));
    } else if (!q.custom) {
      notes.push(say('Los resultados se abren en KW en otra pestaña. Si algo te gusta, pega el enlace aquí para consultarme.',
        'Results open on KW in a new tab. If you like a property, paste its link here to ask me about it.'));
    }
    if (q.custom) notes.push(say('Para ver esta colonia en KW, edita la búsqueda y elige su alcaldía o municipio. También puedes pedirme opciones directamente.',
      'To see this neighborhood on KW, edit your search and select its borough or municipality. You can also ask me for options.'));
    if (q.approx) notes.push(say('El mapa puede incluir zonas cercanas.','The map may include nearby areas.'));
    if (q.price && q.currency!=='MXN' && !q.custom) notes.push(say('KW abre sin límite de precio. Tu consulta conserva el importe en '+q.currency+'.',
      'KW opens without a price limit. Your message keeps the budget in '+q.currency+'.'));
    heading.textContent = kind(q.type,true)+' '+action(q.rent)+(q.name?say(' en ',' in ')+q.name:'');
    const budget = q.price && (say('Hasta ','Up to ')+money(q.price,q.currency)+(q.rent?say(' al mes',' / month'):''));
    criteria.replaceChildren(...[budget,...requirements(q)].filter(Boolean).map(label=>display('span',label)));
    byId('results-notice').textContent=notes.join(' ');
    list.replaceChildren();
    visible=0;
    appendResults();
    mapLink.hidden=q.custom;
    if (!q.custom) mapLink.href=q.url;
    else mapLink.removeAttribute('href');
    browse.hidden=true;
    panel.hidden=false;
    focus(heading,maps);
  }
  function run(price,fromMap) {
    const location = fromMap ? getMapArea() : match();
    const name = location?.dataset.place || (fromMap?'':zone.value.trim());
    const op=fromMap || mode.value, rent=op==='rentar', currency=unit.value;
    const base=cards.find(({link})=>link.dataset.map===(rent?'rent':'sale')).base;
    const q={
      op,rent,name,price,currency,fromMap,custom:!!name && !location,
      code:location?.id.slice(6),
      approx:!!location && !location.dataset.boundary,
      region:location && (location.parentElement.dataset.region==='0'?say(', CDMX',', Mexico City'):say(', Estado de México',', State of Mexico')),
      type:type.value,beds:Number(beds.value),baths:Number(baths.value),
      url:mapURL(base,location,currency==='MXN'?price:null)
    };
    const local=knownCatalog();
    render(q,local);
    if (!fromMap && !local && !q.custom) window.open(q.url,'_blank','noopener,noreferrer');
  }
  byId('ask-options').addEventListener('click',()=>message(optionsMessage(last)));
  // Los accesos rápidos usan sus propios enlaces. A la vuelta, su consulta
  // recoge los filtros del mapa sin heredar el importe del formulario.
  for (const {link} of cards) {
    link.addEventListener('click',event=>{
      if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      run(null,link.dataset.map==='rent'?'rentar':'comprar');
    });
  }
  byId('edit-search').addEventListener('click',()=>{
    if (last.fromMap) editMap(last.op,last.name);
    focus(byId('op-choice'),form);
  });
  byId('back-to-maps').addEventListener('click',()=>{
    panel.hidden=true;
    browse.hidden=false;
    focus(byId('kw-toggle'),maps);
  });

  // Los enlaces que pega el visitante se conservan solo en esta vista.
  // No se lee el portapapeles, ni se descarga contenido de los anuncios.
  const saved = new Map();
  const input = byId('property-url');
  const error = byId('link-error');
  const status = byId('link-status');
  function parseProperty(raw) {
    try {
      const url = new URL(raw.trim());
      if (url.protocol!=='https:' || url.username || url.password || url.port || !/(^|\.)kw\.com$/.test(url.hostname)) return;
      const parts = url.pathname.match(/^\/(?:[a-z]{2}(?:-[\w]+)?\/)?property\/([^/]+)(?:\/(\d+))?\/?$/i);
      if (!parts) return;
      const id = parts[2] || (/^\d+$/.test(parts[1]) ? parts[1] : '');
      const name = decodeURIComponent(parts[1]).replace(/[-_]+/g,' ').trim();
      if (!name || /[<>\r\n\u0000-\u001f]/.test(name)) return;
      const title = name===id ? say('Propiedad ','Property ')+id : name;
      return {title,href:url.origin+url.pathname,key:id||url.pathname};
    } catch { return; }
  }
  function invalid(text) {
    error.textContent=text;
    error.hidden=false;
    input.setAttribute('aria-invalid','true');
    input.setAttribute('aria-errormessage',error.id);
    input.focus();
  }
  input.addEventListener('input',()=>{
    error.hidden=true;
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-errormessage');
  });
  byId('add-property').addEventListener('submit',event=>{
    event.preventDefault();
    const property=parseProperty(input.value);
    if (!property) return invalid(say('Pega el enlace de una ficha de KW que incluya /property/. El enlace del mapa no identifica una propiedad.',
      'Paste the link to a KW listing that contains /property/. The map link does not identify a property.'));
    const {key,href,title}=property;
    if (saved.has(key)) return invalid(say('Ya tienes esa propiedad en tu lista.','This property is already on your list.'));
    const row = byId('saved-home').content.firstElementChild.cloneNode(true);
    const link = row.querySelector('a');
    link.href=href;
    link.querySelector('span').textContent=title;
    const remove = row.querySelector('[data-remove]');
    const ask = askButton(title,href);
    remove.before(ask);
    remove.setAttribute('aria-label',say('Quitar ','Remove ')+title);
    remove.addEventListener('click',()=>{
      saved.delete(key);
      row.remove();
      status.textContent=say('Propiedad eliminada.','Property removed.');
      input.focus();
    });
    saved.set(key,row);
    byId('saved-homes').prepend(row);
    input.value='';
    status.textContent=say('Propiedad añadida. ','Property added. ')+title;
    ask.focus();
  });
  maps.querySelector('.property-links').hidden=false;
  return {run,hint,mapURL,message};
};
