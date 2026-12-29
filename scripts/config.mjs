// Identificadores públicos exclusivos de Infinito. Sin ID no se carga el servicio.
export const google = Object.freeze({
  measurementId: '',
  siteVerification: ''
});

export const owner = 'Maria Almendra Nuñez Moreno';
export const office = {
  streetAddress:'San Francisco 25, despacho 201, Del Valle Norte',
  addressLocality:'Benito Juárez', addressRegion:'Ciudad de México', postalCode:'03103', addressCountry:'MX'
};
export const officeAddress = `${office.streetAddress}, ${office.addressLocality}, ${office.addressRegion}, C. P. ${office.postalCode}, México`;
export const officeHours = 'De lunes a viernes de 9:00 a 18:00 y sábados de 10:00 a 13:00, excepto días festivos, hora de Ciudad de México.';
export const officeSite = 'https://kwpremiermx.kw.com/es-419/';
export const updated = '29 de diciembre de 2026';
