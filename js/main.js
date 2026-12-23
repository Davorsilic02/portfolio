// Portfolio Davor Silic — menu smartphone, comparsa delle sezioni, filtri dei progetti
(function () {
  var menu = document.querySelector("[data-menu]");
  var openBtn = document.querySelector("[data-menu-open]");
  var closeBtn = document.querySelector("[data-menu-close]");
  function setMenu(open) {
    if (!menu) return;
    menu.classList.toggle("is-open", open);
    menu.setAttribute("aria-hidden", String(!open));
    if (openBtn) openBtn.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
    var target = open ? closeBtn : openBtn;
    if (target) target.focus();
  }
  if (openBtn) openBtn.addEventListener("click", function () { setMenu(true); });
  if (closeBtn) closeBtn.addEventListener("click", function () { setMenu(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && menu && menu.classList.contains("is-open")) setMenu(false);
  });
  if (menu) menu.querySelectorAll("a").forEach(function (a) {
    a.addEventListener("click", function () { setMenu(false); });
  });

  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("is-in"); });
  }

  var buttons = document.querySelectorAll("[data-filter]");
  buttons.forEach(function (b) {
    b.addEventListener("click", function () {
      var f = b.getAttribute("data-filter");
      buttons.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      document.querySelectorAll("[data-kind]").forEach(function (row) {
        row.hidden = f !== "tutti" && row.getAttribute("data-kind") !== f;
      });
    });
  });
})();

// Home classica: facciata di finestre profonde; il punto di fuga segue il mouse (sul telefono lo scorrimento)
(function () {
  var cv = document.querySelector(".hero__facciata");
  if (!cv || !cv.getContext) return;
  var g = cv.getContext("2d");
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // 1 = finestra, 0 = vuoto. Una sagoma a blocchi sporgenti per computer, tablet e telefono
  var SAGOME = {
    12: ["000000000110", "000000001111", "000000001110", "000000011111", "000000011111", "000000111111"],
    8: ["00000110", "00001111", "00001110", "00011111", "01111110", "11111111"],
    6: ["000011", "000111", "000110", "001111", "111110", "111111"]
  };
  // Luce dall'alto a sinistra: soffitto e fianco sinistro in ombra, fianco destro e davanzale chiari
  var TONI = { sopra: "#2b2b2b", sinistra: "#777", destra: "#bcbcbc", sotto: "#e0e0e0", fondo: "#0a0a0a" };
  var W, H, c, righe, celle, fuga = null, meta = null, t0 = null, giro = 0;

  function misura() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    g.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
    var col = window.innerWidth >= 1100 ? 12 : window.innerWidth >= 700 ? 8 : 6;
    righe = SAGOME[col]; c = W / col; celle = [];
    righe.forEach(function (r, y) {
      for (var x = 0; x < col; x++) if (r[x] === "1") celle.push([x, y]);
    });
    if (!fuga) { fuga = { x: W * .38, y: H * .3 }; meta = { x: fuga.x, y: fuga.y }; }
  }
  function lato(tono, a, b, d, e) {
    g.fillStyle = g.strokeStyle = tono;
    g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(d[0], d[1]); g.lineTo(e[0], e[1]); g.closePath();
    g.fill(); g.stroke();
  }
  function disegna(tempo) {
    g.clearRect(0, 0, W, H);
    g.lineWidth = .6;
    var n = righe.length;
    celle.forEach(function (q) {
      // All'apertura l'edificio sale dal basso, una fila dopo l'altra
      var p = calm ? 1 : Math.min(1, Math.max(0, (tempo - (n - 1 - q[1]) * 90 - q[0] * 18) / 700));
      if (!p) return;
      p = 1 - Math.pow(1 - p, 3);
      var x = q[0] * c, y = q[1] * c, mx = x + c / 2, my = y + c / 2;
      var f = c * (1 - .54 * p), m = (c - f) / 2 * .92;
      var ix = mx + m * Math.max(-1, Math.min(1, (fuga.x - mx) / (W * .5)));
      var iy = my + m * Math.max(-1, Math.min(1, (fuga.y - my) / (W * .35)));
      var l = ix - f / 2, r = ix + f / 2, t = iy - f / 2, b = iy + f / 2;
      lato(TONI.sopra, [x, y], [x + c, y], [r, t], [l, t]);
      lato(TONI.sinistra, [x, y], [l, t], [l, b], [x, y + c]);
      lato(TONI.destra, [x + c, y], [x + c, y + c], [r, b], [r, t]);
      lato(TONI.sotto, [x, y + c], [l, b], [r, b], [x + c, y + c]);
      lato(TONI.fondo, [l, t], [r, t], [r, b], [l, b]);
    });
  }
  function passo(ora) {
    if (t0 === null) t0 = ora;
    var tempo = ora - t0, dx = meta.x - fuga.x, dy = meta.y - fuga.y;
    fuga.x += dx * .09; fuga.y += dy * .09;
    disegna(tempo);
    // Si ferma da sola quando non c'e' piu' niente da muovere
    giro = tempo < 1700 || Math.abs(dx) + Math.abs(dy) > .5 ? requestAnimationFrame(passo) : 0;
  }
  function muovi() { if (!giro) giro = requestAnimationFrame(passo); }

  misura();
  if (calm) { disegna(0); } else {
    muovi();
    window.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      var q = cv.getBoundingClientRect();
      if (q.bottom < 0) return;
      meta.x = e.clientX - q.left; meta.y = e.clientY - q.top; muovi();
    }, { passive: true });
    if (window.matchMedia("(hover: none)").matches) window.addEventListener("scroll", function () {
      var q = cv.getBoundingClientRect();
      if (q.bottom < 0 || q.top > window.innerHeight) return;
      var s = 1 - (q.top + q.height / 2) / window.innerHeight;
      meta.x = W * (.1 + s * .9); meta.y = H * (.1 + s); muovi();
    }, { passive: true });
  }
  window.addEventListener("resize", function () {
    if (cv.clientWidth === W && cv.clientHeight === H) return;
    fuga = null; misura(); if (calm) disegna(0); else disegna(1e5);
  });
})();

// Video dei progetti: parte muto quando si vede e si ferma fuori schermo; fermo per chi chiede meno movimento
(function () {
  if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.querySelectorAll("[data-video]").forEach(function (v) {
    var fermato = false, visibile = false;
    // Se lo mette in pausa chi guarda, non riparte da solo
    v.addEventListener("pause", function () { if (visibile) fermato = true; });
    v.addEventListener("play", function () { fermato = false; });
    new IntersectionObserver(function (e) {
      visibile = e[e.length - 1].isIntersecting;
      if (!visibile) v.pause();
      else if (!fermato) { var p = v.play(); if (p) p.catch(function () {}); }
    }, { threshold: .25 }).observe(v);
  });
})();
