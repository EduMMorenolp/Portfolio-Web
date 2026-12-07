# Portfolio Web Personal — Eduardo M Moreno

Portafolio web estático de **Eduardo M Moreno** (Desarrollador Backend & Full Stack), construido con HTML, CSS y JavaScript vanilla y soporte bilingüe (Español / Inglés).

## Demo en línea

[Ver página web](https://edummorenolp.github.io/LandingPageSimple/)

## Características

- **Soporte multi-idioma (ES / EN)**: Contenido unificado en `json/es.json` y `json/en.json` con persistencia en `localStorage` y detección automática inicial del navegador.
- **Modo Oscuro / Claro**: Cambio de tema con persistencia en `localStorage` y soporte de `prefers-color-scheme`.
- **Secciones**:
  - **Inicio**: Presentación, acceso directo al CV y tarjeta de perfil interactiva con efecto flip.
  - **Habilidades**: Bento grid con tecnologías Backend, Frontend, Herramientas con etiquetas, Idiomas y leyenda de niveles.
  - **Experiencia & Educación**: Timeline interactivo con botón de flecha en el título para alternar entre **Experiencia Laboral** y **Educación**.
  - **Proyectos**: Grid responsive con filtros por categoría (`Todos`, `Backend`, `Frontend`) y enlaces a código y demos.
  - **Contacto**: Enlace de correo con revelado y botón de copia rápida al portapapeles, Linktree y formulario AJAX vía FormSubmit.
- **SEO & Rendimiento**: Metadatos Open Graph / Twitter Cards, favicon SVG inline e imágenes optimizadas.

## Estructura del Proyecto

```text
Portfolio-Web/
├── css/
│   ├── animations.css
│   ├── footer.css
│   ├── global.css
│   ├── header.css
│   └── main.css
├── img/
│   ├── iconos/
│   │   ├── MdiGithub.svg
│   │   └── MdiLinkedin.svg
│   ├── EduMMorenoGhibli-510.jpg
│   └── FotoReal.jpg
├── js/
│   ├── form.js
│   ├── i18n.js
│   └── script.js
├── json/
│   ├── en.json
│   └── es.json
├── .gitignore
├── index.html
└── README.md
```

## Uso local

Al utilizar `fetch()` para cargar los archivos JSON de idioma, abrilo mediante cualquier servidor estático local (por ejemplo `npx serve .` o Live Server).
