/* ============================================================
   ♥ script.js — programador_enamorado.js
   Todo lo que puedes cambiar está en el bloque CONFIG.
   ============================================================ */

const CONFIG = {
  // ✏️ Textos
  titulo: "Para ti",
  mensaje: "Mi amor por ti durará hasta que caiga el último pétalo",
  firma: "— Con todo mi cariño",

  // 💻 Código que se escribe en pantalla (una línea por texto)
  codigo: [
    "// programador_enamorado.js",
    'const tu = { nombre: "Amor", sonrisa: "infinita" };',
    "let yo = new Corazon(tu);",
    "",
    "while (true) {",
    "  yo.pensarEn(tu);        // sin timeout",
    "  yo.cuidar(tu);",
    "  if (tu.sonrisa) yo.serFeliz();",
    "}",
    "",
    "// bug conocido: no puedo dejar de quererte",
    "// estado: no se arregla, es una feature ♥"
  ],

  // 📸 Carrusel: pon tus fotos y videos en la carpeta "fotos" y cambia los nombres y textos.
  // Para un video usa la misma línea, solo con su nombre: { src: "fotos/video1.mp4", texto: "..." }
  tituloRecuerdos: "Nuestros recuerdos",
  fotos: [
    { src: "fotos/mes1.jpeg", texto: "Donde todo empezó, Febrero" },
    { src: "fotos/mes2.jpeg", texto: "Mi lugar favorito eres tú; Marzo" },
    { src: "fotos/mes3.jpeg", texto: "Ese día que no quería que terminara, Abril" },
    { src: "fotos/mes4.jpeg", texto: "Contigo todo se ve mejor, mayo" },
    { src: "fotos/mes5.jpeg", texto: "Amé y amo esos ojos que tienes, Junio" },
    { src: "fotos/mes6.jpeg", texto: "de vuelta a la playa, Julio" },
    { src: "fotos/mes7.jpeg", texto: "El mejor cumpleaños, Aosto" },
    { src: "fotos/mes8.jpeg", texto: "Las cenas son divertidas contigo, Septiembre" },
    { src: "fotos/mes9.jpeg", texto: "Un mes lleno de sorpresas, Octubre" },
    { src: "fotos/mes10.jpeg", texto: "Fue un día largo pero hermoso, Noviembre" },
    { src: "fotos/mes11.jpeg", texto: "Ha sido un año hermoso, el mejor, Diciembre" },
    { src: "fotos/cambio.jpeg", texto: "" },
    { src: "fotos/bonus1.jpeg", texto: "Empece a sonreír de felicidad gracias a ti" },
    { src: "fotos/bonus2.jpeg", texto: "Tu cintura es un lugar perfecto para mis manos" },
    { src: "fotos/bonus3.jpeg", texto: "Contigo una Raizcita sabe mejor XD"},
    { src: "fotos/bonus4.jpeg", texto: "Son mi tesoro" },
    { src: "fotos/bonus5.jpeg", texto: "Gracias por dejarme entrar a tu mundo" },
    { src: "fotos/bonus6.jpeg", texto: "Quiero que seas eterna mi amor" },
    { src: "fotos/bonus7.jpeg", texto: "Te amaré hasta después del todo..." }
    // { src: "fotos/video1.mp4", texto: "Este momento en movimiento" },
  ],
  segundosCarrusel: 5,          // cada cuánto cambia sola la foto

  // 🧾 Frase final
  pie: 'git commit -m "te quiero un poco más que ayer"',

  // 🎵 Música: guarda tus canciones junto a parati.html y escribe sus nombres aquí.
  // Suenan en orden y, al terminar la última, vuelve a empezar la primera.
  canciones: ["flaquitaRaiza.mp3", "MorenaRaiza.mp3", "MiLugarSeguro.mp3","MiLugarSegurosoft.mp3"],
  volumen: 0.7,                 // de 0 a 1

  // 🌹 Pétalos
  segundosEntrePetalos: [1.6, 3.2], // un pétalo nuevo cada tanto (mín, máx)
  maxPetalosCaidos: 70,             // cuántos se acumulan antes de desvanecerse los más viejos
  rotar: true                       // la rosa gira sola despacio (también puedes girarla con el dedo)
};

/* ------------------------------------------------------------
   Utilidades
   ------------------------------------------------------------ */
const $ = (id) => document.getElementById(id);
const rnd = (a, b) => a + Math.random() * (b - a);
const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Colorea el código (comentarios, textos, palabras clave y funciones)
function resaltar(texto) {
  const limpio = texto.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return limpio.replace(
    /(\/\/.*)|("[^"]*")|\b(const|let|var|while|for|if|else|return|new|true|false|try|catch|throw|class|function)\b|(\b[A-Za-z_]\w*)(?=\()/g,
    (m, c, s, k, f) =>
      c ? `<span class="c">${c}</span>` :
      s ? `<span class="s">${s}</span>` :
      k ? `<span class="k">${k}</span>` :
          `<span class="f">${f}</span>`
  );
}

/* ------------------------------------------------------------
   Textos
   ------------------------------------------------------------ */
document.title = CONFIG.titulo;
$("mensaje").textContent = CONFIG.mensaje;
$("firma").textContent = CONFIG.firma;
$("tituloRecuerdos").textContent = CONFIG.tituloRecuerdos;
$("pie").innerHTML = resaltar(CONFIG.pie);

/* ------------------------------------------------------------
   Código que aparece línea por línea al llegar a él
   ------------------------------------------------------------ */
const bloque = $("codigo");
CONFIG.codigo.forEach((linea, i) => {
  const s = document.createElement("span");
  s.className = "linea";
  s.style.setProperty("--i", i);
  s.innerHTML = resaltar(linea) || " ";
  bloque.append(s);
});
if ("IntersectionObserver" in window) {
  const ojo = new IntersectionObserver((entradas) => {
    if (entradas[0].isIntersecting) { bloque.classList.add("visible"); ojo.disconnect(); }
  }, { threshold: 0.4 });
  ojo.observe(bloque);
} else {
  bloque.classList.add("visible");
}

/* ------------------------------------------------------------
   Pétalos: caen, se quedan en el suelo y siguen cayendo siempre
   ------------------------------------------------------------ */
const capa = $("petalos");
const caidos = [];

function crearPetal(yaCaido) {
  const W = capa.clientWidth, H = capa.clientHeight;
  const x0 = rnd(46, 54), y0 = rnd(25, 31);      // sale de la flor (en %)
  const xf = rnd(24, 76), yf = rnd(85, 91.5);    // aterriza sobre la base (en %)
  const rot = rnd(-220, 220);
  const reposo = `rotate(${rot}deg) scale(1, .6)`;

  const p = document.createElement("span");
  p.className = "petalo";

  if (yaCaido) {
    p.style.left = xf + "%";
    p.style.top = yf + "%";
    p.style.transform = reposo;
  } else {
    p.style.left = x0 + "%";
    p.style.top = y0 + "%";
    p.style.setProperty("--dx", ((xf - x0) * W / 100) + "px");
    p.style.setProperty("--dy", ((yf - y0) * H / 100) + "px");
    p.style.setProperty("--rot", rot + "deg");
    p.style.setProperty("--sway", rnd(-24, 24) + "px");
    p.style.animationDuration = (sinMovimiento ? 0.01 : rnd(5, 8)) + "s";
    p.classList.add("cae");
    p.addEventListener("animationend", () => {      // al llegar al suelo, se queda ahí
      p.classList.remove("cae");
      p.style.left = xf + "%";
      p.style.top = yf + "%";
      p.style.transform = reposo;
    });
  }

  capa.append(p);
  caidos.push(p);
  if (caidos.length > CONFIG.maxPetalosCaidos) {    // los más viejos se desvanecen despacio
    const viejo = caidos.shift();
    viejo.classList.add("se-va");
    setTimeout(() => viejo.remove(), 2000);
  }
}

function cicloPetalos() {
  crearPetal(false);
  const [min, max] = CONFIG.segundosEntrePetalos;
  setTimeout(cicloPetalos, rnd(min, max) * 1000);
}

// Rosa 3D (rosa3d.js). Si el dispositivo no soporta 3D, se usa la rosa 2D con pétalos 2D.
const en3D = typeof iniciarRosa3D === "function" && iniciarRosa3D($("lienzo"), CONFIG);
if (en3D) {
  $("domo").classList.add("es3d");
} else {
  $("lienzo").remove();
  for (let n = 0; n < 8; n++) crearPetal(true);       // ya hay algunos en el suelo
  cicloPetalos();
  $("domo").addEventListener("click", () => crearPetal(false));  // un toque en la rosa suelta un pétalo
}

/* ------------------------------------------------------------
   Carrusel de fotos
   ------------------------------------------------------------ */
(function carrusel() {
  const pista = $("pista"), puntos = $("puntos"), leyenda = $("leyenda"), caja = $("carrusel");
  const total = CONFIG.fotos.length;
  let actual = 0, reloj = null;
  const medios = [];                                // cada foto o video, en orden

  CONFIG.fotos.forEach((foto, n) => {
    const slide = document.createElement("figure");
    slide.className = "slide";

    const esVideo = /\.(mp4|webm|mov|m4v|ogv)$/i.test(foto.src);
    let img;
    if (esVideo) {
      img = document.createElement("video");
      img.controls = true;
      img.playsInline = true;
      img.setAttribute("playsinline", "");
      img.preload = "metadata";
      img.setAttribute("aria-label", foto.texto);
      img.src = foto.src + "#t=0.1";                // muestra el primer cuadro como portada
      img.addEventListener("play", () => document.dispatchEvent(new CustomEvent("video-play")));
      img.addEventListener("pause", () => document.dispatchEvent(new CustomEvent("video-stop")));
    } else {
      img = new Image();
      img.alt = foto.texto;
      img.loading = "lazy";
      img.src = foto.src;
    }
    medios.push(img);
    img.addEventListener("error", () => {           // si la foto aún no existe, muestra un hueco
      img.remove();
      const hueco = document.createElement("div");
      hueco.className = "hueco";
      const corazon = document.createElement("span");
      corazon.textContent = "♥";
      const ruta = document.createElement("code");
      ruta.textContent = foto.src;
      hueco.append(corazon, ruta);
      slide.prepend(hueco);
    });
    slide.append(img);
    pista.append(slide);

    const punto = document.createElement("button");
    punto.type = "button";
    punto.setAttribute("aria-label", "Foto " + (n + 1));
    punto.addEventListener("click", () => ir(n, true));
    puntos.append(punto);
  });

  function ir(n, manual) {
    actual = (n + total) % total;
    pista.style.transform = `translateX(${-actual * 100}%)`;
    leyenda.textContent = CONFIG.fotos[actual].texto;
    medios.forEach((m, i) => { if (m.tagName === "VIDEO" && i !== actual) m.pause(); });
    caja.classList.toggle("con-video", medios[actual].tagName === "VIDEO");
    [...puntos.children].forEach((b, i) => b.setAttribute("aria-current", i === actual));
    if (manual) arrancar();
  }

  function arrancar() {
    clearInterval(reloj);
    if (total > 1 && !sinMovimiento) reloj = setInterval(() => {
      const m = medios[actual];
      if (m && m.tagName === "VIDEO" && !m.paused) return;   // espera a que termine el video
      ir(actual + 1);
    }, CONFIG.segundosCarrusel * 1000);
  }

  $("ant").addEventListener("click", () => ir(actual - 1, true));
  $("sig").addEventListener("click", () => ir(actual + 1, true));

  // Deslizar con el dedo
  let inicioX = null;
  caja.addEventListener("pointerdown", (e) => { inicioX = e.target.tagName === "VIDEO" ? null : e.clientX; });
  caja.addEventListener("pointerup", (e) => {
    if (inicioX === null) return;
    const d = e.clientX - inicioX;
    inicioX = null;
    if (Math.abs(d) > 40) ir(actual + (d < 0 ? 1 : -1), true);
  });
  caja.addEventListener("pointercancel", () => { inicioX = null; });

  if (total === 0) { caja.parentElement.hidden = true; return; }
  ir(0);
  arrancar();
})();

/* ------------------------------------------------------------
   Música (el celular exige un toque para empezar a sonar)
   ------------------------------------------------------------ */
(function musica() {
  const audio = $("audio"), boton = $("musica");
  const lista = CONFIG.canciones;
  let actual = 0, fallos = 0;
  audio.volume = CONFIG.volumen;
  audio.src = lista[0];
  audio.loop = lista.length === 1;            // con una sola canción, se repite

  function actualizar() {
    boton.classList.toggle("sonando", !audio.paused);
    boton.textContent = audio.paused ? "♪" : "❚❚";
  }
  function cargar(n, reproducir) {
    actual = (n + lista.length) % lista.length;
    audio.src = lista[actual];
    if (reproducir) audio.play().catch(() => {});
  }
  boton.addEventListener("click", (e) => {
    e.stopPropagation();
    if (audio.paused) audio.play().catch(() => {}); else audio.pause();
  });
  audio.addEventListener("play", () => { fallos = 0; actualizar(); });
  audio.addEventListener("pause", actualizar);
  audio.addEventListener("ended", () => cargar(actual + 1, true));   // siguiente canción
  audio.addEventListener("error", () => {                            // si falta un archivo, salta al siguiente
    if (lista.length > 1 && ++fallos < lista.length) cargar(actual + 1, !audio.paused || arrancado);
  });

  // Mientras suena un video, la música se pausa; al terminar, vuelve
  let reanudar = false;
  document.addEventListener("video-play", () => { reanudar = !audio.paused; audio.pause(); });
  document.addEventListener("video-stop", () => {
    if (reanudar) { reanudar = false; audio.play().catch(() => {}); }
  });

  // El primer toque en cualquier parte inicia la música
  let arrancado = false;
  document.body.addEventListener("click", () => {
    arrancado = true;
    if (audio.paused) audio.play().catch(() => {});
  }, { once: true });
  actualizar();
})();
