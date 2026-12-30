# Mapa del código

Sitio estático de Infinito Inmobiliario para Almendra Nuñez. Trabajar desde esta raíz y conservar UTF-8.

| Necesidad | Fuente |
| --- | --- |
| Rutas, SEO, metadatos, sitemap y plantillas | scripts/build.mjs |
| Idiomas ES/EN, rutas alternas y traducciones | scripts/rutas.mjs, scripts/idiomas.mjs, scripts/en.json |
| Alcaldías y municipios de INEGI | scripts/municipios.mjs |
| Marca, iconos, WhatsApp, navegación y pie | scripts/marca.mjs, scripts/mensajes.mjs |
| Buscador, mapas de KW y consultas por propiedad | scripts/listados.mjs, scripts/encuadres.mjs, consultas.js, busqueda.js |
| Inventario autorizado y vigencia de las fichas | propiedades.json, scripts/catalogo.mjs, scripts/importar.mjs |
| Portada, servicios, contacto, zonas y preguntas | scripts/asesoria.mjs, scripts/contenido.mjs |
| Blog, artículos y guías | scripts/portal.mjs, scripts/articulos.mjs, scripts/contenido.mjs |
| Vistas de herramientas y diagnóstico | scripts/secciones.mjs |
| Valores publicados de UDI | udi-oficial.json, scripts/udi.mjs |
| Diseño, navegación y adaptación móvil | styles.css |
| Herramientas, lectura, animación e impresión | content.css, portal.css, motion.css |
| Alternativa sin JavaScript | fallback.css |
| Navegación, filtros y correo | site.js |
| Retrato, buscador, iconos y prospectos | scripts/consultas.mjs, consultas.js, consultas.css |
| Datos públicos de la oficina y Google | scripts/config.mjs |
| Avisos, consentimiento y medición | scripts/legal.mjs, privacy.js, privacy.css |
| Comprobaciones locales de rutas y metadatos | scripts/verificar.mjs |
| Simuladores, gráfica, ISR y diagnóstico | tools.js |
| Imágenes y tipografía | assets/ |
| Publicación y pendientes | README.md, CNAME, .nojekyll |

## Flujo

- Modificar HTML en sus generadores. Ejecutar `node scripts/build.mjs` y `node scripts/verificar.mjs` desde la raíz y revisar los resultados antes de publicar.
- Revisar textos de plantillas en ambos idiomas con `node scripts/build.mjs --mensajes`. Mantener también en inglés los estados interactivos. Las páginas de `en/` son archivos generados.
- CSS y JS independientes requieren subir la versión de caché en `scripts/build.mjs` si se quiere forzar su actualización al publicar.
- Mantener accesibles las rutas sin extensión y la redirección de `/asesora`. Conservar la identidad negra, blanca y roja y la fotografía principal proporcionada por el usuario.
- Buscar por selector o ruta antes de consultar archivos largos. Comprobar sintaxis con `node --check` y verificar los cambios visuales por HTTP en escritorio y móvil.
- Conservar la arquitectura estática sin dependencias nuevas innecesarias. No publicar sin solicitud.
- Preservar fuentes oficiales, fechas y avisos orientativos. No inventar inmuebles, testimonios, datos de contacto, tarifas, descuentos ni valores de UDI. La actualización de datos es manual y se documenta en README.md.
- Mantener este mapa breve y actualizado, sin registros de sesión.
