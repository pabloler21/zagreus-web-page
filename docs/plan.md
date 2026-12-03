# Plan de la página web del producto

Dec 3, 2026 · @pablo

Una landing estática en un repo propio, hecha con Astro y publicada gratis en Cloudflare Pages. Muestra qué hace la app, lleva al repositorio y a las descargas, y no permite usar el producto. Se construye en unas 3 semanas a ritmo part-time, cuando la app ya tenga algo que mostrar.

## Repos: uno para la app y otro para la web

Sí, dos repos. La app ya junta Python, Flutter, reglas y backend; sumarle la web mezcla todavía más cosas.

- **Stacks y deploys distintos.** La web es Astro y se publica en cada push; la app tiene su propio CI con evaluación y releases. Así no se pisan.
- **Issues más limpios.** Un cambio de diseño no aparece mezclado con bugs de detección, y quien contribuye a la app no tiene que entender la web.
- **Lo que se pierde:** que la web se actualice sola con la app. Se compensa así:
  1. En el build, la web lee la última release desde la API de GitHub y muestra la versión y el link al APK.
  2. Al publicar una release, un workflow del repo de la app dispara el rebuild de la web.
  3. La web lee los YAML de reglas del repo de la app para listar los ejercicios y errores que detecta. Así nunca promete más de lo que la app hace.
- **Alternativa válida:** una carpeta `/website` dentro del repo de la app, si preferís tener todo en un lugar. Es lo que hacen muchos proyectos open source con su documentación.

## Stack y costo

Cuesta US$ 0 al mes. Lo único opcional es un dominio propio más adelante.

| Capa                | Elección                                      | Por qué                                                           |
| ------------------- | --------------------------------------------- | ----------------------------------------------------------------- |
| Framework           | Astro                                         | Ya lo usaste en tu portfolio; genera HTML estático y carga rápido |
| Estilos             | Tailwind CSS                                  | Rápido para un diseño oscuro con pocos colores                    |
| Hosting             | Cloudflare Pages                              | Gratis, con HTTPS y deploy en cada push                           |
| Dominio             | Un subdominio de pablolerner.dev              | Gratis; un dominio propio queda para cuando haya usuarios         |
| Métricas de visitas | Cloudflare Web Analytics                      | Gratis y sin cookies, coherente con una app que no junta datos    |
| Demos               | Videos cortos en WebM/MP4 grabados con tu app | Muestran el esqueleto y los errores mejor que cualquier texto     |

## Contenido y diseño

Una sola página con siete secciones, en este orden. Cada una responde una pregunta que se hace quien llega.

1. **Inicio:** el nombre, una frase concreta de lo que hace (“cuenta tus reps y marca tus errores de técnica, todo en tu celular”), un video corto con el esqueleto encima y dos botones: Descargar y Ver en GitHub.
2. **Cómo funciona:** tres pasos. Filmás, la app analiza en el celular y ves los errores con sus recomendaciones.
3. **Qué detecta hoy:** los ejercicios y errores soportados, leídos de los YAML de reglas.
4. **Privacidad:** tu video no sale del celular, y el coach usa tu propia API key.
5. **Open source:** licencia Apache 2.0, link al repo y cómo contribuir.
6. **Descargas:** el APK desde GitHub Releases. Los botones oficiales de Google Play y App Store aparecen solo cuando la app esté publicada ahí; antes, un texto que diga “próximamente”.
7. **Pie de página:** “feedback de técnica, no consejo médico”, política de privacidad y licencia.

**Diseño de dioses griegos oscuros:**

- Fondo casi negro, dorado o bronce para los acentos y mármol gris para texturas.
- Una tipografía con serifa de inspiración clásica para los títulos y una sans legible para el texto.
- Ilustraciones propias o fotos de esculturas y vasijas con licencia libre, como las de dominio público de museos. Nada tomado de juegos como Hades: son obras con copyright.
- El esqueleto que dibuja la app, en dorado sobre el video, funciona como elemento visual principal.

## Fases

La web arranca cuando la app termine la Fase 1b: antes no hay un video real para mostrar. Tiene que estar online antes de la primera release pública (Fase 3 de la app).

### W0 — Diseño (1 semana)

1. Moodboard, paleta, tipografías y logo.
2. Mockup de la página en celular y en desktop.

**Gate:** aprobás el mockup de las dos versiones sin cambios pendientes.

### W1 — Sitio mínimo online (1 semana)

1. Repo nuevo con Astro y Tailwind, con las siete secciones y textos reales.
2. Deploy a Cloudflare Pages en un subdominio de pablolerner.dev, con un deploy por cada push a `main`.
3. Video de demostración de la app, comprimido.

**Gate:** Lighthouse en celular con 90 o más en rendimiento y en accesibilidad, y la página se ve bien en tu Android.

### W2 — Conectada a la app (3 o 4 días)

1. En el build, versión y link al APK desde la última release de GitHub.
2. Lista de ejercicios y errores leída de los YAML de reglas.
3. Workflow en el repo de la app que reconstruye la web al publicar una release.

**Gate:** publicás una release de prueba y la web muestra la nueva versión sin que toques nada.

### W3 — Tiendas (junto con la Fase 5 de la app)

1. Política de privacidad y página de soporte; las tiendas las piden.
2. Botones oficiales de Google Play y App Store, con los links reales.

**Gate:** las dos fichas de tienda aprobadas y enlazadas desde la web.

## Pendientes y riesgos

- [ ] Definir el nombre final y confirmar que esté libre en GitHub, en Google Play y como dominio.
- [ ] Elegir el idioma de la web: inglés llega a más gente y español a tu público local. Se puede empezar en uno y sumar el otro con el soporte de idiomas de Astro.

* **Prometer de más:** la web solo muestra ejercicios y errores que están en los YAML de reglas, y nunca habla de “prevenir lesiones”.
* **Usar los botones de las tiendas antes de tiempo:** solo aparecen cuando la app esté publicada en cada una.
* **Imágenes con copyright:** solo propias o con licencia libre, guardadas con su fuente en el repo.
