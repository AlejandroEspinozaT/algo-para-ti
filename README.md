# Tengo algo para ti 💌

Página estática (HTML + CSS + JS, sin build) con slides de historia, fotos tipo polaroid animadas y la gran pregunta al final.

## Estructura
```
index.html          → página
css/styles.css      → estilos y animaciones
js/config.js        → ✏️ TEXTOS, FOTOS Y PIES DE FOTO (lo único que editas)
js/app.js           → lógica (navegación, botón No que huye, confeti)
assets/slides/1..4/ → fotos de cada slide (ahora son dummies)
assets/og-image.jpg → vista previa neutra al compartir el link
specs/              → planeación
```

## Cambiar fotos
1. Copia tus fotos a `assets/slides/1/`, `2/`, `3/` y `4/` (una carpeta por slide, en el orden en que quieres que salgan).
2. Comprímelas antes (lado largo ≤ 1600 px, < 500 KB). Por ejemplo con https://squoosh.app.
3. En `js/config.js` ajusta `src` (y `caption`, si quieres pie de foto) de cada foto. Cada slide admite de 1 a 5 fotos.
4. Borra los dummies que ya no uses.

## Cambiar textos
Todo está en `js/config.js`: `intro`, `slides[].title`, `question` (incluidos los textos que va mostrando el botón No) y `final`.

**Música (opcional):** pon un `assets/music.mp3` y en `config.js` cambia `music: null` por `music: "assets/music.mp3"`. Empieza a sonar al tocar "Toca para abrir".

## Probar en local
```powershell
python -m http.server 8080
```
Abre http://localhost:8080. Para verlo como celular, usa las DevTools del navegador (Ctrl+Shift+M).

## Publicar en GitHub Pages
1. Crea un repo en GitHub con nombre **neutro** (por ejemplo `algo-para-ti`), para que el link no revele la sorpresa.
2. Sube el contenido de esta carpeta:
   ```powershell
   git init; git add .; git commit -m "Primera versión"; git branch -M main
   git remote add origin https://github.com/<usuario>/algo-para-ti.git; git push -u origin main
   ```
3. En el repo ve a **Settings → Pages → Build and deployment → Deploy from a branch**, elige `main` / `(root)` y guarda.
4. En 1–2 minutos queda en `https://<usuario>.github.io/algo-para-ti/`.

> ⚠️ Con GitHub Pages gratis el repo es público y las fotos se pueden ver. Si prefieres que no, usa Netlify Drop (https://app.netlify.com/drop) y arrastra esta carpeta.
>
> ⚠️ Comparte el link por WhatsApp solo cuando ya tenga las fotos finales: WhatsApp guarda en caché la primera vista previa que genera.
