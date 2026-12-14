# lacedev.com — notas para trabajar en este repo

Web de Lace, el negocio de Rubén (webs y automatizaciones para empresas y negocios de todo tipo; dic 2026: no presentarlo como «de barrio», para atraer clientes de más presupuesto). HTML estático publicado con GitHub Pages en el dominio lacedev.com (`CNAME`).

## Estructura
- Páginas: `index.html`, `webs.html`, `automatizaciones.html`, `trabajos.html`, `quienes-somos.html`, `contacto.html`. Cabecera y pie están repetidos en cada página: un cambio de menú o pie va en todas.
- `style.css` y `site.js` compartidos. Al cambiarlos, subir el `?v=N` de sus enlaces en todas las páginas para saltar la caché (`style.css` va por `v=17`, `site.js` por `v=13`).
- `aviso-legal.html`, `privacidad.html`, `cookies.html`: páginas legales (LSSI/RGPD), enlazadas en el pie de todas las páginas (clase `.legal-foot-links`). El NIF y el domicilio del titular están marcados como pendientes (clase `.pending`) hasta que Rubén los facilite — no inventar esos datos.
- Paleta: blanco y negro (`#fff`, `#0a0a0a`, grises); el único color son las webs de clientes y sus fotos. Logo: cordón en un trazo (`.brand-mark`) + «lace» en Archivo. Tipografías Instrument Serif (titulares, segunda parte en cursiva con <em>), Archivo y Space Mono.

## Contenido decidido por Rubén
- `trabajos.html`: un bloque por cliente real, con su web en directo dentro de un móvil. Es un carrusel horizontal de móviles (`.work-rail`, una `.work-slide` por cliente): El Quilombo, La Parada de Hoyo y La Campana Asador. Cada cliente nuevo que cierre se añade como otra `.work-slide`.
- Portada (dic 2026): sigue el orden de riverostudio.es (Rubén dice que les han dado permiso): animación de entrada `.intro` (una vez por sesión) → `.uni` (titular y 6 círculos para elegir por dónde entrar, con iconos animados SVG propios `.oi`, sin fotos) → `.que` (Qué hacemos) → `.wk-sec` (carrusel curvo `[data-arc]` de webs de clientes, se pasa solo) → resto de secciones. Textos e imágenes propios. Menú: botón redondo que abre lista a pantalla completa (`.menu-list`) en todas las páginas.
- Sin «muestra gratis»: no ofrecer muestra ni «lo ves antes de pagar» en la web de Lace; CTA «Hablemos». No inventar reseñas ni estrellas.
- El ejemplo de la web en portada, en «Así quedan las webs» y en `webs.html#en-directo` es El Quilombo (antes El Mirador, ya retirado).
- El móvil de muestra simula una pantalla de 430 px (`.phone-view iframe { width: 430px }` y `view.clientWidth / 430` en `site.js`), para que los botones de las webs de clientes salgan en línea.
- Precios (14 dic 2026, decisión de Rubén): Web 350 €, Web + WhatsApp 450 €, A medida desde 750 €; pago único en 2 mitades, sin cuota mensual, precios sin IVA. Están en `webs.html`.
- `webs.html` sigue la estructura de la página de webs de riverostudio.es (con textos propios): `webs.css` + `webs.js` (se carga después de `ui.js`). No pasa por `build_dark.py`. La estantería `.pw-rack` lleva un lomo `.web-pick` por cliente real; cada cliente nuevo añade el suyo. No prometer 3 diseños en 3 días, panel/métricas, reseñas o Instagram en vivo ni tienda online: Rubén no lo ha confirmado.
- El botón flotante (`#waFloat`) es solo el icono de WhatsApp (de Simple Icons), sin texto.
- Contacto público de Lace: solo el WhatsApp 614 44 38 90. Nunca el número personal de Rubén.
- El chat de la portada usa el proxy de Cloudflare `lace-chat-proxy`; nunca poner claves de API en el código.

- `auditoria.html` + `auditoria.js`: auditoría gratis de 7 preguntas (la primera es el tipo de negocio y adapta el resto). Todo se calcula en el navegador, no se guarda nada; al final da nota /100, 3 áreas, 3 prioridades con «Hazlo tú» y «O te lo hacemos», plan de 7 días y botón que manda el resultado al WhatsApp de Lace. Enlazada en el menú, el pie y un bloque de la portada (`#auditoria`). Estilos al final de `style.css` (prefijo `.aud-`).

- Carrusel curvo (`[data-arc]`, en portada y trabajos): capturas en `img/trabajos/*.webp` (840×564), solo de clientes reales. Cada cliente nuevo añade sus tarjetas en las dos páginas .

## Idioma y modo noche
- `ui.js` (botones ES/EN y día/noche) y `dark.css` son generados: no editarlos a mano.
- Tras cambiar `style.css`: `python3 tools/build_dark.py` y subir `?v=` de `dark.css`.
- Tras cambiar textos: actualizar `tools/strings.json` + `tools/en.txt` (o `tools/extra.json` para textos de JS) y `python3 tools/build_i18n.py`. Las páginas legales van solo en español.

## Publicar
Push a `main`; GitHub Pages tarda 1-2 min y puede servir la versión anterior hasta 10 min por caché.
