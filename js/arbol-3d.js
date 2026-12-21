import * as THREE from "https://esm.sh/three@0.169.0";
import { OrbitControls } from "https://esm.sh/three@0.169.0/examples/jsm/controls/OrbitControls.js";

const CLAVE_REGALOS = "haruRegalos3D_v1";
const RESPALDO_FOTO =
  "https://images.unsplash.com/photo-1559454403-b8fb88521f11?w=200&auto=format&fit=crop";

let escena, camara, renderizador, controles, raycaster, puntero;
let grupoRegalos, lucesParpadeantes = [];
let regalos = [];
let inicializado = false;
let escalaPixel = 0.42;

function cargarRegalos() {
  try {
    const data = JSON.parse(localStorage.getItem(CLAVE_REGALOS) || "null");
    if (Array.isArray(data)) return data;
  } catch (_) {}

  const iniciales = [];
  guardarRegalos(iniciales);
  return iniciales;
}

function guardarRegalos(lista) {
  try {
    localStorage.setItem(CLAVE_REGALOS, JSON.stringify(lista));
  } catch (_) {
    alert("Almacenamiento local lleno; usa una foto más ligera.");
  }
}

function comprimirFoto(archivo, cb) {
  if (!archivo || !archivo.type.startsWith("image/")) {
    cb(RESPALDO_FOTO);
    return;
  }
  const lector = new FileReader();
  lector.onload = (ev) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const max = 512;
      const escala = Math.min(1, max / Math.max(img.width, img.height));
      canvas.width = Math.round(img.width * escala);
      canvas.height = Math.round(img.height * escala);
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      cb(canvas.toDataURL("image/webp", 0.78));
    };
    img.onerror = () => cb(RESPALDO_FOTO);
    img.src = ev.target.result;
  };
  lector.readAsDataURL(archivo);
}

function crearEstrellaForma(radioExterno = 0.46, radioInterno = 0.2) {
  const forma = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? radioExterno : radioInterno;
    const ang = (i * Math.PI) / 5 - Math.PI / 2;
    const x = Math.cos(ang) * r;
    const y = Math.sin(ang) * r;
    if (i === 0) forma.moveTo(x, y);
    else forma.lineTo(x, y);
  }
  forma.closePath();
  return forma;
}

function ajustarTamanoPixel(contenedor) {
  if (!renderizador || !camara || !contenedor) return;
  const w = Math.max(1, contenedor.clientWidth || 700);
  const h = Math.max(1, contenedor.clientHeight || 500);
  camara.aspect = w / h;
  camara.updateProjectionMatrix();
  renderizador.setSize(
    Math.max(1, Math.floor(w * escalaPixel)),
    Math.max(1, Math.floor(h * escalaPixel)),
    false
  );
  renderizador.domElement.style.width = "100%";
  renderizador.domElement.style.height = "100%";
  renderizador.domElement.style.imageRendering = "pixelated";
}

function construirEscena() {
  const contenedor = document.getElementById("escenaArbol3D");
  if (!contenedor || inicializado) return;
  inicializado = true;

  escena = new THREE.Scene();

  const w = contenedor.clientWidth || 700;
  const h = contenedor.clientHeight || 500;
  camara = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
  camara.position.set(0, 4.4, 9.6);

  renderizador = new THREE.WebGLRenderer({ antialias: false, alpha: true });
  renderizador.setPixelRatio(1);
  renderizador.shadowMap.enabled = true;
  contenedor.innerHTML = "";
  contenedor.appendChild(renderizador.domElement);
  ajustarTamanoPixel(contenedor);

  controles = new OrbitControls(camara, renderizador.domElement);
  controles.enableDamping = true;
  controles.target.set(0, 1.7, 0);
  controles.minDistance = 5;
  controles.maxDistance = 16;
  controles.maxPolarAngle = Math.PI * 0.48;

  // Iluminación con acento verde Haru + cálido
  escena.add(new THREE.AmbientLight(0xdfffe8, 1.05));
  const dirLight = new THREE.DirectionalLight(0xfff4dc, 1.55);
  dirLight.position.set(5, 9, 6);
  dirLight.castShadow = true;
  escena.add(dirLight);

  // Base circular escalonada + tapete rojo pixelado
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(4.25, 4.4, 0.36, 16),
    new THREE.MeshStandardMaterial({ color: 0x26332c, roughness: 0.9, flatShading: true })
  );
  base.position.y = -0.18;
  base.receiveShadow = true;
  escena.add(base);

  const tapete = new THREE.Mesh(
    new THREE.CylinderGeometry(3.6, 3.6, 0.06, 16),
    new THREE.MeshStandardMaterial({ color: 0x8f1d2c, roughness: 0.9, flatShading: true })
  );
  tapete.position.y = 0.02;
  tapete.receiveShadow = true;
  escena.add(tapete);

  // Tronco de pino en vóxeles
  const tronco = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.85, 0.95),
    new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9, flatShading: true })
  );
  tronco.position.y = 0.42;
  tronco.castShadow = true;
  escena.add(tronco);

  // Pino verde escalonado tipo pixel art 3D (conos facetados + bloques de borde)
  const tonosPino = [0x1f6f43, 0x27834e, 0x2f9659, 0x39ab66, 0x55ff77];
  const capasPino = [
    { rTop: 1.55, rBot: 2.95, h: 1.25, y: 1.25, color: tonosPino[0] },
    { rTop: 1.25, rBot: 2.45, h: 1.15, y: 2.05, color: tonosPino[1] },
    { rTop: 0.95, rBot: 1.95, h: 1.05, y: 2.8, color: tonosPino[2] },
    { rTop: 0.62, rBot: 1.45, h: 0.95, y: 3.48, color: tonosPino[3] },
    { rTop: 0.14, rBot: 0.95, h: 0.88, y: 4.12, color: tonosPino[4] }
  ];

  capasPino.forEach((capa) => {
    const cono = new THREE.Mesh(
      new THREE.ConeGeometry(capa.rBot, capa.h, 8, 1),
      new THREE.MeshStandardMaterial({
        color: capa.color,
        roughness: 0.72,
        metalness: 0.05,
        flatShading: true
      })
    );
    cono.position.y = capa.y;
    cono.castShadow = true;
    cono.receiveShadow = true;
    escena.add(cono);
  });

  // Estrella dorada en la punta
  const estrellaGeo = new THREE.ExtrudeGeometry(crearEstrellaForma(), {
    depth: 0.16,
    bevelEnabled: false
  });
  const estrella = new THREE.Mesh(
    estrellaGeo,
    new THREE.MeshStandardMaterial({
      color: 0xffd166,
      emissive: 0x6b4e08,
      metalness: 0.35,
      roughness: 0.35,
      flatShading: true
    })
  );
  estrella.position.set(0, 4.92, -0.08);
  escena.add(estrella);

  // Guirnalda y luces navideñas parpadeantes en espiral
  const coloresLuces = [0x55ff77, 0xff4d8d, 0x7df9ff, 0xffd166, 0xff595e, 0xffffff];
  const puntosCurva = [];
  for (let i = 0; i <= 64; i++) {
    const t = i / 64;
    const y = 0.85 + t * 3.45;
    const radio = 2.65 * (1 - t * 0.78);
    const ang = t * Math.PI * 7;
    puntosCurva.push(new THREE.Vector3(Math.cos(ang) * radio, y, Math.sin(ang) * radio));
  }
  const curva = new THREE.CatmullRomCurve3(puntosCurva);
  const cable = new THREE.Mesh(
    new THREE.TubeGeometry(curva, 64, 0.03, 5, false),
    new THREE.MeshStandardMaterial({ color: 0x16221b, roughness: 0.8, flatShading: true })
  );
  escena.add(cable);

  lucesParpadeantes = [];
  for (let i = 0; i < 36; i++) {
    const pt = curva.getPoint(i / 36);
    const colorHex = coloresLuces[i % coloresLuces.length];
    const foco = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.18, 0.18),
      new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: 1.4,
        roughness: 0.25,
        flatShading: true
      })
    );
    foco.position.copy(pt);
    escena.add(foco);
    lucesParpadeantes.push({ mesh: foco, fase: i * 0.6 });
  }

  grupoRegalos = new THREE.Group();
  escena.add(grupoRegalos);

  raycaster = new THREE.Raycaster();
  puntero = new THREE.Vector2();

  renderizador.domElement.addEventListener("pointerdown", (ev) => {
    const rect = renderizador.domElement.getBoundingClientRect();
    puntero.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    puntero.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(puntero, camara);
    const hits = raycaster.intersectObjects(grupoRegalos.children, true);
    if (hits.length > 0) {
      let obj = hits[0].object;
      while (obj && obj.userData.regaloId === undefined) obj = obj.parent;
      if (obj) abrirRegalo(obj.userData.regaloId);
    }
  });

  window.addEventListener("resize", () => ajustarTamanoPixel(contenedor));

  regalos = cargarRegalos();
  sincronizarRegalos3D();
  renderizarListaRegalos();

  const reloj = new THREE.Clock();
  function animar() {
    requestAnimationFrame(animar);
    const t = reloj.getElapsedTime();
    estrella.rotation.y = Math.sin(t * 0.9) * 0.35;

    lucesParpadeantes.forEach(({ mesh, fase }) => {
      const pulso = 0.5 + 0.5 * Math.sin(t * 3.4 + fase);
      mesh.material.emissiveIntensity = 0.5 + pulso * 1.8;
    });

    controles.update();
    renderizador.render(escena, camara);
  }
  animar();
}

function sincronizarRegalos3D() {
  if (!grupoRegalos) return;
  while (grupoRegalos.children.length) {
    grupoRegalos.remove(grupoRegalos.children[0]);
  }

  regalos.forEach((reg, idx) => {
    const caja = new THREE.Group();
    const tam = reg.abierto ? 0.64 : 0.76;

    const cuerpo = new THREE.Mesh(
      new THREE.BoxGeometry(tam, tam * 0.85, tam),
      new THREE.MeshStandardMaterial({
        color: reg.color || "#7c5dfa",
        roughness: 0.65,
        flatShading: true
      })
    );
    cuerpo.position.y = (tam * 0.85) / 2;
    cuerpo.castShadow = true;

    const cintaMat = new THREE.MeshStandardMaterial({
      color: reg.abierto ? 0x55ff77 : 0xffd166,
      metalness: 0.25,
      roughness: 0.4,
      flatShading: true
    });
    const cinta1 = new THREE.Mesh(new THREE.BoxGeometry(tam + 0.04, tam * 0.88, 0.14), cintaMat);
    cinta1.position.y = cuerpo.position.y;
    const cinta2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, tam * 0.88, tam + 0.04), cintaMat);
    cinta2.position.y = cuerpo.position.y;

    caja.add(cuerpo, cinta1, cinta2);

    const ang = idx * 1.15 + 0.4;
    const radio = 2.95 + (idx % 2) * 0.55;
    caja.position.set(Math.cos(ang) * radio, 0.05, Math.sin(ang) * radio);
    caja.rotation.y = -ang;
    caja.userData.regaloId = reg.id;

    grupoRegalos.add(caja);
  });
}

function abrirRegalo(id) {
  const reg = regalos.find((r) => r.id === id);
  if (!reg) return;

  reg.abierto = true;
  guardarRegalos(regalos);
  sincronizarRegalos3D();
  renderizarListaRegalos();

  document.getElementById("tituloModalRegalo").textContent = `Regalo de ${reg.nombre}`;
  document.getElementById("mensajeModalRegalo").textContent =
    reg.mensaje || "¡Feliz Navidad en Haru Store!";
  document.getElementById("imagenModalRegalo").src = reg.foto || RESPALDO_FOTO;
  document.getElementById("modalRegalo").classList.add("ventana--activa");
}

function renderizarListaRegalos() {
  const cont = document.getElementById("listaRegalosArbol");
  const total = document.getElementById("totalRegalosArbol");
  if (!cont) return;
  if (total) total.textContent = String(regalos.length);

  cont.innerHTML = "";
  regalos.forEach((reg) => {
    const fila = document.createElement("div");
    fila.className = "arbol-navidad__item";

    const texto = document.createElement("span");
    texto.textContent = reg.abierto ? `🎁 ${reg.nombre} (abierto)` : `🎀 ${reg.nombre} (oculto)`;

    const btnAbrir = document.createElement("button");
    btnAbrir.type = "button";
    btnAbrir.className = "boton";
    btnAbrir.textContent = reg.abierto ? "Ver foto" : "Abrir regalo";
    btnAbrir.addEventListener("click", () => abrirRegalo(reg.id));

    fila.append(texto, btnAbrir);
    cont.appendChild(fila);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const inputNombre = document.getElementById("nombreRegalo");
  if (inputNombre && inputNombre.value.includes("@")) inputNombre.value = "";

  document.getElementById("btnDejarRegalo")?.addEventListener("click", () => {
    const nombre = (inputNombre?.value || "").trim() || "Seguidor Haru";
    const mensaje = (document.getElementById("mensajeRegalo")?.value || "").trim();
    const color = document.getElementById("colorRegalo")?.value || "#7c5dfa";
    const archivo = document.getElementById("fotoRegaloArchivo")?.files?.[0];

    comprimirFoto(archivo, (foto) => {
      regalos.push({
        id: Date.now(),
        nombre,
        mensaje,
        foto,
        color,
        abierto: false
      });
      guardarRegalos(regalos);
      sincronizarRegalos3D();
      renderizarListaRegalos();
      if (inputNombre) inputNombre.value = "";
      document.getElementById("mensajeRegalo").value = "";
      document.getElementById("fotoRegaloArchivo").value = "";
    });
  });

  document.getElementById("cerrarModalRegalo")?.addEventListener("click", () => {
    document.getElementById("modalRegalo")?.classList.remove("ventana--activa");
  });

  const origMostrarArbol = window.mostrarArbolNavidad;
  window.mostrarArbolNavidad = function () {
    if (typeof origMostrarArbol === "function") origMostrarArbol();
    requestAnimationFrame(construirEscena);
  };
});
