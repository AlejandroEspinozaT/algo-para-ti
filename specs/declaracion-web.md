# Spec: Página de declaración ("Tengo algo para ti 💌")

## 1. Contexto
- La carpeta `Ñoñadas` está vacía: no hay repo, convenciones ni tests previos.
- Se busca una página web estática con slides que cuente la historia de la pareja con fotos animadas tipo polaroid y que termine con la pregunta "¿Quieres ser mi novia?".
- Se abre con un link, casi seguro desde el celular (WhatsApp), y se publica en **GitHub Pages**.
- Las fotos finales aún no están elegidas: se usan placeholders (dummies) y luego se reemplazan sin tocar el código.

## 2. Objetivo
Entregar una página mobile-first, sin build, con:
1. Pantalla de inicio.
2. Cuatro slides de historia, cada uno con título y fotos que aparecen como pop-ups animados.
3. Un slide con la pregunta y los botones Sí/No (el No se escapa).
4. Una pantalla de celebración al responder Sí.

Todo debe ser editable desde un único archivo de configuración.

### Guion de slides (textos aprobados, editables en `js/config.js`)
| # | Tipo | Texto | Fotos |
|---|---|---|---|
| 0 | Inicio | Líneas una por una: "Hola Ali 💕" → "Tengo algo que decirte…" → "Pero primero…" + botón "Toca para ver 💌" | — |
| 1 | Historia | Al principio no podía creer que nos volveríamos a encontrar… y mucho menos que aceptarías salir conmigo. | `assets/slides/1/` |
| 2 | Historia | No tenía ni idea de todo lo que vendría al conocerte un poquito más cada día. | `assets/slides/2/` |
| 3 | Historia | Y sin darme cuenta me fui quedando absorto en ti: perdido en tu mirada, en tu risa, en cada cosa que haces. | `assets/slides/3/` |
| 4 | Historia | Me tomó un tiempo decirlo, pero hoy estoy más seguro que nunca: me enamoré de ti. | `assets/slides/4/` |
| 5 | Pregunta | "Así que solo me queda una pregunta…" → (pausa ~1.5 s) → **¿Quieres ser mi novia?** + Sí / No | — |
| 6 | Final | Confeti + corazones + mensaje final (placeholder: "¡Sabía que dirías que sí! 💖") | opcional |

## 3. Criterios de aceptación (EARS)
**Navegación**
- CUANDO la página carga EL SISTEMA DEBE mostrar la pantalla de inicio sin botón "Atrás".
- CUANDO el usuario toca "Toca para abrir" EL SISTEMA DEBE pasar al slide 1 con una transición animada.
- CUANDO el usuario está en los slides 1–5 EL SISTEMA DEBE mostrar los botones "Atrás" y "Adelante" (en el slide 5 no hay "Adelante": la salida es responder).
- CUANDO el usuario pulsa "Adelante", la flecha derecha o desliza a la izquierda (swipe > 50 px) EL SISTEMA DEBE avanzar un slide. Atrás funciona igual en sentido contrario.
- CUANDO el usuario vuelve a un slide ya visto EL SISTEMA DEBE repetir la animación de entrada de sus fotos.
- CUANDO se muestra cualquier slide EL SISTEMA DEBE mostrar un indicador de progreso (puntos o corazones) con el slide actual resaltado.

**Fotos (pop-ups polaroid)**
- CUANDO entra un slide de historia EL SISTEMA DEBE mostrar primero el título y después cada foto en secuencia (~300 ms entre fotos), entrando con rebote (scale 0 → 1.1 → 1) y una rotación aleatoria entre −8° y 8°.
- CUANDO una foto tiene pie de foto en la config EL SISTEMA DEBE mostrarlo en el borde inferior blanco de la polaroid con letra manuscrita.
- CUANDO una imagen no carga EL SISTEMA DEBE mostrar un marco polaroid de relleno sin romper el layout.
- CUANDO el viewport mide ≤ 480 px de ancho EL SISTEMA DEBE acomodar las fotos sin scroll horizontal (apiladas o en abanico superpuesto).

**Pregunta**
- CUANDO entra el slide 5 EL SISTEMA DEBE mostrar la frase introductoria y, 1.5 s después, la pregunta y los botones.
- CUANDO el puntero se acerca al botón "No" (hover / `pointerenter`) o el usuario lo toca (`touchstart`) EL SISTEMA DEBE moverlo a una posición aleatoria dentro del viewport visible, sin que tape el "Sí".
- CUANDO el "No" se escapa EL SISTEMA DEBE agrandar el "Sí" un 15 % (tope 2.5×) y opcionalmente cambiar el texto del "No" ("¿Segura?", "Piénsalo bien 🥺", "Error 404"…).
- CUANDO el usuario toca "Sí" EL SISTEMA DEBE mostrar la pantalla final con confeti y corazones durante al menos 4 s, y el mensaje final.

**General**
- CUANDO la página se abre en Chrome Android o Safari iOS (últimas versiones) EL SISTEMA DEBE funcionar sin errores en consola.
- CUANDO el usuario tiene `prefers-reduced-motion` EL SISTEMA DEBE reducir las animaciones a fades simples.
- CUANDO se comparte el link en WhatsApp EL SISTEMA DEBE mostrar una vista previa neutra (título "Tengo algo para ti 💌" e imagen `og-image.jpg`) que no revele la pregunta.
- CUANDO se cambian las fotos en `assets/slides/N/` y su lista en `config.js` EL SISTEMA DEBE mostrarlas sin tocar más código.

## 4. Enfoque técnico
Sitio estático puro: HTML + CSS + JS vanilla, sin build ni dependencias de npm. Para el confeti se puede usar `canvas-confetti` desde CDN con versión fija (o una implementación propia pequeña).

```
Ñoñadas/
├── index.html              # estructura + meta OG + contenedor de slides
├── css/
│   └── styles.css          # tema polaroid, animaciones, responsive
├── js/
│   ├── config.js           # TEXTOS, fotos y pies de foto (único archivo a editar)
│   └── app.js              # render de slides, navegación, botón No, confeti
├── assets/
│   ├── slides/
│   │   ├── 1/  foto1.jpg foto2.jpg foto3.jpg   # dummies → finales
│   │   ├── 2/  ...
│   │   ├── 3/  ...
│   │   └── 4/  ...
│   ├── og-image.jpg        # vista previa neutra para WhatsApp
│   └── music.mp3           # opcional
├── README.md               # cómo cambiar fotos/textos y publicar
└── specs/declaracion-web.md
```

**`config.js` (forma esperada):**
```js
window.CONFIG = {
  intro: { title: "Tengo algo para ti…", button: "Toca para abrir 💌" },
  slides: [
    { title: "Al principio no podía creer…", photos: [
        { src: "assets/slides/1/foto1.jpg", caption: "" },
        { src: "assets/slides/1/foto2.jpg", caption: "" },
        { src: "assets/slides/1/foto3.jpg", caption: "" } ] },
    // … slides 2–4
  ],
  question: { lead: "Así que solo me queda una pregunta…", text: "¿Quieres ser mi novia?",
              yes: "Sí 💖", no: "No", noTexts: ["¿Segura?", "Piénsalo bien 🥺", "Error 404", "Ese botón no funciona 😇"] },
  final: { text: "¡Sabía que dirías que sí! 💖" },
  music: null // "assets/music.mp3" para activarla tras el toque inicial
};
```

**Dummies:** imágenes placeholder locales (generadas como SVG o JPG de color con el texto "Slide N · Foto M") dentro de cada carpeta, para no depender de servicios externos.

**Estilo:** fondo crema (#FFF8F0) con un degradado rosa suave; polaroids blancas con sombra; títulos con una fuente manuscrita de Google Fonts (p. ej. "Caveat" o "Dancing Script") y cuerpo en "Quicksand"; corazones flotando con CSS (`@keyframes`) detrás del contenido.

**Despliegue:** repo con nombre neutro (p. ej. `algo-para-ti`), rama `main` → Settings → Pages → "Deploy from branch" `main` / root. Link resultante: `https://<usuario>.github.io/algo-para-ti/`. Todas las rutas deben ser **relativas** para que funcionen bajo el subpath.

## 5. Tareas
- [x] 1. Crear la estructura de carpetas y `index.html` con meta viewport, meta OG neutras y la carga de fuentes/CSS/JS.
- [x] 2. Generar las fotos dummy (3 por carpeta en `assets/slides/1..4/`) y `og-image.jpg`.
- [x] 3. Escribir `config.js` con los textos aprobados y las rutas a los dummies.
- [x] 4. `app.js`: renderizar los slides desde la config y añadir navegación (botones, flechas, swipe) e indicador de progreso. *Verificar:* se recorre de 0 a 5 y de vuelta.
- [x] 5. `styles.css`: tema polaroid, animación pop-up escalonada con rotación aleatoria, transiciones entre slides, corazones de fondo y layout mobile. *Verificar:* a 375×812 sin scroll horizontal.
- [x] 6. Slide de pregunta: aparición diferida, botón "No" que se escapa (mouse y touch), "Sí" que crece y textos rotativos del "No". *Verificar:* en móvil emulado el "No" no se puede tocar y nunca sale de pantalla.
- [x] 7. Pantalla final con confeti y corazones, y `prefers-reduced-motion`.
- [x] 8. (Opcional) Música que arranca tras el toque inicial, con botón de mute.
- [x] 9. `README.md`: cómo reemplazar fotos y textos y cómo publicar en GitHub Pages.
- [x] 10. Probar en el navegador (desktop + emulación móvil) sin errores en consola.
- [ ] 11. Publicar en GitHub Pages (con el OK del usuario) y verificar el link real desde el celular.
- [x] 12. **Cuando el usuario pase las fotos finales:** copiarlas a `assets/slides/N/` en el orden indicado, comprimirlas (lado largo ≤ 1600 px, < 500 KB), actualizar `config.js`, borrar los dummies y republicar.

## 6. Estrategia de tests
Es una página estática sin lógica de negocio, así que la verificación es **manual y guiada en el navegador** (sin framework de tests):
- **Navegación:** recorrer de inicio a pregunta y de vuelta con botones, teclado y swipe emulado.
- **Responsive:** 375×812 (iPhone), 390×844, 768×1024 y desktop 1440. Sin scroll horizontal y fotos legibles.
- **Botón No:** escaparse 20 veces seguidas sin salir del viewport ni tapar el "Sí"; el "Sí" se detiene en 2.5×.
- **Casos borde:**
  - Slide con 1 foto y con 5 fotos.
  - Imagen faltante (se ve un marco de relleno).
  - Pie de foto vacío o muy largo (se trunca o hace wrap).
  - Rotación del celular a horizontal.
  - Doble toque rápido en "Adelante" (no se salta slides ni rompe la animación).
  - `prefers-reduced-motion` activado.
- **Consola:** cero errores en cada paso.
- **Deploy:** abrir el link de GitHub Pages en un celular real y revisar que la vista previa de WhatsApp sea neutra.

## 7. Riesgos y preguntas abiertas
- **Privacidad:** con GitHub Pages gratis el repo es público, así que las fotos quedan visibles para quien tenga el link o encuentre el repo. Alternativa si molesta: Netlify Drop (sin repo público).
- **Caché de la vista previa de WhatsApp:** si el link se comparte antes de tener `og-image.jpg`, WhatsApp guarda la vista previa vieja. Hay que compartirlo solo cuando todo esté listo.
- **Autoplay de música:** los navegadores móviles bloquean el audio sin interacción, por eso arranca tras el toque inicial.
- **Peso de las fotos:** las fotos del celular pesan 3–8 MB y con datos móviles cargarían lento. Por eso se comprimen en la tarea 12.
- **Abiertas:**
  - ¿Pies de foto concretos por foto (fecha, lugar, chiste interno)?
  - ¿Mensaje final personalizado?
  - ¿Música? ¿Cuál?
  - ¿Cuántas fotos por slide en la versión final?

## 8. Prompt de arranque
```
Rol: Eres un Frontend developer experto en HTML/CSS/JS vanilla y animaciones web mobile-first.

Contexto: Vamos a construir una página estática de declaración romántica ("¿Quieres ser mi novia?")
con slides narrativos, fotos tipo polaroid que aparecen como pop-ups animados y un final con botones
Sí/No (el No se escapa). Se publicará en GitHub Pages y se abrirá sobre todo desde el celular.

Lee primero: specs/declaracion-web.md (todo el archivo, en especial el guion de slides,
los criterios EARS y el enfoque técnico).

Tarea actual: Implementar las tareas 1 a 10 del spec. La 11 (publicar) solo con mi OK
explícito. La 12 cuando te pase las fotos finales.

Restricciones de stack:
- HTML + CSS + JS vanilla, sin build, sin npm, sin frameworks.
- Rutas relativas (debe funcionar bajo https://<usuario>.github.io/<repo>/).
- Textos, fotos y pies de foto SOLO en js/config.js.
- Fotos dummy locales en assets/slides/1..4/ (nada de servicios externos de placeholders).
- Librerías externas solo por CDN con versión fija (p. ej. canvas-confetti).

Reglas de trabajo:
- Muéstrame un plan corto antes de codificar.
- Avanza en pasos pequeños; después de cada tarea abre la página en el navegador (desktop y
  emulación móvil 375x812) y revisa la consola.
- No te salgas del alcance: sin backend, sin guardar respuestas, sin dominio propio.
- No hagas commit ni push sin que te lo pida.

Terminado cuando:
- Se cumplen todos los criterios EARS del spec.
- La navegación funciona con botones, flechas y swipe; el No es imposible de tocar en móvil.
- Cero errores en consola; sin scroll horizontal a 375 px.
- README.md explica cómo cambiar fotos/textos y publicar.
```
