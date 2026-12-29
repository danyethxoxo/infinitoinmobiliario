# Infinito Inmobiliario

Sitio web de Almendra Núñez para asesoría inmobiliaria en Ciudad de México y Estado de México. GitHub Pages publica la raíz de `main` en [infinitoinmobiliario.com](https://infinitoinmobiliario.com/) con HTTPS obligatorio.

## Mantenimiento

El sitio se genera con Node.js, sin instalar dependencias. `node scripts/build.mjs` escribe las 35 páginas públicas, la redirección de `/asesora`, el icono, robots.txt y sitemap.xml. Modifica los generadores, no los HTML generados. El mapa de fuentes está en [AGENTS.md](AGENTS.md).

Las páginas de servicio, las diez entradas del blog y las seis guías tienen rutas propias, metadatos, imágenes y enlaces internos. El encabezado y el pie se generan en `scripts/marca.mjs`. Las hojas de estilo comparten variables de tipografía, color, ancho y espaciado. `motion.css` incluye impresión y las preferencias de movimiento reducido.

Antes de publicar, ejecuta `node --check site.js`, `node --check tools.js`, `node scripts/build.mjs` y `git diff --check`. Prueba el sitio con un servidor que resuelva `/ruta` como `/ruta.html`. Verifica el ancho móvil, el teclado, los filtros, WhatsApp y los casos válidos e inválidos de las calculadoras. Al publicar, comprueba el estado del despliegue en GitHub Pages y las rutas HTTPS.

## Contacto y datos

El botón de WhatsApp apunta al **+52 56 3072 0715**. El buscador prepara una consulta por operación, zona y presupuesto. Las calculadoras permiten revisar un resumen editable antes de abrir WhatsApp. La página de contacto ofrece también un borrador por correo.

El sitio no recibe solicitudes en un servidor propio. Las simulaciones se hacen en el navegador. Al elegir el enlace para continuar con otra herramienta, el precio pasa por `sessionStorage` en la misma pestaña. Solo se utiliza una vez y caduca para la lectura a los dos minutos. Los formularios no envían mensajes automáticamente.

No hay inventario ni testimonios publicados. Las fotografías son ilustrativas. Para habilitar fichas reales hace falta la fuente autorizada de inmuebles y los permisos correspondientes.

## Herramientas

- El simulador hipotecario usa mensualidades fijas de capital e intereses y muestra el saldo al final de cada año. No incluye seguros, comisiones ni escrituración.
- La estimación de escrituración en CDMX usa un porcentaje de ejemplo editable. Para Jornada Notarial se necesitan la base elegible y la reducción confirmada por la notaría. `tarifas-cdmx-2026.json` sigue reservado para tarifas oficiales verificadas y no interviene en el cálculo.
- La orientación sobre ISR compara un precio con la referencia del [artículo 93 de la Ley del ISR](https://www.diputados.gob.mx/LeyesBiblio/pdf/LISR.pdf#page=119). El resultado no determina el impuesto ni acredita una exención.
- `node scripts/udi.mjs` consulta manualmente el [SIE de Banxico](https://www.banxico.org.mx/tipcamb/llenarInflacionAction.do) y valida la continuidad de las fechas antes de reemplazar `udi-oficial.json`. Revisa fechas e importes y vuelve a generar con `node scripts/build.mjs`. Solo se muestra el importe oficial para la fecha exacta seleccionada. Si falta, el visitante puede capturar el valor o continuar sin la equivalencia en pesos.
- El diagnóstico ofrece tres rutas y adapta las recomendaciones a las respuestas. No sustituye una valuación, una aprobación de crédito o una opinión jurídica.

## Recursos gráficos

La portada utiliza la imagen original proporcionada por el cliente, con una versión adaptada para móvil. Los interiores reutilizan parte del material editorial de Confort 4 y fotografías de Unsplash de [cafetería](https://unsplash.com/photos/ZZxmc66SjfM), [avenida](https://unsplash.com/photos/DegQnHS1tk0), [edificio](https://unsplash.com/photos/HZtCiuz9QCo) y [cocina](https://unsplash.com/photos/8XoRVYP9R6Y). DM Sans se aloja en el sitio junto a su licencia.
