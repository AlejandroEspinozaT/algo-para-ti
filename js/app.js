(function () {
  "use strict";

  const C = window.CONFIG;
  const stage = document.getElementById("stage");
  const controls = document.getElementById("controls");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const progress = document.getElementById("progress");
  const muteBtn = document.getElementById("muteBtn");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const TRANSITION_MS = 450;
  const PHOTO_STAGGER_MS = 300;
  const QUESTION_DELAY_MS = 1500;

  let current = 0;
  let locked = false;
  let questionTimer = null;
  let audio = null;

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  /* ---------- Construcción de slides ---------- */
  const slides = [];

  // 0. Intro
  {
    const s = el("section", "slide intro full");
    s.append(el("div", "envelope", "💌"));
    const LINE_GAP_MS = reducedMotion ? 300 : 1300;
    const lines = C.intro.lines || [C.intro.title];
    lines.forEach((text, i) => {
      const line = el(i === 0 ? "h1" : "p", i === 0 ? "slide-title intro-line" : "intro-line intro-sub", text);
      line.style.setProperty("--delay", `${300 + i * LINE_GAP_MS}ms`);
      s.append(line);
    });
    const btn = el("button", "cta intro-line", C.intro.button);
    btn.style.setProperty("--delay", `${300 + lines.length * LINE_GAP_MS}ms`);
    btn.type = "button";
    btn.addEventListener("click", () => { startMusic(); go(1); });
    s.append(btn);
    slides.push({ node: s, type: "intro" });
  }

  // 1..N. Historia
  C.slides.forEach((data, i) => {
    const s = el("section", "slide story");
    s.setAttribute("aria-label", `Momento ${i + 1}`);
    s.append(el("h2", "slide-title", data.title));
    const photos = el("div", "photos");
    photos.dataset.count = String(data.photos.length);
    data.photos.forEach((p, j) => {
      const fig = el("figure", "polaroid");
      const img = el("img");
      img.src = p.src;
      img.alt = p.caption || `Foto ${j + 1} del momento ${i + 1}`;
      img.loading = i === 0 ? "eager" : "lazy";
      img.decoding = "async";
      img.addEventListener("error", () => fig.classList.add("missing"));
      fig.append(img, el("div", "placeholder", "♡"), el("figcaption", null, p.caption || ""));
      photos.append(fig);
    });
    s.append(photos);
    slides.push({ node: s, type: "story" });
  });

  // Pregunta
  const yesBtn = el("button", "yes-btn", C.question.yes);
  const noBtn = el("button", "no-btn", C.question.no);
  const answers = el("div", "answers");
  {
    const s = el("section", "slide question");
    yesBtn.type = noBtn.type = "button";
    answers.append(yesBtn, noBtn);
    s.append(el("p", "lead", C.question.lead), el("h2", "ask reveal", C.question.text));
    answers.classList.add("reveal");
    s.append(answers);
    slides.push({ node: s, type: "question" });
  }

  // Final
  {
    const s = el("section", "slide final full");
    s.append(el("div", "big-heart", "💖"), el("h2", "slide-title", C.final.title), el("p", "final-text", C.final.text));
    slides.push({ node: s, type: "final" });
  }

  slides.forEach((s) => stage.append(s.node));

  const QUESTION = slides.findIndex((s) => s.type === "question");
  const FINAL = slides.length - 1;

  // Indicador de progreso (slides de historia + pregunta)
  for (let i = 1; i <= QUESTION; i++) progress.append(el("span", null, "♥"));

  /* ---------- Navegación ---------- */
  function play(slide) {
    const n = slide.node;
    n.classList.remove("play");
    if (slide.type === "story") {
      n.querySelectorAll(".polaroid").forEach((p, i) => {
        p.style.setProperty("--rot", `${(Math.random() * 16 - 8).toFixed(1)}deg`);
        p.style.setProperty("--delay", `${400 + i * PHOTO_STAGGER_MS}ms`);
      });
    }
    void n.offsetWidth; // reinicia las animaciones CSS
    n.classList.add("play");
  }

  function go(index, dir) {
    if (locked || index < 0 || index > FINAL || index === current) return;
    locked = true;
    setTimeout(() => (locked = false), TRANSITION_MS);

    const forward = dir != null ? dir > 0 : index > current;
    const from = slides[current].node;
    const to = slides[index];

    from.style.setProperty("--enter-x", forward ? "-40px" : "40px");
    from.classList.remove("active");
    to.node.style.setProperty("--enter-x", forward ? "40px" : "-40px");
    void to.node.offsetWidth;
    to.node.classList.add("active");

    if (slides[current].type === "question") leaveQuestion();
    current = index;
    play(to);
    if (to.type === "question") enterQuestion();
    if (to.type === "final") celebrate();
    updateControls();
  }

  function updateControls() {
    const type = slides[current].type;
    controls.classList.toggle("hidden", type === "intro" || type === "final");
    nextBtn.classList.toggle("invisible", type === "question");
    progress.querySelectorAll("span").forEach((d, i) => d.classList.toggle("on", i + 1 === current));
  }

  const next = () => { if (current < QUESTION) go(current + 1); };
  const prev = () => { if (current > 1 && current <= QUESTION) go(current - 1); };

  prevBtn.addEventListener("click", prev);
  nextBtn.addEventListener("click", next);

  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") next();
    else if (e.key === "ArrowLeft") prev();
  });

  // Swipe
  let touchX = null, touchY = null;
  stage.addEventListener("touchstart", (e) => {
    const t = e.touches[0];
    touchX = t.clientX; touchY = t.clientY;
  }, { passive: true });
  stage.addEventListener("touchend", (e) => {
    if (touchX == null) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchX, dy = t.clientY - touchY;
    touchX = touchY = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) dx < 0 ? next() : prev();
  }, { passive: true });

  /* ---------- Pregunta y botón No ---------- */
  let escapes = 0;

  function enterQuestion() {
    const node = slides[QUESTION].node;
    node.classList.remove("revealed");
    clearTimeout(questionTimer);
    questionTimer = setTimeout(() => node.classList.add("revealed"), reducedMotion ? 300 : QUESTION_DELAY_MS);
  }

  function leaveQuestion() {
    clearTimeout(questionTimer);
    slides[QUESTION].node.classList.remove("revealed");
    resetNo();
  }

  function resetNo() {
    escapes = 0;
    yesBtn.style.setProperty("--yes-scale", "1");
    noBtn.textContent = C.question.no;
    noBtn.classList.remove("escaping");
    noBtn.style.left = noBtn.style.top = "";
    if (noBtn.parentNode !== answers) answers.append(noBtn);
  }

  function overlaps(a, b, pad) {
    return !(a.right + pad < b.left || a.left - pad > b.right || a.bottom + pad < b.top || a.top - pad > b.bottom);
  }

  function escape(e) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    if (!slides[QUESTION].node.classList.contains("revealed")) return;

    escapes++;
    yesBtn.style.setProperty("--yes-scale", String(Math.min(1 + escapes * 0.15, 2.5)));
    const texts = C.question.noTexts || [];
    if (texts.length) noBtn.textContent = texts[(escapes - 1) % texts.length];

    if (!noBtn.classList.contains("escaping")) {
      const r = noBtn.getBoundingClientRect();
      noBtn.classList.add("escaping");
      noBtn.style.left = r.left + "px";
      noBtn.style.top = r.top + "px";
      document.body.append(noBtn);
      void noBtn.offsetWidth;
    }

    const w = noBtn.offsetWidth, h = noBtn.offsetHeight;
    const margin = 16;
    const maxX = Math.max(margin, window.innerWidth - w - margin);
    const maxY = Math.max(margin, window.innerHeight - controls.offsetHeight - h - margin);
    const curX = parseFloat(noBtn.style.left) || 0, curY = parseFloat(noBtn.style.top) || 0;
    const yes = finalYesRect();
    const fits = (x, y) => !overlaps({ left: x, top: y, right: x + w, bottom: y + h }, yes, 24);

    let pos = null;
    for (let i = 0; i < 60 && !pos; i++) {
      const x = margin + Math.random() * (maxX - margin);
      const y = margin + Math.random() * (maxY - margin);
      const far = Math.hypot(x - curX, y - curY) > Math.min(window.innerWidth, window.innerHeight) * 0.25;
      if (fits(x, y) && far) pos = [x, y];
    }
    if (!pos) {
      // Respaldo: la esquina libre más lejana del "Sí"
      const corners = [[margin, margin], [maxX, margin], [margin, maxY], [maxX, maxY]].filter(([x, y]) => fits(x, y));
      const cy = (yes.top + yes.bottom) / 2, cx = (yes.left + yes.right) / 2;
      corners.sort((a, b) => Math.hypot(b[0] - cx, b[1] - cy) - Math.hypot(a[0] - cx, a[1] - cy));
      pos = corners[0] || [margin, margin];
    }
    noBtn.style.left = pos[0] + "px";
    noBtn.style.top = pos[1] + "px";  }

  // Rect del "Sí" con su escala final (no la de mitad de animación)
  function finalYesRect() {
    const r = yesBtn.getBoundingClientRect();
    const target = parseFloat(yesBtn.style.getPropertyValue("--yes-scale")) || 1;
    const cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2;
    const hw = (yesBtn.offsetWidth * target) / 2, hh = (yesBtn.offsetHeight * target) / 2;
    return { left: cx - hw, right: cx + hw, top: cy - hh, bottom: cy + hh };
  }

  noBtn.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") escape(); });
  noBtn.addEventListener("touchstart", escape, { passive: false });
  noBtn.addEventListener("pointerdown", (e) => { if (e.pointerType !== "touch") escape(e); });
  noBtn.addEventListener("click", escape); // teclado
  window.addEventListener("resize", () => { if (noBtn.classList.contains("escaping")) escape(); });

  yesBtn.addEventListener("click", () => {
    if (noBtn.parentNode === document.body) noBtn.remove();
    go(FINAL);
  });

  /* ---------- Celebración ---------- */
  function celebrate() {
    if (noBtn.parentNode === document.body) noBtn.remove();
    const fire = window.confetti;
    if (typeof fire !== "function") { heartBurst(); return; }
    const colors = ["#e85a7a", "#f8c8dc", "#ffd1dc", "#ffffff", "#b83a5c"];
    if (reducedMotion) { fire({ particleCount: 80, spread: 70, origin: { y: 0.6 }, colors }); return; }
    const end = Date.now() + 4500;
    (function frame() {
      fire({ particleCount: 4, angle: 60, spread: 60, origin: { x: 0, y: 0.7 }, colors });
      fire({ particleCount: 4, angle: 120, spread: 60, origin: { x: 1, y: 0.7 }, colors });
      if (Date.now() < end) requestAnimationFrame(frame);
    })();
    fire({ particleCount: 150, spread: 100, origin: { y: 0.55 }, colors, scalar: 1.1 });
    heartBurst();
  }

  // Ráfaga extra de corazones (también sirve si el CDN de confeti no carga)
  function heartBurst() {
    const bg = document.querySelector(".hearts-bg");
    for (let i = 0; i < 30; i++) {
      const h = el("span", null, ["♥", "💖", "💕"][i % 3]);
      h.style.left = Math.random() * 100 + "vw";
      h.style.fontSize = 16 + Math.random() * 28 + "px";
      h.style.animationDuration = 3 + Math.random() * 3 + "s";
      h.style.animationDelay = Math.random() * 1.5 + "s";
      h.style.animationIterationCount = "1";
      bg.append(h);
      setTimeout(() => h.remove(), 8000);
    }
  }

  /* ---------- Corazones de fondo ---------- */
  if (!reducedMotion) {
    const bg = document.querySelector(".hearts-bg");
    for (let i = 0; i < 14; i++) {
      const h = el("span", null, "♥");
      h.style.left = Math.random() * 100 + "vw";
      h.style.fontSize = 12 + Math.random() * 22 + "px";
      h.style.animationDuration = 10 + Math.random() * 12 + "s";
      h.style.animationDelay = -Math.random() * 20 + "s";
      bg.append(h);
    }
  }

  /* ---------- Música opcional ---------- */
  function startMusic() {
    if (!C.music || audio) return;
    audio = new Audio(C.music);
    audio.loop = true;
    audio.volume = 0.5;
    audio.play().then(() => (muteBtn.hidden = false)).catch(() => {});
  }
  muteBtn.addEventListener("click", () => {
    if (!audio) return;
    audio.muted = !audio.muted;
    muteBtn.textContent = audio.muted ? "🔇" : "🔊";
    muteBtn.setAttribute("aria-label", audio.muted ? "Activar música" : "Silenciar música");
  });

  /* ---------- Inicio ---------- */
  slides[0].node.classList.add("active");
  play(slides[0]);
  updateControls();
})();
