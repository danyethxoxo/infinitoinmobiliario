/* Consentimiento básico. Ninguna petición a Google antes de aceptar. */
(() => {
  'use strict';
  const english = document.documentElement.lang.startsWith('en');
  const say = (es,en) => english ? en : es;
  const id = document.currentScript.dataset.ga || '';
  const key = 'infinito:privacidad';
  const version = 1;
  const lifetime = 180 * 86400;
  const banner = document.querySelector('.privacy-bar');
  const panel = document.querySelector('#privacy-panel');
  const canonical = document.querySelector('link[rel="canonical"]').href;
  // Solo el origen de buscadores y redes conocidos. Nunca rutas ni parámetros de referencia.
  function trafficOrigin() {
    if (!document.referrer) return '';
    try {
      const source = new URL(document.referrer);
      const sites = ['google.com','google.com.mx','bing.com','duckduckgo.com','yahoo.com',
        'facebook.com','instagram.com','linkedin.com','t.co'];
      if (source.protocol === 'https:' && sites.some(site => source.hostname === site ||
          source.hostname === 'www.' + site)) return source.origin + '/';
    } catch { /* No hay referencia verificable. */ }
    return '';
  }
  const restricted = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';
  const available = !!id && !restricted;
  let choice, loaded = false, timer;

  function getChoice() {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (saved && saved.version === version && saved.id === id &&
          ['yes','no'].includes(saved.value) && Number.isFinite(saved.at) &&
          saved.at <= Date.now() && Date.now() - saved.at < lifetime * 1000) return saved;
      if (saved) localStorage.removeItem(key);
    } catch { /* Almacenamiento bloqueado o caducado. */ }
    return null;
  }
  function forgetCookies() {
    try {
      const host = location.hostname;
      for (const item of document.cookie.split(';')) {
        const name = item.trim().split('=')[0];
        if (!/^_ga(?:_\w+)?$/.test(name)) continue;
        for (const scope of ['', '; Domain=' + host, '; Domain=.' + host]) {
          document.cookie = name + '=; Max-Age=0; Path=/; SameSite=Lax' + scope;
        }
      }
    } catch { /* El navegador controla la disponibilidad de cookies. */ }
  }
  const denyAds = {ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'};
  const gtag = function () { window.dataLayer.push(arguments); };
  function enable() {
    window['ga-disable-' + id] = false;
    if (loaded) {
      gtag('consent','update',{...denyAds,analytics_storage:'granted'});
      return;
    }
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = gtag;
    const referrer = trafficOrigin();
    gtag('consent','default',{...denyAds,analytics_storage:'denied'});
    gtag('consent','update',{...denyAds,analytics_storage:'granted'});
    gtag('js',new Date());
    // URL canónica, sin consultas, fragmentos, texto del formulario ni URL de salida.
    gtag('config',id,{
      page_location:canonical, page_referrer:referrer, page_title:document.title,
      send_page_view:false, allow_google_signals:false, allow_ad_personalization_signals:false,
      cookie_expires:lifetime, cookie_update:false, cookie_flags:'SameSite=Lax;Secure'
    });
    gtag('event','page_view',{send_to:id,page_location:canonical,page_referrer:referrer,page_title:document.title});
    const script = document.createElement('script');
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    script.async = true;
    script.referrerPolicy = 'no-referrer';
    document.head.appendChild(script);
  }
  function render(saved) {
    clearTimeout(timer);
    const previous = choice;
    choice = available ? saved?.value : undefined;
    if (choice === 'yes' && previous !== 'yes') enable();
    if (choice !== 'yes' && id) {
      window['ga-disable-' + id] = true;
      if (loaded && previous === 'yes') gtag('consent','update',{...denyAds,analytics_storage:'denied'});
      forgetCookies();
    }
    const status = !id ? say('La medición está desactivada en este sitio. No se cargan cookies de Google Analytics.','Analytics is off on this site. No Google Analytics cookies are loaded.') :
      restricted ? say('Respetamos la señal de privacidad de tu navegador. La medición está desactivada.','We respect your browser’s privacy signal. Analytics is off.') :
      choice === 'yes' ? say('Aceptaste la medición de visitas y clics de contacto. Puedes retirar el permiso con el botón Rechazar.','You allowed us to measure visits and clicks on contact links. Choose Decline to withdraw permission.') :
      choice === 'no' ? say('Rechazaste la medición. No se enviarán nuevas estadísticas.','You declined analytics. No further statistics will be sent.') :
      say('Medición desactivada. Si aceptas, Google Analytics utilizará cookies para medir visitas y clics de contacto.','Analytics is off. If you agree, Google Analytics will use cookies to measure visits and clicks on contact links.');
    document.querySelectorAll('[data-analytics-status]').forEach(p => {p.textContent = status;});
    banner.hidden = !available || !!choice;
    panel.querySelector('.choices').hidden = !available;
    panel.querySelector('button.pill[data-dismiss]').hidden = available;
    if (available && saved) {
      const expires = saved.at + lifetime * 1000;
      const expire = () => {
        if (Date.now() >= expires) render(getChoice());
        else timer = setTimeout(expire, Math.min(expires - Date.now(), 2147483647));
      };
      expire();
    }
  }
  document.querySelectorAll('[data-consent-settings]').forEach(button => {
    button.addEventListener('click', () => panel.showModal());
  });
  panel.querySelectorAll('[data-dismiss]').forEach(button => button.addEventListener('click', () => panel.close()));
  panel.addEventListener('click', e => { if (e.target === panel) panel.close(); });
  document.querySelectorAll('[data-analytics]').forEach(button => {
    button.addEventListener('click', () => {
      if (!available) return;
      const saved = {version,id,value:button.dataset.analytics,at:Date.now()};
      try { localStorage.setItem(key,JSON.stringify(saved)); } catch { /* Decisión solo para esta página. */ }
      render(saved);
      if (panel.open) panel.close();
    });
  });
  window.addEventListener('storage', e => { if (!e.key || e.key === key) render(getChoice()); });
  window.addEventListener('pageshow', e => { if (e.persisted) render(getChoice()); });
  render(getChoice());

  // Se cuenta un intento de abrir el canal. No se presupone el envío del mensaje.
  function contact(channel, source) {
    if (choice !== 'yes') return;
    gtag('event','contact_click',{send_to:id,method:channel,contact_source:source,page_location:canonical});
  }
  if (!available) return;
  document.addEventListener('consulta-lista', e => {
    if (!['whatsapp','correo'].includes(e.detail)) return;
    contact(e.detail,e.target.id === 'prospect' ? 'formulario' : 'buscador');
  });
  document.addEventListener('submit', e => {
    if (e.target.id === 'brief') contact('correo','contacto');
    else if (e.target.closest('#share')) contact('whatsapp','calculadora');
  });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="https://wa.me/"],a[href^="mailto:"]');
    if (!a || a.closest('.legal')) return;
    contact(a.protocol === 'mailto:' ? 'correo' : 'whatsapp',
      a.closest('.top') ? 'encabezado' : a.closest('.end') ? 'pie' : 'pagina');
  });
})();
