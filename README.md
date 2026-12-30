# Infinito Inmobiliario

Sitio web de Almendra Nuñez para asesoría inmobiliaria en Ciudad de México y Estado de México. GitHub Pages publica la raíz de `main` en [infinitoinmobiliario.com](https://infinitoinmobiliario.com/) con HTTPS obligatorio.

## Mantenimiento

El sitio se genera con Node.js, sin instalar dependencias. `node scripts/build.mjs` escribe las 39 páginas en español y sus 39 versiones en inglés, la redirección de `/asesora`, el icono, robots.txt y sitemap.xml. Modifica los generadores, no los HTML generados. El mapa de fuentes está en [AGENTS.md](AGENTS.md).

Las páginas de servicio, las diez entradas del blog y las seis guías tienen rutas propias, metadatos, imágenes y enlaces internos. El encabezado y el pie se generan en `scripts/marca.mjs`. Las hojas de estilo comparten variables de tipografía, color, ancho y espaciado. `motion.css` incluye impresión y las preferencias de movimiento reducido.

Antes de publicar, ejecuta `node --check` para los scripts modificados, `node scripts/build.mjs`, `node scripts/verificar.mjs` y `git diff --check`. Prueba el sitio con un servidor que resuelva `/ruta` como `/ruta.html`. Verifica el ancho móvil, el teclado, los filtros, WhatsApp y los casos válidos e inválidos de las calculadoras. Al publicar, comprueba el estado del despliegue en GitHub Pages y las rutas HTTPS.

## Idiomas y cobertura

El idioma predeterminado es español de México. La versión inglesa se sirve desde [/en/](https://infinitoinmobiliario.com/en/). Cada página tiene su URL canónica, enlaces `hreflang` recíprocos y un botón ES/EN en el encabezado. El botón enlaza a la misma sección en el otro idioma.

- En `scripts/rutas.mjs` registra la ruta inglesa de cada nueva página. Usa el identificador español para identificarla en ambos idiomas.
- Si cambia una plantilla, `node scripts/build.mjs --mensajes` muestra las traducciones que faltan sin escribir páginas. Actualiza `scripts/en.json` con los textos completos. La compilación valida las entradas que faltan o dejaron de usarse.
- Traduce también los estados interactivos en `site.js`, `consultas.js`, `privacy.js` y `tools.js`. Verifica el texto de los borradores con las cuatro operaciones. Los mensajes de enlaces fijos se editan en `scripts/mensajes.mjs`.
- `scripts/municipios.mjs` incluye nombres y claves de las [16 alcaldías de CDMX](https://gaia.inegi.org.mx/wscatgeo/v2/mgem/09) y los [125 municipios del Estado de México](https://gaia.inegi.org.mx/wscatgeo/v2/mgem/15) del INEGI. Los nombres se ordenan localmente y se pueden buscar sin acentos. El catálogo se actualiza manualmente.

## Contacto y datos

El botón de WhatsApp apunta al **+52 56 3072 0715**. En la portada y en `/propiedades`, el buscador prepara una consulta por operación, zona e importe. El importe es mensual para rentas y opcional en «Vender mi propiedad» y «Poner en renta mi propiedad». En el buscador, el formulario y el diagnóstico de compra, el importe empieza vacío y se expresa en MXN, USD o EUR. El selector conserva la cifra escrita, sin conversión de divisas. Las calculadoras de hipoteca, escrituración e ISR utilizan pesos mexicanos. Las calculadoras permiten revisar un resumen editable antes de abrir WhatsApp. La página de contacto ofrece también un borrador por correo.

El sitio no recibe solicitudes en un servidor propio. Las simulaciones se hacen en el navegador. Al elegir el enlace para continuar con otra herramienta, el precio pasa por `sessionStorage` en la misma pestaña. Solo se utiliza una vez y caduca para la lectura a los dos minutos. Los formularios no envían mensajes automáticamente.

### Mapas de propiedades

La portada y [Propiedades](https://infinitoinmobiliario.com/propiedades#listados) enlazan a los mapas de venta y renta de Almendra en Keller Williams. Sin JavaScript funcionan los dos enlaces originales. Las imágenes son ilustrativas. Las fichas, los precios y la disponibilidad se consultan en KW. No se importa inventario ni se publican testimonios.

- Edita los enlaces en `scripts/listados.mjs`. El acceso de Tlalpan en `/zonas` usa la búsqueda de la localidad compartida por Almendra. El selector de alcaldías usa el límite municipal de Tlalpan que distingue KW.
- La lista de zonas es común al buscador y al mapa. Una zona elegida en el buscador se refleja en los mapas. Los cambios hechos en los mapas no alteran el borrador de WhatsApp. Solo al abrir un enlace se comunican a KW el encuadre y los filtros de ubicación, tipo, recámaras y baños. El presupuesto se ajusta directamente en KW.
- En `boundaries` solo se registran identificadores elegidos como municipios o alcaldías en el portal público de KW y revisados geográficamente. Para ampliar la cobertura, verifica la categoría, el contorno y la ubicación al abrir el enlace de nuevo. Un nombre puede corresponder a varios estados. Mantén intactos los segmentos que devuelve KW.
- `scripts/encuadres.mjs` contiene los extremos norte, este, sur y oeste por `cvegeo` del Marco Geoestadístico del INEGI de diciembre de 2025. Para actualizarlos usa los polígonos de [Ciudad de México](https://gaia.inegi.org.mx/wscatgeo/v2/geo/mgem/09) y [Estado de México](https://gaia.inegi.org.mx/wscatgeo/v2/geo/mgem/15). Usa los máximos de latitud y longitud redondeados hacia arriba y los mínimos hacia abajo a cinco decimales. Sin identificador confirmado se muestra el encuadre con una advertencia de resultados cercanos.
- Comprueba en ambos idiomas que «Limpiar filtros» recupere los enlaces originales y que KW conserve los filtros al volver a abrirlos. Enlaces de ejemplo para [venta en Tlalpan](https://infinitoinmobiliario.com/zonas#zonas) y [mapas en inglés](https://infinitoinmobiliario.com/en/properties#listados).

## Formulario y privacidad

El enlace público para compartir es [infinitoinmobiliario.com/formulario](https://infinitoinmobiliario.com/formulario). Admite `?operacion=comprar`, `?operacion=rentar`, `?operacion=vender` o `?operacion=poner-en-renta`. La [versión inglesa](https://infinitoinmobiliario.com/en/inquiry) acepta `?operation=buy`, `?operation=rent`, `?operation=sell` o `?operation=rent-out`. Ambas admiten `currency=MXN`, `currency=USD` o `currency=EUR`. Al alternar el idioma se conservan la operación y la divisa. En la misma pestaña, `infinito:idioma` en `sessionStorage` transfiere las claves INEGI, los filtros de mapa y el importe válido durante un máximo de un minuto para la lectura. La página de destino retira la clave y valida la ruta y la fecha. Los nombres, mensajes, ubicaciones de texto libre y permisos quedan fuera del traspaso. El enlace que se copia y los QR de [español](assets/formulario-qr.png) e [inglés](assets/inquiry-qr.png) usan la URL canónica correspondiente. Si cambia el dominio o la ruta, regenera el QR. El visitante decide si envía el mensaje desde su WhatsApp o correo. No existe una bandeja de prospectos en el sitio y no se recopilan formularios abandonados.

La responsable y el domicilio se configuran en `scripts/config.mjs`. Se utilizó el despacho 201 indicado por el [aviso de KW Premier](https://kwpremiermx.kw.com/aviso-de-privacidad) para solicitudes y quejas. El contacto de la asesoría se distingue del de la oficina. Revisa con la responsable y su asesor jurídico que el tratamiento real de los mensajes, el domicilio de atención y los plazos operativos sean consistentes con el [aviso del sitio](https://infinitoinmobiliario.com/aviso-de-privacidad) y la [ley mexicana](https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPDPPP.pdf). Antes de publicar ofertas o contratar servicios, valida los datos del proveedor, el modelo de contrato que corresponda, su registro ante PROFECO, precios, comisiones y obligaciones aplicables de la [NOM-247-SE-2021](https://sidof.segob.gob.mx/notas/docFuente/5646251). El sitio no adjudica un número de registro sin documentación.

## Google

Los dos identificadores de Google que admite `scripts/config.mjs` son públicos. No guardes credenciales ni claves privadas en el repositorio.

1. En [Search Console](https://support.google.com/webmasters/answer/9008080?hl=es), utiliza la cuenta autorizada y la propiedad con prefijo `https://infinitoinmobiliario.com/`. Para verificar con etiqueta HTML copia solo el valor de `content` en `google.siteVerification`. Regenera, verifica y publica. Confirma la propiedad en Google y envía [sitemap.xml](https://infinitoinmobiliario.com/sitemap.xml). Mantén la etiqueta publicada.
2. En una cuenta propia de Infinito crea un [flujo web de GA4](https://support.google.com/analytics/answer/14183469?hl=es) con moneda MXN y zona horaria de Ciudad de México. Desactiva la [medición mejorada](https://support.google.com/analytics/answer/9216061?hl=es), incluidas interacciones de formularios y enlaces salientes. Evita la recopilación de datos proporcionados por usuarios y las funciones publicitarias. Copia solo el identificador `G-…` en `google.measurementId`. Regenera, verifica y publica.
3. Sin ID no se carga Google Analytics ni se pide una decisión innecesaria. Cuando esté configurado, revisa con una sesión limpia que no se solicite la etiqueta antes de aceptar, que rechazar funcione y que puedas revocar desde el pie de página. Prueba en Tiempo real los eventos `page_view` y `contact_click`. Este último indica una acción de contacto, sin confirmar la entrega de mensajes. Sus únicos atributos específicos son `method` y `contact_source`. Evita cualquier [dato personal en Analytics](https://support.google.com/analytics/answer/6366371?hl=es).
4. La decisión se conserva 180 días en el navegador. Si cambia la finalidad del tratamiento, revisa el aviso, su fecha y la versión en `privacy.js` para volver a solicitar el permiso correspondiente. Si cambias de flujo, la decisión anterior deja de ser válida.

## Herramientas

- El simulador hipotecario usa mensualidades fijas de capital e intereses y muestra el saldo al final de cada año. No incluye seguros, comisiones ni escrituración.
- La estimación de escrituración en CDMX usa un porcentaje de ejemplo editable. Para Jornada Notarial se necesitan la base elegible y la reducción confirmada por la notaría. `tarifas-cdmx-2026.json` sigue reservado para tarifas oficiales verificadas y no interviene en el cálculo.
- La orientación sobre ISR compara un precio con la referencia del [artículo 93 de la Ley del ISR](https://www.diputados.gob.mx/LeyesBiblio/pdf/LISR.pdf#page=119). El resultado no determina el impuesto ni acredita una exención.
- `node scripts/udi.mjs` consulta manualmente el [SIE de Banxico](https://www.banxico.org.mx/tipcamb/llenarInflacionAction.do) y valida la continuidad de las fechas antes de reemplazar `udi-oficial.json`. Revisa fechas e importes y vuelve a generar con `node scripts/build.mjs`. Solo se muestra el importe oficial para la fecha exacta seleccionada. Si falta, el visitante puede capturar el valor o continuar sin la equivalencia en pesos.
- El diagnóstico ofrece tres rutas y adapta las recomendaciones a las respuestas. No sustituye una valuación, una aprobación de crédito o una opinión jurídica.

## Recursos gráficos

El retrato de Almendra se publica en WebP de 480, 840 y 1440 píxeles de ancho. La portada utiliza la imagen original proporcionada por el cliente, con una versión adaptada para móvil. Los interiores reutilizan parte del material editorial de Confort 4 y fotografías de Unsplash de [cafetería](https://unsplash.com/photos/ZZxmc66SjfM), [avenida](https://unsplash.com/photos/DegQnHS1tk0), [edificio](https://unsplash.com/photos/HZtCiuz9QCo) y [cocina](https://unsplash.com/photos/8XoRVYP9R6Y). DM Sans se aloja en el sitio junto a su licencia.
