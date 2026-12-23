(() => {
  const T = window.TEXTOS;
  const $ = (id) => document.getElementById(id);
  // Si el equipo tiene las animaciones apagadas, la página parte quieta
  // y ofrece un botón para verla animada.
  const pideCalma = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const quieto = pideCalma && location.hash !== "#animada";
  $("animar").hidden = !quieto;
  $("animar").onclick = () => { location.hash = "animada"; scrollTo(0, 0); location.reload(); };
  document.documentElement.classList.toggle("quieto", quieto);

  const limitar = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const tramo = (p, a, b) => { const t = limitar((p - a) / (b - a)); return t * t * (3 - 2 * t); };
  const mezcla = (a, b, t) => a + (b - a) * t;

  /* ---------- Los cuatro corazones del patrón ----------
     Coordenadas dentro de una baldosa de 480 x 480.
     c: punto interior desde el que crece. */
  const FORMAS = [
    { color: "#dc0f4b", c: [497, 480], d: [500,448, 502,395,530,358,566,358, 592,358,608,380,608,408, 608,450,580,490,566,530, 556,560,557,572,553,575, 548,578,520,570,498,562, 440,542,400,500,400,443, 400,415,418,400,440,400, 468,400,482,428,500,448] },
    { color: "#ff528f", c: [272, 335], d: [307,309, 330,298,350,287,371,286, 390,286,403,302,403,321, 403,345,375,360,350,375, 310,398,265,410,215,410, 200,411,180,415,180,398, 181,385,200,345,215,305, 232,258,248,225,282,225, 305,225,320,245,320,268, 320,285,311,295,307,309] },
    { color: "#fa0f64", c: [250, 552], d: [222,581, 205,610,182,621,163,621, 146,621,138,611,138,598, 138,580,165,550,190,530, 225,503,260,485,295,450, 299,447,308,455,308,475, 307,520,303,570,301,620, 300,645,283,667,262,667, 235,667,221,630,222,581] },
    { color: "#f87ca0", c: [522, 235], d: [478,264, 430,268,404,240,404,210, 404,178,435,158,487,158, 540,158,600,178,650,196, 653,199,653,203,650,205, 620,228,590,262,567,300, 552,325,538,340,511,340, 485,340,465,320,465,297, 465,283,470,272,478,264] },
  ];
  for (const f of FORMAS) {
    f.rel = f.d.map((v, i) => v - f.c[i % 2]);
    const xs = f.rel.filter((_, i) => i % 2 === 0), ys = f.rel.filter((_, i) => i % 2);
    f.caja = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    f.dibujo = new Path2D(trazo(f.rel, 0, 0, 1));
  }
  function trazo(r, x, y, s) {
    const n = r.map((v, i) => (v * s + (i % 2 ? y : x)).toFixed(1));
    let t = `M${n[0]} ${n[1]}`;
    for (let i = 2; i < n.length; i += 6) t += `C${n.slice(i, i + 6).join(" ")}`;
    return t + "Z";
  }

  /* ---------- Textos ---------- */
  document.title = T.titulo.join(" ");
  const poner = (destino, texto, etiqueta = "p", clase = "") => {
    const n = document.createElement(etiqueta);
    n.textContent = texto;
    n.className = clase;
    $(destino).append(n);
    return n;
  };
  T.titulo.forEach((l) => poner("titulo", l + " ", "span"));
  T.final.forEach((l) => poner("cierre", l + " ", "span"));
  $("saludo").textContent = T.saludo;
  T.carta.forEach((t) => poner("carta", t));

  const [a, m, d] = (T.desde || "").split("-").map(Number);
  if (a && m && d) {
    const hoy = new Date();
    const dias = Math.round((Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()) - Date.UTC(a, m - 1, d)) / 864e5);
    const anios = hoy.getFullYear() - a;
    const aniversario = anios > 0 && hoy.getMonth() === m - 1 && hoy.getDate() === d;
    $("dias").hidden = dias < 1;
    $("dias").textContent = aniversario
      ? `Hoy cumplimos ${anios} ${anios === 1 ? "año" : "años"} juntos.`
      : `Hoy llevamos ${dias.toLocaleString("es")} ${dias === 1 ? "día" : "días"} juntos.`;
  }

  let estrofa = poner("poema", "");
  for (const verso of T.poema) {
    if (!verso) { estrofa = poner("poema", ""); continue; }
    const v = document.createElement("span");
    v.textContent = verso + " ";
    estrofa.append(v);
  }
  poner("poema", T.autor, "footer");

  poner("cancion", T.cancion.frase);
  const musica = document.createElement("iframe");
  Object.assign(musica, { src: `https://open.spotify.com/embed/track/${T.cancion.id}`, title: T.cancion.nombre, loading: "lazy", allow: "autoplay; encrypted-media; fullscreen" });
  $("cancion").append(musica);

  const escenas = T.fotos.map((f, i) => {
    const fig = document.createElement("figure");
    fig.className = "escena";
    const caja = document.createElement("div");
    caja.className = "foto";
    const img = new Image();
    img.alt = f.alt;
    img.onload = medir;
    img.src = f.archivo;
    const frase = document.createElement("figcaption");
    frase.className = "frase";
    frase.textContent = f.frase;
    caja.append(img);
    fig.append(caja, frase);
    $("escenario").append(fig);
    return { fig, caja, img, frase, forma: FORMAS[i % 4], lado: i % 2 };
  });
  $("recorrido").style.height = `${escenas.length * 190 + 100}vh`;

  /* ---------- Medidas ---------- */
  const lienzo = $("corazones"), ctx = lienzo.getContext("2d");
  let W, H, campo = [], baldosa;

  function medir() {
    W = document.documentElement.clientWidth;
    H = $("escenario").clientHeight && !quieto ? $("escenario").clientHeight : innerHeight;
    const vertical = W < H;

    for (const e of escenas) {
      // La foto siempre se ve completa, sin recortar caras.
      const prop = e.img.naturalWidth / e.img.naturalHeight || 0.75;
      const w = vertical ? Math.min(W * 0.88, H * 0.62 * prop) : Math.min(W * 0.52, H * 0.84 * prop);
      const h = w / prop;
      const margen = W * (vertical ? 0.06 : 0.09);
      const x = vertical ? (W - w) / 2 : e.lado ? W - margen - w : margen;
      const y = vertical ? (H * 0.76 - h) / 2 : (H - h) / 2;
      Object.assign(e, { w, h });
      Object.assign(e.caja.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` });

      if (vertical) {
        Object.assign(e.frase.style, { left: `${margen}px`, width: `${W - margen * 2}px`, top: `${y + h + H * 0.035}px`, textAlign: "center", transform: "" });
      } else {
        const aire = W * 0.05;
        const fx = e.lado ? margen : x + w + aire;
        Object.assign(e.frase.style, { left: `${fx}px`, width: `${W - w - margen * 2 - aire}px`, top: "50%", textAlign: "left", transform: "translateY(-42%)" });
      }

      // Escala en que el corazón cabe entero, y en la que ya cubre la foto.
      const [x0, y0, x1, y1] = e.forma.caja;
      e.cabe = 0.96 * Math.min(w / 2 / Math.max(-x0, x1), h / 2 / Math.max(-y0, y1));
      // (el punto del contorno más cercano al centro es la hendidura, su primer punto).
      e.cubre = Math.hypot(w, h) / 2 / (Math.hypot(e.forma.rel[0], e.forma.rel[1]) * 0.96);
    }

    const alto = innerHeight, dpr = Math.min(devicePixelRatio || 1, 2);
    lienzo.width = W * dpr;
    lienzo.height = alto * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    baldosa = limitar(W * 0.19, 190, 330);
    campo = [];
    const k = baldosa / 480;
    for (let ty = -2; ty * baldosa < alto + baldosa; ty++)
      for (let tx = -2; tx * baldosa < W + baldosa; tx++)
        for (const f of FORMAS)
          campo.push({ f, x: tx * baldosa + f.c[0] * k, y: ty * baldosa + f.c[1] * k, dx: 0, dy: 0, vx: 0, vy: 0 });
    dibujarCampo(performance.now());
  }

  /* ---------- El patrón que se abre ---------- */
  const dedo = { x: -999, y: -999 };
  addEventListener("pointermove", (e) => { dedo.x = e.clientX; dedo.y = e.clientY; }, { passive: true });
  addEventListener("touchmove", (e) => { dedo.x = e.touches[0].clientX; dedo.y = e.touches[0].clientY; }, { passive: true });
  const soltar = () => { dedo.x = dedo.y = -999; };
  addEventListener("touchend", soltar, { passive: true });
  document.addEventListener("pointerleave", soltar);
  addEventListener("pointerdown", (e) => {
    if (quieto) return;
    for (const c of campo) {
      const x = c.x + c.dx - e.clientX, y = c.y + c.dy - e.clientY, r = Math.hypot(x, y) || 1;
      const f = 26 * Math.exp(-r / 190);
      c.vx += (x / r) * f; c.vy += (y / r) * f;
    }
  }, { passive: true });

  let nacio = null;
  function dibujarCampo(ahora, pasos = 0) {
    const alto = innerHeight;
    ctx.clearRect(0, 0, W, alto);
    const ini = $("inicio").getBoundingClientRect(), fin = $("final").getBoundingClientRect();
    const alInicio = ini.bottom > 0;
    if (!alInicio && fin.top > alto) return;

    // Una elipse blanca en torno al texto; "abertura" 1 = reposo, >3 = sin corazones.
    const zona = alInicio ? ini : fin;
    let abertura;
    if (alInicio) {
      nacio ??= ahora;
      const entrada = quieto ? 1 : tramo(ahora - nacio, 500, 2100);
      abertura = entrada + tramo(-ini.top / alto, 0, 0.85) * 3;
    } else {
      abertura = 1 + (1 - tramo(1 - fin.top / alto, 0.15, 1)) * 3;
    }
    const vertical = W < alto;
    const rx = W * (vertical ? 0.62 : 0.37) * abertura, ry = alto * (vertical ? 0.27 : 0.36) * abertura;
    const cx = W / 2, cy = zona.top + zona.height / 2, k = baldosa / 480;

    for (const c of campo) {
      for (let n = 0; n < pasos; n++) {
        const x = c.x + c.dx - dedo.x, y = c.y + c.dy - dedo.y, r = Math.hypot(x, y) || 1, R = baldosa * 0.62;
        if (r < R) { const f = (1 - r / R) * 4.6; c.vx += (x / r) * f; c.vy += (y / r) * f; }
        c.vx = (c.vx - c.dx * 0.035) * 0.86;
        c.vy = (c.vy - c.dy * 0.035) * 0.86;
        c.dx += c.vx; c.dy += c.vy;
      }
      const ex = c.x - cx, ey = c.y - cy;
      const lejos = rx < 1 ? 9 : Math.hypot(ex / rx, ey / ry);
      // Los corazones viven solo en su parte: nunca tapan los textos vecinos.
      // En reposo llegan hasta el borde de la pantalla.
      const holgura = baldosa * 1.6 * limitar(1 - Math.abs(zona.top) / (alto * 0.3));
      const dentro = holgura + (alInicio ? zona.bottom - c.y : c.y - zona.top);
      const s = tramo(lejos, 0.95, 1.35) * tramo(dentro / baldosa, 0.15, 0.8);
      if (s < 0.05) continue;
      const empuje = (1 - s) * baldosa * 0.35, r = Math.hypot(ex, ey) || 1;
      ctx.save();
      ctx.translate(c.x + c.dx + (ex / r) * empuje, c.y + c.dy + (ey / r) * empuje);
      ctx.rotate(c.dx * 0.006);
      ctx.scale(k * s, k * s);
      ctx.fillStyle = c.f.color;
      ctx.fill(c.f.dibujo);
      ctx.restore();
    }
  }

  /* ---------- Las fotos dentro de los corazones ---------- */
  let suave = 0;
  function latido(ms) { // dos golpes y una pausa
    const t = (ms % 1300) / 1300;
    return Math.exp(-(((t - 0.12) / 0.05) ** 2)) + 0.6 * Math.exp(-(((t - 0.3) / 0.06) ** 2));
  }
  function moverFotos(ahora, dt) {
    const r = $("recorrido").getBoundingClientRect();
    if (r.top > innerHeight || r.bottom < 0) { suave = r.top > 0 ? 0 : 1; return; }
    const antes = H * 0.45;
    const meta = limitar((antes - r.top) / (r.height - H + antes));
    suave += (meta - suave) * (1 - Math.exp(-dt / 110));
    const pos = suave * escenas.length;

    escenas.forEach((e, i) => {
      const p = pos - i, ultima = i === escenas.length - 1;
      const visible = p > 0 && (p < 1 || ultima);
      e.fig.style.visibility = visible ? "visible" : "hidden";
      if (!visible) return;
      const crece = tramo(p, 0, 0.2), abre = tramo(p, 0.34, 0.6), cierra = ultima ? 0 : tramo(p, 0.86, 1);
      let s = e.cabe * crece * (0.93 + 0.05 * latido(ahora) * (1 - abre));
      s = s * Math.pow(e.cubre / e.cabe, abre * (1 - cierra)) * (1 - tramo(cierra, 0.35, 1));
      e.caja.style.clipPath = `path("${trazo(e.forma.rel, e.w / 2, e.h / 2, s)}")`;
      e.caja.style.backgroundColor = e.forma.color;
      e.img.style.opacity = tramo(p, 0.1, 0.24);
      e.frase.style.opacity = tramo(p, 0.4, 0.54) * (ultima ? 1 : 1 - tramo(p, 0.84, 0.92));
    });
  }

  /* ---------- El cielo de esa noche ----------
     Catálogo de estrellas y constelaciones: d3-celestial (licencia BSD). */
  const cielo = { estrellas: [], lineas: [], lado: 0 };
  const pincel = $("cielo").getContext("2d");
  const RAD = Math.PI / 180;

  function prepararCielo(estrellas, constelaciones) {
    const jd = Date.parse(T.cielo.momento) / 864e5 + 2440587.5;
    const sideral = 280.46061837 + 360.98564736629 * (jd - 2451545) + T.cielo.longitud;
    const lat = T.cielo.latitud * RAD;
    // De coordenadas del catálogo a la bóveda vista desde el suelo:
    // el cenit al centro, el norte arriba y el este a la izquierda.
    const ubicar = ([ar, dec]) => {
      const h = (sideral - ar) * RAD, de = dec * RAD;
      const alto = Math.sin(de) * Math.sin(lat) + Math.cos(de) * Math.cos(lat) * Math.cos(h);
      const norte = Math.sin(de) * Math.cos(lat) - Math.cos(de) * Math.sin(lat) * Math.cos(h);
      const este = -Math.cos(de) * Math.sin(h);
      return alto < -0.05 ? null : [-este / (1 + alto), -norte / (1 + alto)];
    };
    for (const e of estrellas.features) {
      const p = ubicar(e.geometry.coordinates);
      if (p) cielo.estrellas.push({ x: p[0], y: p[1], mag: +e.properties.mag });
    }
    for (const c of constelaciones.features)
      for (const l of c.geometry.coordinates) {
        const puntos = l.map(ubicar);
        for (let i = 1; i < puntos.length; i++)
          if (puntos[i - 1] && puntos[i]) cielo.lineas.push([puntos[i - 1], puntos[i]]);
      }
    $("noche").hidden = false;
    $("cielo").setAttribute("aria-label", T.cielo.frase);
    $("cielo-frase").textContent = T.cielo.frase;
    medirCielo();
  }

  function medirCielo() {
    const lado = $("cielo").clientWidth, dpr = Math.min(devicePixelRatio || 1, 2);
    if (!lado) return;
    cielo.lado = lado;
    $("cielo").width = $("cielo").height = lado * dpr;
    pincel.setTransform(dpr, 0, 0, dpr, 0, 0);
    dibujarCielo(0);
  }

  function dibujarCielo(ahora) {
    const L = cielo.lado;
    if (!L) return;
    const r = $("cielo").getBoundingClientRect();
    if (!quieto && (r.top > innerHeight || r.bottom < 0)) return;
    // Al bajar se encienden primero las estrellas más brillantes.
    const p = quieto ? 1 : tramo((innerHeight - r.top) / (innerHeight * 0.5 + L * 0.5), 0.25, 1);
    const f = FORMAS[0], [x0, y0, x1, y1] = f.caja, k = L / (y1 - y0);
    pincel.clearRect(0, 0, L, L);
    pincel.save();
    pincel.translate(L / 2 - ((x0 + x1) / 2) * k, L / 2 - ((y0 + y1) / 2) * k);
    pincel.scale(k, k);
    pincel.clip(f.dibujo);
    pincel.translate((x0 + x1) / 2, (y0 + y1) / 2);
    pincel.scale(1 / k, 1 / k);
    pincel.fillStyle = "#2b0718";
    pincel.fillRect(-L, -L, L * 2, L * 2);

    const R = L * 0.66;
    pincel.strokeStyle = `rgba(248,124,160,${0.5 * tramo(p, 0.6, 1)})`;
    pincel.lineWidth = 1;
    pincel.beginPath();
    for (const [u, v] of cielo.lineas) { pincel.moveTo(u[0] * R, u[1] * R); pincel.lineTo(v[0] * R, v[1] * R); }
    pincel.stroke();

    pincel.fillStyle = "#fff";
    const limite = mezcla(-1.5, 7, p);
    cielo.estrellas.forEach((e, i) => {
      if (e.mag > limite) return;
      const titila = quieto || e.mag > 3 ? 1 : 0.86 + 0.14 * Math.sin(ahora / 500 + i * 1.7);
      pincel.globalAlpha = limitar(1.15 - e.mag * 0.14, 0.25, 1) * titila * limitar(limite - e.mag);
      pincel.beginPath();
      pincel.arc(e.x * R, e.y * R, Math.max(0.45, 3 * Math.pow(0.72, e.mag)) * (L / 600 + 0.25), 0, 7);
      pincel.fill();
    });
    pincel.restore();
  }

  // Si no hay internet, esta parte simplemente no aparece.
  const CATALOGO = "https://cdn.jsdelivr.net/npm/d3-celestial@0.7.35/data/";
  Promise.all(["stars.6.json", "constellations.lines.json"].map((n) => fetch(CATALOGO + n).then((r) => {
    if (!r.ok) throw new Error(n);
    return r.json();
  }))).then((datos) => prepararCielo(...datos)).catch((e) => console.warn("No se pudo cargar el cielo", e));

  // Mismo ritmo en pantallas de 60, 120 o 144 Hz.
  let previo = 0, resto = 0;
  function cuadro(ahora) {
    const dt = ahora - previo;
    previo = ahora;
    resto = Math.min(resto + dt / 16.67, 4);
    const pasos = Math.floor(resto);
    resto -= pasos;
    dibujarCampo(ahora, pasos);
    moverFotos(ahora, dt);
    dibujarCielo(ahora);
    requestAnimationFrame(cuadro);
  }

  medir();
  addEventListener("resize", () => { medir(); medirCielo(); });
  if (quieto) addEventListener("scroll", () => dibujarCampo(0), { passive: true });
  else requestAnimationFrame(cuadro);
})();
