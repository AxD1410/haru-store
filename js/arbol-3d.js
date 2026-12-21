import * as THREE from "https://esm.sh/three@0.169.0";
import { OrbitControls } from "https://esm.sh/three@0.169.0/examples/jsm/controls/OrbitControls.js";

const CLAVE_REGALOS = "haruRegalos3D_v1";
const RESPaldo_FOTO =
  "https://images.unsplash.com/photo-1559454403-b8fb88521f11?w=200&auto=format&fit=crop";

let escena, camara, renderizador, controles, raycaster, puntero;
let grupoRegalos, lucesParpadeantes = [];
let regalos = [];
let inicializado = false;

function cargarRegalos() {
  try {
    const data = JSON.parse(localStorage.getItem(CLAVE_REGALOS) || "null");
    if (Array.isArray(data)) return data;
  } catch (_) {}

  const iniciales = [
    {
      id: 1,
      nombre: "Haru Store",
      mensaje: "¡Gracias por pasar por la tienda!",
      foto: RESPaldo_FOTO,
      color: "#7c5dfa",
      abierto: false
    }
  ];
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
    cb(RESPaldo_FOTO);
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
    img.onerror = () => cb(RESPaldo_FOTO);
    img.src = ev.target.result;
  };
  lector.readAsDataURL(archivo);
}

function crearEstrellaForma(radioExterno = 0.42, radioInterno = 0.19) {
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

function construirEscena() {
  const contenedor = document.getElementById("escenaArbol3D");
  if (!contenedor || inicializado) return;
  inicializado = true;

  escena = new THREE.Scene();

  const w = contenedor.clientWidth || 700;
  const h = contenedor.clientHeight || 500;
  camara = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
  camara.position.set(0, 4.2, 9.2);

  renderizador = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderizador.setSize(w, h);
  renderizador.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderizador.shadowMap.enabled = true;
  contenedor.innerHTML = "";
  contenedor.appendChild(renderizador.domElement);

  controles = new OrbitControls(camara, renderizador.domElement);
  controles.enableDamping = true;
  controles.target.set(0, 1.5, 0);
  controles.minDistance = 5;
  controles.maxDistance = 16;
  controles.maxPolarAngle = Math.PI * 0.48;

  escena.add(new THREE.AmbientLight(0xffffff, 1.1));
  const dirLight = new THREE.DirectionalLight(0xfff4dc, 1.6);
  dirLight.position.set(5, 9, 6);
  dirLight.castShadow = true;
  escena.add(dirLight);

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(4.2, 4.35, 0.35, 48),
    new THREE.MeshStandardMaterial({ color: 0xeae4d7, roughness: 0.85 })
  );
  base.position.y = -0.18;
  base.receiveShadow = true;
  escena.add(base);

  const tapete = new THREE.Mesh(
    new THREE.CylinderGeometry(3.55, 3.55, 0.05, 48),
    new THREE.MeshStandardMaterial({ color: 0xa91d2a, roughness: 0.9 })
  );
  tapete.position.y = 0.02;
  tapete.receiveShadow = true;
  escena.add(tapete);

  const matCopa = new THREE.MeshStandardMaterial({
    color: 0xb5a6e8,
    roughness: 0.35,
    metalness: 0.05
  });
  const niveles = [
    { rTop: 2.35, rBot: 2.95, h: 0.95, y: 0.55 },
    { rTop: 1.85, rBot: 2.4, h: 0.9, y: 1.4 },
    { rTop: 1.35, rBot: 1.88, h: 0.85, y: 2.2 },
    { rTop: 0.88, rBot: 1.38, h: 0.8, y: 2.95 },
    { rTop: 0.35, rBot: 0.9, h: 0.75, y: 3.65 }
  ];
  niveles.forEach((n) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(n.rTop, n.rBot, n.h, 36), matCopa);
    mesh.position.y = n.y;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    escena.add(mesh);
  });

  const estrellaGeo = new THREE.ExtrudeGeometry(crearEstrellaForma(), {
    depth: 0.14,
    bevelEnabled: true,
    bevelSize: 0.03,
    bevelThickness: 0.03
  });
  const estrella = new THREE.Mesh(
    estrellaGeo,
    new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      emissive: 0x5c4308,
      metalness: 0.6,
      roughness: 0.25
    })
  );
  estrella.position.set(0, 4.42, -0.07);
  escena.add(estrella);

  const coloresLuces = [0x55ff77, 0xff4d8d, 0x7df9ff, 0xffd166, 0xff595e, 0xffffff];
  const puntosCurva = [];
  for (let i = 0; i <= 70; i++) {
    const t = i / 70;
    const y = 0.35 + t * 3.55;
    const radio = 3.02 * (1 - t * 0.78);
    const ang = t * Math.PI * 7.5;
    puntosCurva.push(new THREE.Vector3(Math.cos(ang) * radio, y, Math.sin(ang) * radio));
  }
  const curva = new THREE.CatmullRomCurve3(puntosCurva);
  const cable = new THREE.Mesh(
    new THREE.TubeGeometry(curva, 120, 0.025, 8, false),
    new THREE.MeshStandardMaterial({ color: 0x1c212b, roughness: 0.7 })
  );
  escena.add(cable);

  lucesParpadeantes = [];
  for (let i = 0; i < 42; i++) {
    const pt = curva.getPoint(i / 42);
    const colorHex = coloresLuces[i % coloresLuces.length];
    const foco = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 14, 14),
      new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: 1.2,
        roughness: 0.2
      })
    );
    foco.position.copy(pt);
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

  window.addEventListener("resize", () => {
    if (!contenedor.clientWidth) return;
    camara.aspect = contenedor.clientWidth / contenedor.clientHeight;
    camara.updateProjectionMatrix();
    renderizador.setSize(contenedor.clientWidth, contenedor.clientHeight);
  });

  regalos = cargarRegalos();
  sincronizarRegalos3D();
  renderizarListaRegalos();

  const reloj = new THREE.Clock();
  function animar() {
    requestAnimationFrame(animar);
    const t = reloj.getElapsedTime();
    estrella.rotation.y = Math.sin(t * 0.8) * 0.25;

    lucesParpadeantes.forEach(({ mesh, fase }) => {
      const pulso = 0.55 + 0.55 * Math.sin(t * 3.2 + fase);
      mesh.material.emissiveIntensity = pulso * 1.8;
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
    const tam = reg.abierto ? 0.62 : 0.72;

    const cuerpo = new THREE.Mesh(
      new THREE.BoxGeometry(tam, tam * 0.85, tam),
      new THREE.MeshStandardMaterial({ color: reg.color || "#7c5dfa", roughness: 0.45 })
    );
    cuerpo.position.y = (tam * 0.85) / 2;
    cuerpo.castShadow = true;

    const cintaMat = new THREE.MeshStandardMaterial({
      color: reg.abierto ? 0x55ff77 : 0xd4af37,
      metalness: 0.4,
      roughness: 0.3
    });
    const cinta1 = new THREE.Mesh(new THREE.BoxGeometry(tam + 0.03, tam * 0.87, 0.12), cintaMat);
    cinta1.position.y = cuerpo.position.y;
    const cinta2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, tam * 0.87, tam + 0.03), cintaMat);
    cinta2.position.y = cuerpo.position.y;

    caja.add(cuerpo, cinta1, cinta2);

    const ang = idx * 1.15 + 0.4;
    const radio = 2.95 + (idx % 2) * 0.55;
    caja.position.set(Math.cos(ang) * radio, 0.04, Math.sin(ang) * radio);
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
  document.getElementById("imagenModalRegalo").src = reg.foto || RESPaldo_FOTO;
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
