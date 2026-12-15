/* ============================================================
   ♥ rosa3d.js — la rosa encantada en 3D (usa three.min.js)
   Si el celular no soporta 3D, la página usa la rosa 2D de siempre.
   ============================================================ */
function iniciarRosa3D(canvas, cfg) {
  if (!window.THREE) return false;
  const T = THREE;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const suave = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let renderer;
  try {
    renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch (e) { return false; }
  if (!renderer.getContext()) return false;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);

  /* ---------- Escena y cámara ---------- */
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(32, 0.8, 0.1, 100);
  const mira = new T.Vector3(0, 2.7, 0);
  camera.position.set(0, mira.y + 3.2, 13.5);
  camera.lookAt(mira);

  function ajustar() {
    const w = canvas.clientWidth || 320, h = canvas.clientHeight || 400;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  ajustar();
  if (window.ResizeObserver) new ResizeObserver(ajustar).observe(canvas);

  /* ---------- Luces ---------- */
  scene.add(new T.AmbientLight(0x8899ff, 0.65));
  const sol = new T.DirectionalLight(0xffffff, 0.9);
  sol.position.set(4, 7, 6);
  scene.add(sol);
  const luzRosa = new T.PointLight(0xff2fb4, 1.5, 9);
  luzRosa.position.set(0, 3.5, 0);
  scene.add(luzRosa);

  /* ---------- Pétalo curvo (sirve para flor, hojas y pétalos caídos) ---------- */
  function petalGeo(w, h, cup, flare, c0, c1) {
    const g = new T.PlaneGeometry(w, h, 8, 10);
    g.translate(0, h / 2, 0);
    const p = g.attributes.position, col = [];
    const a = new T.Color(c0), b = new T.Color(c1), c = new T.Color();
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i), u = y / h;
      const x = p.getX(i) * Math.sin(Math.PI * (0.2 + 0.7 * u));  // más ancho al medio
      p.setX(i, x);
      p.setZ(i, -(x * x) * cup / w + flare * u * u * h + 0.05 * h * u * u * Math.sin(x * 10 / w));
      c.copy(a).lerp(b, u);
      col.push(c.r, c.g, c.b);
    }
    g.setAttribute("color", new T.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  }

  const matPetalo = new T.MeshPhongMaterial({
    vertexColors: true, side: T.DoubleSide, shininess: 30,
    specular: 0x884477, emissive: 0x8a1760
  });
  const matVerde = new T.MeshPhongMaterial({ color: 0x2f9e44, shininess: 20 });
  const matHoja = new T.MeshPhongMaterial({
    vertexColors: true, side: T.DoubleSide, shininess: 25, emissive: 0x06240d
  });

  /* ---------- Mundo que gira: rosa + pétalos ---------- */
  const mundo = new T.Group();
  scene.add(mundo);

  // Tallo
  const curva = new T.CatmullRomCurve3([
    new T.Vector3(0, 0.1, 0), new T.Vector3(0.1, 1.0, 0.04),
    new T.Vector3(-0.04, 2.0, -0.03), new T.Vector3(0, 2.9, 0)
  ]);
  mundo.add(new T.Mesh(new T.TubeGeometry(curva, 28, 0.065, 8, false), matVerde));

  // Hojas
  const hojaGeo = petalGeo(0.9, 1.2, 0.7, 0.15, 0x2f8f43, 0x55c870);
  [[0.07, 1.0, 0.03, 0.5, 1.15], [-0.02, 1.6, -0.01, Math.PI + 0.4, 1.0]].forEach(([x, y, z, giro, incl]) => {
    const pivote = new T.Group();
    pivote.position.set(x, y, z);
    pivote.rotation.y = giro;
    const hoja = new T.Mesh(hojaGeo, matHoja);
    hoja.rotation.x = incl;
    pivote.add(hoja);
    mundo.add(pivote);
  });

  // Flor: capas de pétalos de adentro hacia afuera
  const flor = new T.Group();
  flor.position.y = 2.9;
  flor.scale.setScalar(0.95);
  mundo.add(flor);

  const capas = [
    // [cantidad, radio, alto, ancho, inclinación, copa, abertura, color base, color punta]
    [3, 0.04, 0.90, 0.55, -0.10, 2.2, 0.00, 0xff6fd0, 0xff2fb4],
    [5, 0.10, 1.05, 0.75, -0.02, 1.9, 0.02, 0xff6fd0, 0xff2fb4],
    [7, 0.17, 1.20, 0.90,  0.08, 1.6, 0.05, 0xff4fc4, 0xe01c95],
    [9, 0.25, 1.30, 1.00,  0.20, 1.4, 0.10, 0xff2fb4, 0xe01c95],
    [11, 0.33, 1.35, 1.10, 0.36, 1.2, 0.18, 0xe01c95, 0xb8147a]
  ];
  capas.forEach(([n, r, h, w, incl, copa, abre, c0, c1], capa) => {
    const geo = petalGeo(w, h, copa, abre, c0, c1);
    for (let i = 0; i < n; i++) {
      const pivote = new T.Group();
      pivote.rotation.y = i * (Math.PI * 2 / n) + capa * 0.9;
      const petalo = new T.Mesh(geo, matPetalo);
      petalo.position.z = r;
      petalo.rotation.x = incl;
      pivote.add(petalo);
      flor.add(pivote);
    }
  });
  const caliz = new T.Mesh(new T.SphereGeometry(0.28, 16, 12), matVerde);
  caliz.scale.y = 0.7;
  caliz.position.y = -0.08;
  flor.add(caliz);

  // Halo rosado
  const gc = document.createElement("canvas");
  gc.width = gc.height = 128;
  const gx = gc.getContext("2d");
  const gr = gx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,90,200,.9)");
  gr.addColorStop(0.4, "rgba(255,47,180,.35)");
  gr.addColorStop(1, "rgba(255,47,180,0)");
  gx.fillStyle = gr;
  gx.fillRect(0, 0, 128, 128);
  const halo = new T.Sprite(new T.SpriteMaterial({
    map: new T.CanvasTexture(gc), blending: T.AdditiveBlending, transparent: true, depthWrite: false
  }));
  halo.position.y = 0.55;
  halo.scale.set(4.4, 4.4, 1);
  flor.add(halo);

  /* ---------- Base, aro rojo y cúpula de cristal (fijos) ---------- */
  const base = new T.Mesh(
    new T.CylinderGeometry(2.62, 2.7, 0.3, 64),
    new T.MeshPhongMaterial({ color: 0x0b1450, shininess: 60 })
  );
  base.position.y = -0.15;
  scene.add(base);

  const aro = new T.Mesh(
    new T.TorusGeometry(2.55, 0.06, 10, 80),
    new T.MeshPhongMaterial({ color: 0xe0245e, emissive: 0x7a0f30 })
  );
  aro.rotation.x = Math.PI / 2;
  aro.position.y = 0.03;
  scene.add(aro);

  const perfil = [new T.Vector2(2.4, 0), new T.Vector2(2.4, 2.8)];
  for (let k = 1; k <= 24; k++) {
    const t = (k / 24) * Math.PI / 2;
    perfil.push(new T.Vector2(2.4 * Math.cos(t), 2.8 + 2.7 * Math.sin(t)));
  }
  scene.add(new T.Mesh(
    new T.LatheGeometry(perfil, 64),
    new T.MeshPhongMaterial({
      color: 0x2a45d8, transparent: true, opacity: 0.22, side: T.DoubleSide,
      shininess: 140, specular: 0xaabbff, depthWrite: false
    })
  ));
  const brillo = new T.Mesh(
    new T.CylinderGeometry(2.44, 2.44, 2.4, 8, 1, true, 0.9, 0.22),
    new T.MeshBasicMaterial({ color: 0x9db0ff, transparent: true, opacity: 0.35, side: T.DoubleSide, depthWrite: false })
  );
  brillo.position.y = 1.7;
  scene.add(brillo);
  const perilla = new T.Mesh(
    new T.TorusGeometry(0.2, 0.045, 10, 24),
    new T.MeshPhongMaterial({ color: 0x3b55d9, shininess: 80 })
  );
  perilla.position.y = 5.65;
  scene.add(perilla);

  /* ---------- Pétalos que caen y se quedan en el suelo ---------- */
  const caidaGeo = petalGeo(0.42, 0.52, 1.6, 0.1, 0xff6fd0, 0xe01c95);
  const petalos = [];

  function nuevoPetal(aterrizado) {
    const m = new T.Mesh(caidaGeo, matPetalo);
    m.rotation.order = "YXZ";
    const rT = 0.3 + Math.sqrt(Math.random()) * 1.7, aT = Math.random() * Math.PI * 2;
    const aS = Math.random() * Math.PI * 2, rS = rnd(0.5, 0.9);
    const e = {
      m, saliendo: false, esc: 1, landed: !!aterrizado, t: 0, fase: rnd(0, 6.28),
      tx: Math.cos(aT) * rT, tz: Math.sin(aT) * rT,
      sx: Math.cos(aS) * rS, sz: Math.sin(aS) * rS,
      y0: rnd(3.5, 4.0), vel: rnd(0.55, 0.85), suelo: 0.03 + Math.random() * 0.03,
      yaw: Math.random() * Math.PI * 2, inclFinal: -Math.PI / 2 + rnd(-0.08, 0.08)
    };
    if (aterrizado) {
      m.position.set(e.tx, e.suelo, e.tz);
      m.rotation.set(e.inclFinal, e.yaw, 0);
    } else {
      m.position.set(e.sx, e.y0, e.sz);
    }
    mundo.add(m);
    petalos.push(e);

    // Si hay demasiados en el suelo, los más viejos se desvanecen despacio
    const activos = petalos.filter((p) => !p.saliendo);
    if (activos.length > cfg.maxPetalosCaidos) {
      const viejo = activos.find((p) => p.landed);
      if (viejo) viejo.saliendo = true;
    }
  }

  function moverPetal(e, dt) {
    if (e.landed) return;
    e.t += dt;
    const y = Math.max(e.suelo, e.y0 - e.vel * e.t);
    const prog = Math.min(1, (e.y0 - y) / (e.y0 - e.suelo));
    const vaiven = 1 - prog;
    e.m.position.set(
      e.sx + (e.tx - e.sx) * prog + Math.sin(e.t * 2 + e.fase) * 0.22 * vaiven,
      y,
      e.sz + (e.tz - e.sz) * prog + Math.cos(e.t * 1.7 + e.fase) * 0.22 * vaiven
    );
    const k = suave((prog - 0.85) / 0.15);   // al final se acuesta suavemente
    const rx = Math.sin(e.t * 2.3 + e.fase) * 0.9 - 0.2;
    const ry = e.yaw + Math.sin(e.t * 1.4 + e.fase) * 0.8;
    const rz = Math.sin(e.t * 1.9 + e.fase * 1.3) * 0.7;
    e.m.rotation.set(rx * (1 - k) + e.inclFinal * k, ry * (1 - k) + e.yaw * k, rz * (1 - k));
    if (prog >= 1) e.landed = true;
  }

  for (let n = 0; n < 8; n++) nuevoPetal(true);   // ya hay algunos en el suelo

  /* ---------- Girar con el dedo / mouse (y un toque suelta un pétalo) ---------- */
  let arrastrando = false, ultimoX = 0, inicioX = 0, inicioT = 0, pausaHasta = 0, tiempo = 0;
  canvas.style.cursor = "grab";
  canvas.addEventListener("pointerdown", (ev) => {
    arrastrando = true;
    ultimoX = inicioX = ev.clientX;
    inicioT = performance.now();
    canvas.setPointerCapture(ev.pointerId);
    canvas.style.cursor = "grabbing";
  });
  canvas.addEventListener("pointermove", (ev) => {
    if (!arrastrando) return;
    mundo.rotation.y += (ev.clientX - ultimoX) * 0.012;
    ultimoX = ev.clientX;
    pausaHasta = tiempo + 2.5;
  });
  canvas.addEventListener("pointerup", (ev) => {
    if (!arrastrando) return;
    arrastrando = false;
    canvas.style.cursor = "grab";
    if (Math.abs(ev.clientX - inicioX) < 6 && performance.now() - inicioT < 450) nuevoPetal(false);
  });
  canvas.addEventListener("pointercancel", () => { arrastrando = false; canvas.style.cursor = "grab"; });

  /* ---------- Bucle de animación ---------- */
  let visible = true, ultimo = performance.now(), faltan = rnd(0.5, 1.2);
  if (window.IntersectionObserver) {
    new IntersectionObserver((en) => { visible = en[0].isIntersecting; }).observe(canvas);
  }
  const girar = cfg.rotar !== false && !sinMovimiento;

  function cuadro(ahora) {
    requestAnimationFrame(cuadro);
    const dt = Math.min(0.05, (ahora - ultimo) / 1000 || 0);
    ultimo = ahora;
    if (!visible) return;
    tiempo += dt;

    if (girar && !arrastrando && tiempo > pausaHasta) mundo.rotation.y += 0.22 * dt;
    flor.rotation.z = Math.sin(tiempo * 0.8) * 0.03;
    luzRosa.intensity = 1.5 + 0.5 * Math.sin(tiempo * 2);
    halo.material.opacity = 0.65 + 0.2 * Math.sin(tiempo * 2);

    faltan -= dt;
    if (faltan <= 0) {                                   // un pétalo nuevo, para siempre
      nuevoPetal(false);
      faltan = rnd(cfg.segundosEntrePetalos[0], cfg.segundosEntrePetalos[1]);
    }
    for (let i = petalos.length - 1; i >= 0; i--) {
      const e = petalos[i];
      moverPetal(e, dt);
      if (e.saliendo) {
        e.esc -= dt * 0.7;
        if (e.esc <= 0) { mundo.remove(e.m); petalos.splice(i, 1); continue; }
        e.m.scale.setScalar(e.esc);
      }
    }
    renderer.render(scene, camera);
  }
  renderer.render(scene, camera);
  requestAnimationFrame(cuadro);
  return true;
}
