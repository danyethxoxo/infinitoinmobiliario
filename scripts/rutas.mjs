// El nombre de las páginas en español también sirve como identificador estable.
export const routesEN = {
  index:'', conoceme:'about', propiedades:'properties', necesitas:'services',
  comprar:'buy', rentar:'rent', vender:'sell', 'locales-comerciales-cdmx':'commercial-real-estate',
  'poner-en-renta':'list-for-rent', zonas:'neighborhoods', formulario:'inquiry',
  'aviso-de-privacidad':'privacy', cookies:'cookies', terminos:'terms',
  contacto:'contact', 'preguntas-frecuentes':'faq', herramientas:'tools', hipoteca:'mortgage',
  escrituracion:'closing-costs', isr:'income-tax', diagnostico:'property-plan', blog:'blog', guias:'guides',
  'colonias-invertir-cdmx-2026':'mexico-city-neighborhoods-2026',
  'escriturar-casa-cdmx':'home-deeds-mexico-city',
  'jornada-notarial-cdmx':'jornada-notarial-mexico-city',
  'exencion-isr-venta-casa':'home-sale-tax-exemption',
  'cdmx-o-estado-de-mexico':'mexico-city-or-state-of-mexico',
  'checklist-departamento-usado':'resale-apartment-checklist',
  'costo-real-renta-cdmx':'cost-of-renting-in-mexico-city',
  'errores-al-vender':'home-selling-mistakes',
  'credito-bancario-infonavit-cofinavit':'mortgages-infonavit-cofinavit',
  'asesor-inmobiliario-certificado':'real-estate-advisor',
  'guia-comprar-rentar-cdmx':'buy-or-rent-in-mexico-city',
  'guia-fraudes-inmobiliarios':'avoid-real-estate-fraud',
  'guia-credito-hipotecario':'mortgage-guide',
  'guia-renta-segura':'renting-safely',
  'guia-plusvalia-colonias-cdmx':'neighborhood-property-values',
  'guia-casa-heredada-hipoteca':'inherited-and-mortgaged-homes'
};

export function pathFor(id,english=false) {
  if (!Object.hasOwn(routesEN,id)) throw Error('Falta ruta para '+id);
  return english ? '/en/'+routesEN[id] : id==='index' ? '/' : '/'+id;
}
