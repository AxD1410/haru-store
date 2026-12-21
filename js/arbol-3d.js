import * as THREE from "https://esm.sh/three@0.169.0";
import { OrbitControls } from "https://esm.sh/three@0.169.0/examples/jsm/controls/OrbitControls.js";

const CLAVE_REGALOS = "haruRegalos3D_v1";
const RESPALDO_FOTO =
  "https://images.unsplash.com/photo-1559454403-b8fb88521f11?w=200&auto=format&fit=crop";

let escena, camara, renderizador, controles, raycaster, puntero;
let grupoRegalos, lucesParpadeantes = [];
let regalos = [];
let inicializado = false;
const escalaPixel = 0.34;

function cargarRegalos() {
  try {
    const data = JSON.parse(localStorage.getItem(CLAVE_REGALOS) || "null");
    if (Array.isArray(data)) return data;
  } catch (_) {}
  return [];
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

function crearEstrellaForma(radioExterno = 0.72, radioInterno = 0.32) {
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
  const w = Math.max(1, contenedor.clientWidth || 900);
  const h = Math.max(1, contenedor.clientHeight || 600);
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
  if (!contenedor) return;

  if (inicializado) {
    ajustarTamanoPixel(contenedor);
    return;
  }
  inicializado = true;

  escena = new THREE.Scene();

  const w = contenedor.clientWidth || 900;
  const h = contenedor.clientHeight || 600;
  camara = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);
  camara.position.set(0, 3.6, 8.1);

  renderizador = new THREE.WebGLRenderer({ antialias: false, alpha: true });
  renderizador.setPixelRatio(1);
  renderizador.shadowMap.enabled = true;
  contenedor.innerHTML = "";
  contenedor.appendChild(renderizador.domElement);
  ajustarTamanoPixel(contenedor);

  controles = new OrbitControls(camara, renderizador.domElement);
  controles.enableDamping = true;
  controles.target.set(0, 2.35, 0);
  controles.minDistance = 4.2;
  controles.maxDistance = 14;
  controles.maxPolarAngle = Math.PI * 0.49;

  escena.add(new THREE.AmbientLight(0xeafff0, 1.15));
  const dirLight = new THREE.DirectionalLight(0xfff6dc, 1.6);
  dirLight.position.set(5, 10, 7);
  dirLight.castShadow = true;
  escena.add(dirLight);

  // Base circular y tapete
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(3.8, 4.0, 0.32, 14),
    new THREE.MeshStandardMaterial({ color: 0x1d2923, roughness: 0.9, flatShading: true })
  );
  base.position.y = -0.16;
  base.receiveShadow = true;
  escena.add(base);

  const tapete = new THREE.Mesh(
    new THREE.CylinderGeometry(3.25, 3.25, 0.06, 14),
    new THREE.MeshStandardMaterial({ color: 0x9b1c2e, roughness: 0.88, flatShading: true })
  );
  tapete.position.y = 0.03;
  escena.add(tapete);

  // Tronco café pixelado
  const tronco = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 0.95, 1.15),
    new THREE.MeshStandardMaterial({ color: 0x5c361d, roughness: 0.9, flatShading: true })
  );
  tronco.position.y = 0.48;
  tronco.castShadow = true;
  escena.add(tronco);

  // Pino verde brillante estilo Hama/pixel art
  const capasPino = [
    { rBot: 3.15, h: 1.45, y: 1.45, color: 0x2a8f49 },
    { rBot: 2.62, h: 1.35, y: 2.38, color: 0x37a855 },
    { rBot: 2.08, h: 1.25, y: 3.22, color: 0x47bf61 },
    { rBot: 1.52, h: 1.15, y: 3.98, color: 0x5bd46b },
    { rBot: 0.98, h: 1.02, y: 4.66, color: 0x76e878 }
  ];

  capasPino.forEach((capa) => {
    const cono = new THREE.Mesh(
      new THREE.ConeGeometry(capa.rBot, capa.h, 7, 1),
      new THREE.MeshStandardMaterial({
        color: capa.color,
        roughness: 0.65,
        flatShading: true
      })
    );
    cono.position.y = capa.y;
    cono.castShadow = true;
    cono.receiveShadow = true;
    escena.add(cono);
  });

  // Estrella amarilla estilo pixel art
  const estrella = new THREE.Mesh(
    new THREE.ExtrudeGeometry(crearEstrellaForma(), { depth: 0.22, bevelEnabled: false }),
    new THREE.MeshStandardMaterial({
      color: 0xffdf38,
      emissive: 0x7a5b00,
      roughness: 0.3,
      flatShading: true
    })
  );
  estrella.position.set(0, 5.55, -0.11);
  escena.add(estrella);

  // Luces rojas, celestes y doradas en espiral
  const coloresLuces = [0xff3b3b, 0x4cc9f0, 0xffe66d, 0xff5ca8, 0xffffff];
  lucesParpadeantes = [];
  for (let i = 0; i < 34; i++) {
    const t = i / 34;
    const y = 1.05 + t * 3.85;
    const radio = 2.75 * (1 - t * 0.78);
    const ang = t * Math.PI * 6.5;
    const colorHex = coloresLuces[i % coloresLuces.length];
    const foco = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.24, 0.24),
      new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: 1.5,
        flatShading: true
      })
    );
    foco.position.set(Math.cos(ang) * radio, y, Math.sin(ang) * radio);
    escena.add(foco);
    lucesParpadeantes.push({ mesh: foco, fase: i * 0.55 });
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
    estrella.rotation.y = Math.sin(t * 0.9) * 0.4;

    lucesParpadeantes.forEach(({ mesh, fase }) => {
      const pulso = 0.5 + 0.5 * Math.sin(t * 3.5 + fase);
      mesh.material.emissiveIntensity = 0.55 + pulso * 1.9;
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
    const tam = reg.abierto ? 0.62 : 0.74;

    const cuerpo = new THREE.Mesh(
      new THREE.BoxGeometry(tam, tam * 0.85, tam),
      new THREE.MeshStandardMaterial({ color: reg.color || "#55FF77", flatShading: true })
    );
    cuerpo.position.y = (tam * 0.85) / 2;

    const cintaMat = new THREE.MeshStandardMaterial({
      color: reg.abierto ? 0xffffff : 0xffd166,
      flatShading: true
    });
    const c1 = new THREE.Mesh(new THREE.BoxGeometry(tam + 0.04, tam * 0.88, 0.14), cintaMat);
    c1.position.y = cuerpo.position.y;
    const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, tam * 0.88, tam + 0.04), cintaMat);
    c2.position.y = cuerpo.position.y;

    caja.add(cuerpo, c1, c2);
    const ang = idx * 1.15 + 0.4;
    const radio = 2.75 + (idx % 2) * 0.45;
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

function borrarRegalo(id) {
  regalos = regalos.filter((r) => r.id !== id);
  guardarRegalos(regalos);
  sincronizarRegalos3D();
  renderizarListaRegalos();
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
    texto.textContent = reg.abierto ? `🎁 ${reg.nombre}` : `🎀 ${reg.nombre} (oculto)`;

    const btns = document.createElement("div");
    btns.className = "arbol-navidad__item-btns";

    const btnAbrir = document.createElement("button");
    btnAbrir.type = "button";
    btnAbrir.className = "boton";
    btnAbrir.textContent = reg.abierto ? "Ver foto" : "Abrir";
    btnAbrir.addEventListener("click", () => abrirRegalo(reg.id));

    const btnBorrar = document.createElement("button");
    btnBorrar.type = "button";
    btnBorrar.className = "boton boton--borrar";
    btnBorrar.textContent = "Borrar";
    btnBorrar.addEventListener("click", () => borrarRegalo(reg.id));

    btns.append(btnAbrir, btnBorrar);
    fila.append(texto, btns);
    cont.appendChild(fila);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const drawer = document.getElementById("drawerRegalos");
  document.getElementById("btnToggleMenuRegalo")?.addEventListener("click", () => {
    drawer?.classList.toggle("arbol-3d__drawer--abierto");
  });
  document.getElementById("btnCerrarDrawerRegalo")?.addEventListener("click", () => {
    drawer?.classList.remove("arbol-3d__drawer--abierto");
  });

  const inputNombre = document.getElementById("nombreRegalo");
  if (inputNombre && inputNombre.value.includes("@")) inputNombre.value = "";

  document.getElementById("btnDejarRegalo")?.addEventListener("click", () => {
    const nombre = (inputNombre?.value || "").trim() || "Seguidor Haru";
    const mensaje = (document.getElementById("mensajeRegalo")?.value || "").trim();
    const color = document.getElementById("colorRegalo")?.value || "#55FF77";
    const archivo = document.getElementById("fotoRegaloArchivo")?.files?.[0];

    comprimirFoto(archivo, (foto) => {
      regalos.push({ id: Date.now(), nombre, mensaje, foto, color, abierto: false });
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
