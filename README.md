# Portafolio personal — Juan Camilo Muñoz

Sitio estático de una sola página para presentar el perfil, la formación, las
habilidades y los proyectos de Juan Camilo Muñoz (aprendiz SENA · ADSO).

No requiere instalación, compilación ni dependencias locales: HTML, CSS y
JavaScript puros, más una imagen y sus versiones optimizadas.

## Estructura

```
pagina-web-personal/
├── index.html            Estructura y contenido de la página
├── estilos.css           Sistema de diseño, componentes y responsive
├── script.js             Navegación, ScrollSpy, animaciones y copiar correo
├── imagenes/
│   ├── camilo.png        Retrato original (se conserva como fuente)
│   ├── camilo-*.webp     Retrato optimizado (420 / 630 / 840 px)
│   ├── camilo-*.jpg      Respaldo para navegadores sin WebP
│   ├── favicon.svg       Icono del sitio
│   ├── apple-touch-icon.png
│   └── og-cover.png      Portada para compartir en redes (1200 × 630)
├── robots.txt
├── sitemap.xml
└── ANALISIS-PROYECTO.txt Análisis del estado anterior al rediseño
```

## Ver el sitio en local

Desde la carpeta del proyecto:

```bash
python3 -m http.server 8000
```

Abrir `http://localhost:8000/`. No abras `index.html` con `file://` si quieres
probar el copiado al portapapeles, porque el navegador lo bloquea fuera de
contextos seguros (`localhost` sí se considera seguro).

## Sistema de diseño

- **Color:** noir cálido (`#0a0a0b`), papel (`#f4efe6`) y bermellón (`#ff6b3d`).
- **Tipografía:** Fraunces para títulos, Manrope para texto y mono del sistema
  para etiquetas técnicas. Solo se descargan las dos primeras desde Google Fonts.
- **Tokens:** todos los colores, fuentes, radios y medidas están en `:root`
  (`estilos.css`), así que cambiar la identidad es cuestión de editar variables.
- **Componentes:** botones, etiquetas, secciones, tarjetas, timeline y contacto
  comparten las mismas reglas y estados de foco.

## Funcionalidades

- Navegación fija con enlace activo según la sección visible (ScrollSpy).
- Menú móvil accesible: bloqueo de scroll, foco contenido, cierre con `Escape`,
  clic fuera o al navegar, y restauración del foco.
- Barra de progreso de lectura y botón para volver arriba.
- Animaciones de aparición al hacer scroll, desactivadas si el usuario prefiere
  movimiento reducido.
- Copiado del correo al portapapeles con confirmación y fallback.
- Año automático en el hero y el pie de página.

## Accesibilidad y SEO

- HTML válido, jerarquía de encabezados correcta, enlace para saltar al
  contenido, `:focus-visible`, etiquetas ARIA y textos alternativos.
- `prefers-reduced-motion` respetado.
- Metadatos Open Graph/Twitter, `canonical`, favicon, `robots.txt`, `sitemap.xml`
  y datos estructurados `ProfilePage`/`Person`.
- Comprobado con axe-core: 0 violaciones WCAG 2.1 A/AA en la versión actual.

## Rendimiento

- El retrato original pesa ~829 KB; las versiones servidas pesan entre 12 y 58 KB.
- Se usa `<picture>` con WebP + JPEG de respaldo, `srcset`, `sizes`,
  `fetchpriority="high"` y precarga de la imagen principal.
- Sin frameworks ni librerías externas de JavaScript.

## Publicación

El repositorio apunta a `https://github.com/hking04/pagina-web-personal` y el
sitio se sirve con GitHub Pages en
`https://hking04.github.io/pagina-web-personal/`. Los cambios de este proyecto
no se publican automáticamente: requieren `git add`, `commit` y `push`.

## Pendientes de contenido (no inventar)

- El botón del proyecto destacado apunta al perfil de GitHub porque el
  repositorio público del Planificador de Horarios no está disponible. Si existe,
  basta con cambiar el `href` en `index.html`.
- La trayectoria no tiene fechas porque no estaban en el contenido original.
- No se incluye CV descargable ni formulario de contacto; el correo está
  disponible mediante `mailto:` y copiado al portapapeles.
