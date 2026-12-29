export const cases=[
['vender','Vender mi propiedad','¿En cuánto puedo vender?','Ubicación, metros de terreno y construcción, antigüedad, mejoras y estacionamientos.','Comparamos propiedades similares de la misma zona y distinguimos los precios anunciados de los cierres que podamos comprobar. Con ese contexto fijamos un rango de salida.','Preparamos las fotos y la difusión, organizamos visitas y revisamos las ofertas por monto, forma de pago y fecha de entrega.','Pedir una opinión de valor'],
['comprar','Comprar vivienda','¿Cómo elijo qué visitar?','Presupuesto total, forma de pago, fecha de mudanza y dos trayectos que haces cada semana.','Separamos los requisitos indispensables de lo que puedes negociar. Así podemos descartar desde el principio un departamento que rebasa tu presupuesto al sumar el mantenimiento.','Comparamos las visitas con la misma lista de criterios y preparamos una oferta con precio, plazos y condiciones de entrega.','Preparar mi búsqueda'],
['rentar','Buscar vivienda en renta','¿Cuánto necesito para mudarme?','Renta mensual máxima, fecha de entrada, colonias, mascotas y necesidades de estacionamiento.','Separamos los pagos de entrada, como depósito y mudanza, de los gastos mensuales. Confirmamos los requisitos de cada propietario antes de visitar.','Revisamos qué incluye la renta y acordamos cómo dejar constancia del estado de la vivienda al recibir las llaves.','Consultar opciones de renta'],
['poner-en-renta','Poner mi inmueble en renta','¿Cómo preparo mi inmueble para rentarlo?','Colonia, superficie, mantenimiento, equipamiento, disponibilidad y condiciones de entrega.','Comparamos rentas de inmuebles similares, revisamos qué reparaciones conviene hacer y definimos qué gastos se incluyen en la mensualidad.','Organizamos visitas, revisamos las solicitudes con criterios de solvencia acordados y documentamos inventario, medidores y entrega de llaves.','Consultar renta de mi inmueble'],
['locales-comerciales-cdmx','Rentar un local','¿Le sirve este local a mi negocio?','Giro, horarios, superficie útil, presupuesto para adecuaciones y necesidades de acceso o carga.','Contrastamos el flujo de personas en tus horas de venta con el costo mensual y las obras necesarias. Identificamos qué permisos debes confirmar antes de comprometerte.','Comparamos las condiciones para instalar anuncios, adaptar el espacio y comenzar a pagar renta.','Buscar un local']
];

export const routes=[
['comprar','Comprar','Casas y departamentos en venta en CDMX','Compara vivienda por colonia, presupuesto y necesidades de espacio antes de agendar visitas.','sale','Define un límite de compra que deje margen para gastos de cierre y reparaciones. Si usas crédito, confirma cuánto puedes disponer y cuándo.','En una casa revisa azotea, instalaciones y accesos. En un departamento pregunta por mantenimiento, obras previstas y acuerdos del condominio.','Haz el trayecto desde la puerta hasta tu destino habitual. Si dudas entre Del Valle y Narvarte, compara calles concretas a la misma hora.','credito-hipotecario'],
['rentar','Rentar','Renta de casas y departamentos en CDMX','Busca una vivienda que se ajuste a tus trayectos, gastos mensuales y fecha de mudanza.','rental','Suma renta, mantenimiento y estacionamiento. Separa el dinero para depósito, mudanza y los requisitos de ingreso que te indiquen.','Confirma si admiten mascotas, qué muebles quedan y qué servicios están incluidos. Visita con las ventanas abiertas para escuchar la calle.','Antes de recibir las llaves registra el estado del inmueble con fotos y acuerda por escrito cómo reportar reparaciones.','renta-segura'],
['vender','Vender','Vender tu casa o departamento en CDMX','Prepara la venta con un análisis de inmuebles comparables, un plan de difusión y seguimiento de las ofertas.','visit','Para estimar un precio de salida, comparte colonia, metros construidos, antigüedad y mejoras. Distingue entre precios anunciados y cierres comprobables.','Organiza fotografías, horarios y recorridos. Revisa qué preguntan los visitantes para detectar si falta información o conviene ajustar la presentación.','Compara el precio ofrecido junto con el plazo, forma de pago y condiciones para entregar. Revisa los documentos con la notaría antes de comprometer fechas.','casa-heredada-hipoteca'],
['locales-comerciales-cdmx','Locales comerciales','Renta de locales comerciales en CDMX','Encuentra un local para tu negocio según el giro, el flujo de clientes y el costo de adaptar el espacio.','city','Para una cafetería, cuenta peatones durante el desayuno y la tarde. Para un consultorio, recorre el acceso desde el transporte y revisa la accesibilidad.','Pregunta por carga eléctrica, ventilación, agua, horarios de entrega y espacio para anuncios. Confirma con la autoridad correspondiente si el giro es viable en esa dirección.','Compara renta y mantenimiento con el costo de adecuaciones. Aclara por escrito cuándo inicia el cobro y qué cambios permite el propietario.','plusvalia-colonias-cdmx']
];

export const guides = [
 {slug:'guia-comprar-rentar-cdmx',title:'¿Comprar o rentar en CDMX?',intro:'Compara horizonte, liquidez y costo total antes de decidir por colonia.',sections:[
  ['¿Qué comparar primero?','El precio de compra no equivale al costo mensual. Revisa enganche, crédito, escrituración, mantenimiento, predial y reparaciones; para renta, depósito, póliza, mudanza y aumentos contractuales.'],
  ['¿Cómo cambia por alcaldía?','Haz la comparación con inmuebles realmente comparables en la colonia y el periodo de búsqueda. Benito Juárez, Coyoacán, Cuauhtémoc y Tlalpan contienen micromercados muy distintos; un promedio de alcaldía puede ocultar diferencias de calle, estado y tipología.'],
  ['¿Cuándo conviene pedir ayuda?','Si piensas quedarte varios años, compara el costo total y el capital que inmovilizas. Si valoras flexibilidad, incorpora el costo de oportunidad del enganche. Usa el diagnóstico para ordenar presupuesto y zona.'] ],source:null},
 {slug:'guia-fraudes-inmobiliarios',title:'¿Cómo reducir riesgos de fraude inmobiliario?',intro:'Una lista de verificaciones antes de entregar anticipos o firmar.',sections:[
  ['¿Qué verificar del inmueble?','Solicita escritura, datos de inscripción, identidad y facultades de quien vende. Pide al notario revisar el certificado de libertad de gravamen y el historial registral que corresponda.'],
  ['¿Qué señales exigen detenerse?','Precio extraordinariamente bajo sin explicación, presión por depositar de inmediato, negativa a mostrar documentos, intermediarios que no acreditan facultades y operaciones de remate o cesión de derechos presentadas como compra ordinaria.'],
  ['¿Cómo proteger el anticipo?','No entregues recursos sin identificar al titular, la cuenta receptora, el inmueble, las condiciones de devolución y la revisión notarial. La documentación de cada caso debe validarse antes de comprometerte.'] ],source:null},
 {slug:'guia-credito-hipotecario',title:'Crédito hipotecario: Infonavit, Cofinavit o banco',intro:'La preaprobación te ayuda a buscar dentro de una capacidad de pago real.',sections:[
  ['¿Qué cambia entre opciones?','Un crédito bancario se evalúa con ingreso, historial y condiciones del banco. Infonavit depende de elegibilidad y condiciones del instituto. Cofinavit combina financiamiento de Infonavit y una entidad financiera; confirma las reglas vigentes de cada producto.'],
  ['¿Qué gastos iniciales debo prever?','Además del enganche, considera avalúo, investigación, escrituración y posibles comisiones o seguros. Solicita una oferta escrita y compara costo anual total, plazo, pagos y penalizaciones.'],
  ['¿Por qué preaprobar antes de visitar?','La precalificación aclara presupuesto, mensualidad y documentos faltantes. Evita apartar una propiedad que no puedes financiar en los términos esperados.'] ],source:'https://portalmx.infonavit.org.mx/wps/portal/infonavitmx/mx2/derechohabientes/quiero_credito/quiero_comprar/'},
 {slug:'guia-renta-segura',title:'Rentar una propiedad con orden en CDMX',intro:'Una guía inicial para propietarios e inquilinos.',sections:[
  ['¿Qué revisar antes de anunciar?','Confirma titularidad, estado físico, inventario, servicios, reglamento del edificio y condiciones de entrega. La renta objetivo debe contrastarse con inmuebles comparables.'],
  ['¿Para qué sirve una póliza jurídica?','Puede incluir investigación del solicitante y apoyo en el contrato o recuperación, según la cobertura contratada. Compara exclusiones, costo, plazo y quién presta el servicio.'],
  ['¿Qué debe aclarar el contrato?','Monto, fecha de pago, depósito, duración, mantenimiento, reparaciones, terminación, incremento de renta y forma de devolver el inmueble. La regla legal vigente debe revisarse al firmar; evita usar un porcentaje de aumento sin fuente y fecha.'] ],source:null},
 {slug:'guia-plusvalia-colonias-cdmx',title:'¿Cómo evaluar la plusvalía de una colonia?',intro:'La plusvalía pasada no garantiza un aumento futuro.',sections:[
  ['¿Qué datos necesito?','Compara cierres verificables o avalúos, oferta activa, tiempo de comercialización, renta, vacancia, estado de edificios y proyectos urbanos con fecha y fuente.'],
  ['¿Por qué importa la microubicación?','Dos departamentos en la misma colonia pueden diferir por calle, ruido, transporte, mantenimiento, orientación y situación legal. Una cifra promedio por metro cuadrado no sustituye comparables directos.'],
  ['¿Qué zonas revisar?','Empieza por la zona que se ajuste a tu presupuesto y trayectos; después contrasta colonias y calles. La guía no asigna rankings de Benito Juárez, Coyoacán, Cuauhtémoc o Tlalpan sin una muestra actual comprobable.'] ],source:null},
 {slug:'guia-casa-heredada-hipoteca',title:'Vender una casa heredada o con hipoteca',intro:'Dos situaciones frecuentes que requieren ordenar documentos antes de fijar fecha de cierre.',sections:[
  ['¿Qué pasa con una herencia?','La sucesión debe identificar herederos y derechos sobre el inmueble. Antes de prometer la venta, consulta con notario el estado del trámite, la adjudicación, impuestos y registro.'],
  ['¿Y si aún hay crédito?','Solicita saldo y requisitos de cancelación al acreedor. Es posible coordinar liquidación y cancelación con la compraventa, si el banco y el notario aprueban el procedimiento concreto.'],
  ['¿Qué preparar para un estudio de mercado?','Ubicación, superficie, distribución, estado físico, escritura, situación sucesoria o hipotecaria y tiempos de los propietarios. El valor comercial debe sustentarse en comparables actuales.'] ],source:null}
];

export const faq = [
 ['proceso','¿Cuánto cobra una inmobiliaria por vender mi casa?','La comisión se acuerda por escrito; no existe una tarifa única aplicable a todas las operaciones. Revisa quién la paga, qué servicios incluye, cómo se comparte entre agentes y cuándo se causa.','/vender','Prepara tu ruta de venta'],
 ['proceso','¿Qué documentos necesito para vender o comprar en CDMX?','Para comenzar: escritura inscrita, identificación, datos fiscales, boletas de predial y agua, y certificado de libertad de gravamen. El notario confirmará el expediente específico y su vigencia.','/guia-fraudes-inmobiliarios','Revisa el checklist documental'],
 ['proceso','¿Quién paga ISR y escrituración?','Por regla general, el vendedor revisa su ISR y el comprador cubre adquisición y escrituración. La exención, impuestos y derechos definitivos dependen de la operación y los determina el fedatario.','/isr','Haz el diagnóstico ISR'],
 ['proceso','¿Puedo vender una casa con hipoteca vigente?','Sí, puede acordarse el pago del saldo y la cancelación de la hipoteca dentro del cierre. El banco, comprador y notario deben coordinar el procedimiento y los documentos.','/guia-casa-heredada-hipoteca','Lee la guía'],
 ['proceso','¿Qué pasa si no inscribo la compraventa en el Registro Público?','La inscripción es clave para que el derecho adquirido tenga publicidad y pueda oponerse frente a terceros. Pide al notario confirmar el trámite y su constancia.','/guia-fraudes-inmobiliarios','Consulta las verificaciones'],
 ['incomodas','¿Por qué me proponen una exclusiva?','Una exclusiva define responsable, plazo, inversión comercial, seguimiento y condiciones de terminación. Su utilidad depende de que esos compromisos estén claros y se cumplan; pide revisar el contrato antes de firmar.','/vender','Evalúa tu estrategia'],
 ['incomodas','¿Por qué contratar a una asesora si puedo publicar gratis?','Publicar un anuncio no resuelve por sí solo la valuación, el filtrado de interesados, la seguridad de las visitas ni la preparación documental. Una asesora puede coordinar esas tareas y mostrarte resultados.','/conoceme','Conoce el método'],
 ['incomodas','¿Qué pasa si mi propiedad no se vende en 90 días?','Se revisan precio frente a comparables, visitas, comentarios, calidad de presentación y difusión. El ajuste se acuerda con datos; ningún plazo de venta está garantizado.','/vender','Solicita un análisis comparativo']
];

export const homeFAQ=[
  [
    "¿Necesito conocer el precio de mi casa?",
    "Puedes empezar con la colonia, superficie y estado del inmueble. Una opinión comercial te orienta para salir al mercado. Si necesitas un avalúo formal, conviene consultar a un valuador."
  ],
  [
    "¿Puedo buscar si todavía no elijo colonia?",
    "Sí. Dime a qué lugares te trasladas, cuánto tiempo quieres dedicar al trayecto y tu presupuesto. De ahí sale una primera lista de zonas para recorrer."
  ],
  [
    "¿Qué pasa si quiero vender para comprar otra vivienda?",
    "Primero revisamos cuánto necesitas recuperar de la venta y en qué fecha. Después coordinamos las visitas, las ofertas y los plazos de entrega de ambas viviendas."
  ]
];

export const areas=["Álvaro Obregón","Azcapotzalco","Benito Juárez","Coyoacán","Cuajimalpa","Cuauhtémoc","Gustavo A. Madero","Iztacalco","Iztapalapa","La Magdalena Contreras","Miguel Hidalgo","Milpa Alta","Tláhuac","Tlalpan","Venustiano Carranza","Xochimilco","Naucalpan","Huixquilucan","Tlalnepantla","Atizapán de Zaragoza","Metepec","Toluca"];

export const zones=[
  [
    "Benito Juárez · Del Valle, Nápoles y Mixcoac",
    "Compara el camino a la escuela o al trabajo desde cada puerta. Revisa el acceso al estacionamiento y si debes mover otro coche para salir."
  ],
  [
    "Cuauhtémoc · Roma Norte y Condesa",
    "Visita en jueves por la noche y en domingo por la mañana. Escucha el ruido desde la recámara y pregunta por las reglas de convivencia."
  ],
  [
    "Miguel Hidalgo · Escandón y Anzures",
    "Si buscas un local, cuenta cuántas personas pasan frente al escaparate durante dos horarios clave. Para vivienda, prueba el cruce de las avenidas de tu ruta."
  ],
  [
    "Coyoacán · Del Carmen y Santa Catarina",
    "Recorre a pie la distancia al mercado y al transporte. Si buscas casa, pregunta cuándo se revisaron por última vez las instalaciones y la impermeabilización."
  ]
];
