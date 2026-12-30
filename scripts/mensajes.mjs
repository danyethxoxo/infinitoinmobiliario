// Borradores breves por intención del visitante. Las traducciones están en en.json.
const messages = {
  'general':'Me interesa que me asesores. ¿Podemos platicar?',
  'cita':'Me gustaría agendar una cita contigo para platicar de mi proyecto. ¿Cuándo te viene bien?',
  'valor':'¿Me ayudas a saber cuánto vale mi propiedad? Te puedo contar dónde está y cómo es.',
  'index':'Me gustaría platicarte lo que tengo en mente. ¿Me ayudas a dar el primer paso?',
  'propiedades':'Estoy buscando una propiedad. ¿Te puedo contar qué necesito para que me ayudes a encontrar opciones?',
  'comprar':'Quiero comprar mi próximo hogar. ¿Me ayudas a encontrar opciones que se ajusten a mi presupuesto?',
  'rentar':'Estoy buscando un lugar para rentar. ¿Te puedo contar qué zona me gusta y cuánto quiero gastar al mes?',
  'vender':'Quiero vender mi propiedad y me gustaría que me acompañaras en el proceso. ¿Por dónde empezamos?',
  'poner-en-renta':'Quiero poner en renta mi propiedad. ¿Me ayudas a definir cuánto cobrar y a encontrar un buen inquilino?',
  'locales-comerciales-cdmx':'Busco un local para mi negocio. ¿Te puedo platicar mi idea para que me ayudes a encontrar el espacio ideal?',
  'zonas':'Tengo varias zonas en mente y me cuesta decidir. ¿Me ayudas a compararlas?',
  'preguntas-frecuentes':'Me quedó una duda después de leer tus respuestas. ¿Me ayudas a resolverla?',
  'formulario':'Prefiero platicarte por aquí lo que necesito. ¿Tienes un momento?',
  'herramientas':'Estuve haciendo cuentas en tu página. ¿Me ayudas a revisar si me faltó considerar algún gasto?',
  'hipoteca':'Estoy viendo opciones de crédito para comprar casa. ¿Me ayudas a ver qué mensualidad me conviene?',
  'escrituracion':'Quiero saber cuánto apartar para escriturar en CDMX. ¿Me ayudas a hacer las cuentas?',
  'isr':'Antes de vender, me gustaría saber si tendría que pagar ISR. ¿Te puedo contar mi caso?',
  'diagnostico':'Ya tengo una idea de lo que quiero hacer. ¿Podemos platicar para ver cuál sería el siguiente paso?',
  'blog':'Vi tu blog y me surgieron algunas dudas. ¿Tienes un momento para platicar?',
  'guias':'Estuve leyendo tus guías. ¿Te puedo contar mi caso para saber por dónde empezar?',
  'colonias-invertir-cdmx-2026':'Vi tu artículo sobre dónde invertir en CDMX. ¿Qué colonias me recomendarías según mi presupuesto?',
  'escriturar-casa-cdmx':'Leí tu artículo sobre escrituración. ¿Me ayudas a revisar qué papeles necesito tener listos para la firma?',
  'jornada-notarial-cdmx':'Vi lo de la Jornada Notarial en tu página. ¿Cómo puedo saber si me toca algún descuento?',
  'exencion-isr-venta-casa':'Me interesó lo que compartiste sobre el ISR al vender una casa. ¿Cómo puedo saber si en mi caso aplica la exención?',
  'cdmx-o-estado-de-mexico':'Estoy entre comprar en CDMX o en el Estado de México. ¿Te puedo contar qué busco para que me ayudes a decidir?',
  'checklist-departamento-usado':'Estoy viendo departamentos usados. ¿Me ayudas a saber qué revisar antes de dar un apartado?',
  'costo-real-renta-cdmx':'Estoy haciendo cuentas para mudarme. Además de la renta, ¿qué gastos debería considerar el primer mes?',
  'errores-al-vender':'Vi tus consejos para vender. ¿Qué harías tú para que mi propiedad llame más la atención?',
  'credito-bancario-infonavit-cofinavit':'Tengo dudas entre un crédito bancario, Infonavit y Cofinavit. ¿Me ayudas a comparar mis opciones?',
  'asesor-inmobiliario-certificado':'Me interesa trabajar contigo. ¿Me cuentas cómo me acompañarías desde el inicio hasta la firma?',
  'guia-comprar-rentar-cdmx':'Todavía no sé si me conviene comprar o seguir rentando. ¿Me ayudas a hacer las cuentas?',
  'guia-fraudes-inmobiliarios':'Vi tu guía para evitar fraudes. ¿Qué me recomiendas revisar antes de dar dinero o firmar algo?',
  'guia-credito-hipotecario':'Quiero saber cuánto podría pagar al mes por mi próxima casa. ¿Me ayudas a revisar las opciones de crédito?',
  'guia-renta-segura':'Tengo algunas dudas sobre el contrato de renta. ¿Me orientas sobre qué revisar antes de firmar?',
  'guia-plusvalia-colonias-cdmx':'Hay una colonia que me gusta. ¿Me ayudas a ver qué tanto podría subir de valor una propiedad ahí?',
  'guia-casa-heredada-hipoteca':'Vi tu guía sobre casas heredadas o con hipoteca. ¿Te puedo platicar mi situación para saber qué necesito antes de vender?'
};

export function chatMessage(key='general') {
  if (!Object.hasOwn(messages,key)) throw Error('Falta el mensaje de WhatsApp de '+key);
  return '¡Hola, Almendra! '+messages[key];
}
