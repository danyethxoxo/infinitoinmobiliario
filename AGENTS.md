# Mapa del código

Sitio estático de Infinito Inmobiliario / Almendra Núñez. Trabajar desde esta raíz, conservar UTF-8 y consultar solo archivos relacionados con la petición.

| Necesidad | Fuente |
| --- | --- |
| Páginas base, navegación, encabezado, pie y metadatos | scripts/build.mjs |
| Secciones adicionales, FAQ, diagnósticos y guías | scripts/enrich.mjs |
| Diseño base y móvil | styles.css |
| Animaciones | motion.css |
| Estilos de contenido y herramientas | content.css |
| Menú, introducción, revelado y scroll | site.js |
| ISR, consulta UDI, FAQ y orientación | tools.js |
| Datos fiscales y UDI | tarifas-cdmx-2026.json, udi-oficial.json |
| Recursos gráficos | assets/ |
| Contexto y pendientes | README.md |
| Dominio y configuración estática | CNAME, .nojekyll |

## Páginas

Principales: index.html, conoceme.html, propiedades.html, necesitas.html, herramientas.html, contacto.html.
Guías: guia-*.html, generadas por enrich.mjs.
Redirecciones: comprar.html, vender.html y rentar.html hacia secciones de necesitas.html; asesora.html hacia conoceme.html.

## Flujo y ahorro de contexto

- Modificar HTML en sus generadores; los resultados se sobrescriben.
- Ejecutar `node scripts/build.mjs` desde la raíz al cambiar fuentes HTML. Ya importa enrich.mjs. No ejecutar enrich.mjs por separado: puede duplicar secciones.
- CSS, JS y JSON independientes no requieren regenerar HTML.
- Buscar antes de leer: `rg -n 'patrón' scripts/build.mjs scripts/enrich.mjs` o `rg -n 'selector' site.js tools.js`.
- Para HTML en PowerShell: `rg -n -g '*.html' 'patrón' .`.
- Evitar inventarios repetidos y volcar archivos completos: HTML y CSS tienen líneas largas. Extraer fragmentos alrededor de coincidencias.
- Verificar únicamente lo afectado: sintaxis con `node --check archivo.js`; escritorio y móvil para cambios visuales; HTTP local para fetch de JSON.
- No introducir frameworks, dependencias, auditorías o pruebas ajenas a la petición sin necesidad.
- Comprobar si hay repositorio antes de usar Git; no publicar sin solicitud.
- Mantener este mapa breve y actualizado, sin registros de sesión.

Consultar README.md para pendientes del catálogo, contacto e indexación. No inventar propiedades, testimonios, teléfonos, tarifas ni valores UDI. Conservar fuentes y fechas oficiales y el carácter orientativo de los diagnósticos.

Portada: assets/home-infinito.jpg (imagen proporcionada por el usuario). Dirección visual: fotografía amplia, fondos claros y arena, secciones separadas y acento verde. styles.css define el sistema; content.css adapta formularios y guías.

Actualizaci?n: scripts/marca.mjs genera la portada, servicios, contacto y SEO. Comprar, vender y rentar ya son p?ginas propias. Solo asesora.html redirige.
