const productos = [
  {
    id: 1,
    nombre: "~ Haru Matcha Bear ~",
    categoria: "videojuegos",
    precio: 24.99,
    imagen: "https://images.unsplash.com/photo-1559454403-b8fb88521f11?w=400&auto=format&fit=crop",
    descripcion: "Oso de felpa verde salvia tradicional, súper suave.",
    agotado: false
  },
  {
    id: 2,
    nombre: "~ Haru Moss Mini Llavero ~",
    categoria: "llaveros",
    precio: 12.50,
    imagen: "https://images.unsplash.com/photo-1562157873-818bc0726f68?w=400&auto=format&fit=crop",
    descripcion: "Tamaño bolsillo con enganche de metal vintage.",
    agotado: false
  },
  {
    id: 3,
    nombre: "~ Haru Fairy Forest Bear ~",
    categoria: "combos",
    precio: 32.00,
    imagen: "https://images.unsplash.com/photo-1533738363-b7f9aef128ce?w=400&auto=format&fit=crop",
    descripcion: "Combo edición limitada con alitas de duende tejido.",
    agotado: false
  },
  {
    id: 4,
    nombre: "~ Cardigan Verde para Oso ~",
    categoria: "liquidacion",
    precio: 9.99,
    imagen: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=400&auto=format&fit=crop",
    descripcion: "Suéter tejido a mano a la medida del oso clásico.",
    agotado: false
  },
  {
    id: 5,
    nombre: "~ Haru Clover Honey Bear ~",
    categoria: "videojuegos",
    precio: 26.50,
    imagen: "https://images.unsplash.com/photo-1556012018-50c5c0da73bf?w=400&auto=format&fit=crop",
    descripcion: "Color crema con detalles de tréboles bordados.",
    agotado: false
  },
  {
    id: 6,
    nombre: "~ Haru Froggy Hat Bear ~",
    categoria: "combos",
    precio: 29.99,
    imagen: "https://images.unsplash.com/photo-1544717305-2782549b5136?w=400&auto=format&fit=crop",
    descripcion: "Combo oso con sombrerito tejido de rana + llavero.",
    agotado: false
  }
];
window.productos = productos;

let carrito = [];
let categoriaActual = "all";
let productoSeleccionado = null;
let reproduciendoMusica = false;
let nieveActiva = false;
let appInicializada = false;
window.imagenSubidaBase64 = "";
const NUMERO_WHATSAPP = "59176296033";
window.NUMERO_WHATSAPP = NUMERO_WHATSAPP;

const formatearBs = (valor) => `Bs. ${Number(valor || 0).toFixed(2)}`;

const AVATAR_HARU_DEFECTO = "img/estrella-haru.png";

const PALETA_ESFERAS = ["#55FF77", "#ff4d8d", "#7df9ff", "#ffd166", "#c084fc"];

function ocultarPantallaCarga() {
  const cargador = document.getElementById("pantallaCarga");
  if (cargador) {
    cargador.style.display = "none";
  }
}

function inicializarAppHaru() {
  ocultarPantallaCarga();
  if (appInicializada) return;
  appInicializada = true;

  aplicarTemaGuardado();
  configurarDropzoneAdmin();
  configurarSliderAmanecer();
  renderizarProductos(productos);
  renderizarListaAdmin();
  renderizarArbolSeguidores();
  iniciarEstrellasHaru();
  actualizarEstadoNieve();
  asegurarEventosHaru();
}

document.addEventListener("DOMContentLoaded", inicializarAppHaru);
window.addEventListener("load", inicializarAppHaru);
setTimeout(ocultarPantallaCarga, 1500);

function actualizarEstadoNieve() {
  const inicio = document.getElementById("seccionInicio");
  const canvasNieve = document.getElementById("canvasNieve");
  const enInicio = inicio && getComputedStyle(inicio).display !== "none";
  nieveActiva = !enInicio;
  if (canvasNieve) {
    canvasNieve.style.display = nieveActiva ? "block" : "none";
  }
}

/* ===== NAVEGACIÓN ENTRE INICIO, TIENDA Y ÁRBOL NAVIDEÑO ===== */
function mostrarTienda() {
  const inicio = document.getElementById("seccionInicio");
  const arbol = document.getElementById("vistaArbolNavidad");
  const tienda = document.getElementById("vistaTienda");
  if (inicio) inicio.style.display = "none";
  if (arbol) arbol.style.display = "none";
  if (tienda) {
    tienda.style.display = "flex";
    filtrarProductos();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  actualizarEstadoNieve();
}
window.mostrarTienda = mostrarTienda;

function mostrarInicio() {
  const tienda = document.getElementById("vistaTienda");
  const arbol = document.getElementById("vistaArbolNavidad");
  const inicio = document.getElementById("seccionInicio");
  if (tienda) tienda.style.display = "none";
  if (arbol) arbol.style.display = "none";
  if (inicio) {
    inicio.style.display = "flex";
    window.dispatchEvent(new Event("resize"));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  actualizarEstadoNieve();
}
window.mostrarInicio = mostrarInicio;

function mostrarArbolNavidad() {
  const inicio = document.getElementById("seccionInicio");
  const tienda = document.getElementById("vistaTienda");
  const arbol = document.getElementById("vistaArbolNavidad");
  if (inicio) inicio.style.display = "none";
  if (tienda) tienda.style.display = "none";
  if (arbol) {
    arbol.style.display = "flex";
    renderizarArbolSeguidores();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  actualizarEstadoNieve();
}
window.mostrarArbolNavidad = mostrarArbolNavidad;

/* ===== MODO DÍA / NOCHE Y SLIDER AMANECER MORADO ===== */
function aplicarTemaGuardado() {
  const tema = localStorage.getItem("haruTema") || "dia";
  const esNoche = tema === "noche";
  document.body.classList.toggle("tema-noche", esNoche);
  const btnTema = document.getElementById("btnTema");
  if (btnTema) {
    btnTema.textContent = esNoche ? "☀️ Día" : "🌙 Noche";
  }
}

function alternarTema() {
  const esNoche = !document.body.classList.contains("tema-noche");
  document.body.classList.toggle("tema-noche", esNoche);
  localStorage.setItem("haruTema", esNoche ? "noche" : "dia");
  const btnTema = document.getElementById("btnTema");
  if (btnTema) {
    btnTema.textContent = esNoche ? "☀️ Día" : "🌙 Noche";
  }
}
window.alternarTema = alternarTema;

function configurarSliderAmanecer() {
  const slider = document.getElementById("sliderAmanecer");
  const escenario = document.getElementById("escenarioAmanecer");
  const cielo = document.getElementById("cieloAmanecer");
  if (!slider || !escenario || !cielo) return;

  const actualizarFondo = () => {
    const t = Number(slider.value) / 100;
    cielo.style.opacity = t.toFixed(2);
    cielo.style.background = `linear-gradient(
      180deg,
      rgba(22, 7, 54, ${0.95 * t}) 0%,
      rgba(96, 22, 138, ${0.9 * t}) 55%,
      rgba(218, 66, 152, ${0.85 * t}) 100%
    )`;
    escenario.style.boxShadow = `0 0 ${18 + t * 24}px rgba(185, 58, 148, ${0.25 + t * 0.5})`;
  };

  slider.addEventListener("input", actualizarFondo);
  actualizarFondo();
}

/* ===== BARRA LATERAL MÓVIL Y PC ===== */
function alternarBarraLateral() {
  const barra = document.getElementById("barraLateral");
  if (!barra) return;

  if (window.innerWidth <= 768) {
    barra.classList.toggle("barra-lateral--abierta");
  } else {
    barra.classList.toggle("barra-lateral--oculta");
  }
}
window.alternarBarraLateral = alternarBarraLateral;

function cerrarMenuMovil() {
  if (window.innerWidth <= 768) {
    const barra = document.getElementById("barraLateral");
    if (barra) barra.classList.remove("barra-lateral--abierta");
  }
}
window.cerrarMenuMovil = cerrarMenuMovil;

/* ===== CATÁLOGO Y FILTROS ===== */
function renderizarProductos(lista) {
  const cuadricula = document.getElementById("cuadriculaProductos");
  const contador = document.getElementById("contadorProductos");
  if (!cuadricula || !contador) return;

  cuadricula.innerHTML = "";
  contador.textContent = `Mostrando ${lista.length} productos`;

  if (lista.length === 0) {
    cuadricula.innerHTML = "<p>No se encontraron ositos :(</p>";
    return;
  }

  lista.forEach((producto) => {
    const estaAgotado = Boolean(producto.agotado);

    const article = document.createElement("article");
    article.className = `tarjeta-producto ${estaAgotado ? "tarjeta-producto--agotado" : ""}`;

    const img = document.createElement("img");
    img.src = producto.imagen;
    img.alt = producto.nombre;
    img.className = "tarjeta-producto__imagen";
    img.addEventListener("click", () => abrirModalProducto(producto.id));

    const h3 = document.createElement("h3");
    h3.className = "tarjeta-producto__nombre";
    h3.textContent = producto.nombre;
    h3.addEventListener("click", () => abrirModalProducto(producto.id));

    const desc = document.createElement("p");
    desc.className = "tarjeta-producto__descripcion";
    desc.textContent = producto.descripcion;

    const pie = document.createElement("div");
    pie.className = "tarjeta-producto__pie";

    const precio = document.createElement("span");
    precio.className = "tarjeta-producto__precio";
    precio.textContent = formatearBs(producto.precio);

    const btn = document.createElement("button");
    btn.type = "button";
    if (estaAgotado) {
      btn.className = "boton boton--agotado";
      btn.disabled = true;
      btn.textContent = "Agotado";
    } else {
      btn.className = "boton";
      btn.textContent = "+ Agregar";
      btn.addEventListener("click", () => agregarAlCarrito(producto.id));
    }

    pie.append(precio, btn);
    article.append(img, h3, desc, pie);
    cuadricula.appendChild(article);
  });
}

function filtrarCategoria(categoria, boton) {
  categoriaActual = categoria;
  document.querySelectorAll(".categorias__boton").forEach((b) => {
    b.classList.remove("categorias__boton--activa");
  });
  if (boton && boton.classList) {
    boton.classList.add("categorias__boton--activa");
  }
  mostrarTienda();
  filtrarProductos();
}
window.filtrarCategoria = filtrarCategoria;

function filtrarProductos() {
  const texto = (document.getElementById("entradaBusqueda")?.value || "").toLowerCase();

  const filtrados = productos.filter((producto) => {
    const coincideCategoria = categoriaActual === "all" || producto.categoria === categoriaActual;
    const coincideTexto =
      producto.nombre.toLowerCase().includes(texto) ||
      producto.descripcion.toLowerCase().includes(texto);
    return coincideCategoria && coincideTexto;
  });

  renderizarProductos(filtrados);
}
window.filtrarProductos = filtrarProductos;

/* ===== MODAL DE PRODUCTO ===== */
function abrirModalProducto(id) {
  productoSeleccionado = productos.find((p) => String(p.id) === String(id));
  if (!productoSeleccionado) return;

  document.getElementById("tituloModal").textContent = productoSeleccionado.nombre;
  document.getElementById("imagenModal").src = productoSeleccionado.imagen;
  document.getElementById("descripcionModal").textContent = productoSeleccionado.descripcion;
  document.getElementById("precioModal").textContent = formatearBs(productoSeleccionado.precio);

  const btnAgregar = document.getElementById("btnAgregarModal");
  if (btnAgregar) {
    if (productoSeleccionado.agotado) {
      btnAgregar.textContent = "Producto Agotado";
      btnAgregar.disabled = true;
    } else {
      btnAgregar.textContent = "Agregar al Carrito";
      btnAgregar.disabled = false;
    }
  }

  document.getElementById("modalProducto").classList.add("ventana--activa");
}
window.abrirModalProducto = abrirModalProducto;

function cerrarModalProducto() {
  document.getElementById("modalProducto").classList.remove("ventana--activa");
}
window.cerrarModalProducto = cerrarModalProducto;

function agregarDesdeModal() {
  if (productoSeleccionado && !productoSeleccionado.agotado) {
    agregarAlCarrito(productoSeleccionado.id);
    cerrarModalProducto();
  }
}
window.agregarDesdeModal = agregarDesdeModal;

/* ===== CARRITO ===== */
function agregarAlCarrito(id) {
  const producto = productos.find((p) => String(p.id) === String(id));
  if (!producto) return;

  if (producto.agotado) {
    alert("Este osito está agotado por el momento.");
    return;
  }

  const elemento = carrito.find((i) => String(i.id) === String(id));
  if (elemento) {
    elemento.cantidad++;
  } else {
    carrito.push({ ...producto, cantidad: 1 });
  }

  actualizarInterfazCarrito();
  document.getElementById("panelCarrito").classList.add("carrito--abierto");
}
window.agregarAlCarrito = agregarAlCarrito;

function cambiarCantidadCarrito(indice, delta) {
  const item = carrito[indice];
  if (!item) return;

  item.cantidad += delta;
  if (item.cantidad <= 0) {
    carrito.splice(indice, 1);
  }
  actualizarInterfazCarrito();
}
window.cambiarCantidadCarrito = cambiarCantidadCarrito;

function quitarDelCarrito(indice) {
  carrito.splice(indice, 1);
  actualizarInterfazCarrito();
}
window.quitarDelCarrito = quitarDelCarrito;

function actualizarInterfazCarrito() {
  const contenedor = document.getElementById("elementosCarrito");
  const contador = document.getElementById("contadorCarrito");
  const totalElemento = document.getElementById("totalCarrito");
  if (!contenedor || !contador || !totalElemento) return;

  contenedor.innerHTML = "";
  let total = 0;
  let cantidadTotal = 0;

  if (carrito.length === 0) {
    contenedor.innerHTML = "<p>Tu carrito está vacío 🧸</p>";
  }

  carrito.forEach((elemento, indice) => {
    const subtotal = Number(elemento.precio) * elemento.cantidad;
    total += subtotal;
    cantidadTotal += elemento.cantidad;

    const row = document.createElement("div");
    row.className = "carrito__elemento";

    const info = document.createElement("div");
    const titulo = document.createElement("div");
    titulo.className = "carrito__titulo-elemento";
    titulo.textContent = elemento.nombre;
    const precio = document.createElement("div");
    precio.className = "carrito__precio-elemento";
    precio.textContent = formatearBs(subtotal);
    info.append(titulo, precio);

    const controles = document.createElement("div");
    controles.className = "carrito__controles";

    const btnMenos = document.createElement("button");
    btnMenos.type = "button";
    btnMenos.className = "boton";
    btnMenos.textContent = "−";
    btnMenos.addEventListener("click", () => cambiarCantidadCarrito(indice, -1));

    const cant = document.createElement("span");
    cant.textContent = String(elemento.cantidad);

    const btnMas = document.createElement("button");
    btnMas.type = "button";
    btnMas.className = "boton";
    btnMas.textContent = "+";
    btnMas.addEventListener("click", () => cambiarCantidadCarrito(indice, 1));

    const btnQuitar = document.createElement("button");
    btnQuitar.type = "button";
    btnQuitar.className = "boton";
    btnQuitar.textContent = "✕";
    btnQuitar.addEventListener("click", () => quitarDelCarrito(indice));

    controles.append(btnMenos, cant, btnMas, btnQuitar);
    row.append(info, controles);
    contenedor.appendChild(row);
  });

  contador.textContent = String(cantidadTotal);
  totalElemento.textContent = formatearBs(total);
}

function alternarCarrito() {
  document.getElementById("panelCarrito").classList.toggle("carrito--abierto");
}
window.alternarCarrito = alternarCarrito;

function enviarPedidoWhatsApp() {
  if (carrito.length === 0) {
    alert("Tu carrito está vacío 🧸");
    return;
  }

  let total = 0;
  let mensaje = "¡Hola Haru Store! 🌸 Quiero pedir:\n\n";

  carrito.forEach((elemento, i) => {
    const subtotal = Number(elemento.precio) * elemento.cantidad;
    total += subtotal;
    mensaje += `${i + 1}. ${elemento.nombre} (x${elemento.cantidad}) - ${formatearBs(subtotal)}\n`;
  });

  mensaje += `\nTotal: ${formatearBs(total)}`;
  const urlWhatsApp = `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(mensaje)}`;
  window.open(urlWhatsApp, "_blank", "noopener,noreferrer");
}
window.enviarPedidoWhatsApp = enviarPedidoWhatsApp;

/* ===== MÚSICA Y MODAL ADMIN ===== */
function alternarMusica() {
  reproduciendoMusica = !reproduciendoMusica;
  document.getElementById("vinilo")?.classList.toggle("reproductor__vinilo--reproduciendo", reproduciendoMusica);
  document.getElementById("ecualizador")?.classList.toggle("reproductor__ecualizador--activo", reproduciendoMusica);
}
window.alternarMusica = alternarMusica;

function abrirModalAdmin() {
  document.getElementById("modalAdmin").classList.add("ventana--activa");
  renderizarListaAdmin();
}
window.abrirModalAdmin = abrirModalAdmin;

function cerrarModalAdmin() {
  document.getElementById("modalAdmin").classList.remove("ventana--activa");
}
window.cerrarModalAdmin = cerrarModalAdmin;

function configurarDropzoneAdmin() {
  const dropzone = document.getElementById("dropzoneImagen");
  const inputArchivo = document.getElementById("prodImagenArchivo");
  const preview = document.getElementById("previewImagenAdmin");
  const textoDrop = document.getElementById("dropzoneTexto");
  if (!dropzone || !inputArchivo) return;

  const procesarImagen = (archivo) => {
    if (!archivo || !archivo.type.startsWith("image/")) {
      alert("Selecciona o arrastra un archivo de imagen válido.");
      return;
    }

    const lector = new FileReader();
    lector.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxAncho = 600;
        let ancho = img.width;
        let alto = img.height;

        if (ancho > maxAncho) {
          alto = Math.round((alto * maxAncho) / ancho);
          ancho = maxAncho;
        }

        canvas.width = ancho;
        canvas.height = alto;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, ancho, alto);

        const dataUrl = canvas.toDataURL("image/webp", 0.8);
        window.imagenSubidaBase64 = dataUrl;

        if (preview) {
          preview.src = dataUrl;
          preview.style.display = "block";
        }
        if (textoDrop) {
          textoDrop.style.display = "none";
        }
      };
      img.src = ev.target.result;
    };
    lector.readAsDataURL(archivo);
  };

  dropzone.addEventListener("click", () => inputArchivo.click());
  dropzone.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      inputArchivo.click();
    }
  });

  dropzone.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropzone.classList.add("dropzone-imagen--activa");
  });

  dropzone.addEventListener("dragleave", () => {
    dropzone.classList.remove("dropzone-imagen--activa");
  });

  dropzone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropzone.classList.remove("dropzone-imagen--activa");
    if (e.dataTransfer.files.length > 0) {
      procesarImagen(e.dataTransfer.files[0]);
    }
  });

  inputArchivo.addEventListener("change", (e) => {
    if (e.target.files.length > 0) {
      procesarImagen(e.target.files[0]);
    }
  });
}

function alternarAgotadoLocal(idProducto) {
  const producto = productos.find((p) => String(p.id) === String(idProducto));
  if (!producto) return;
  producto.agotado = !producto.agotado;
  filtrarProductos();
  renderizarListaAdmin();
}

function eliminarProductoLocal(idProducto) {
  const indice = productos.findIndex((p) => String(p.id) === String(idProducto));
  if (indice === -1) return;
  productos.splice(indice, 1);
  filtrarProductos();
  renderizarListaAdmin();
}

window.alternarAgotadoLocal = alternarAgotadoLocal;
window.eliminarProductoLocal = eliminarProductoLocal;

function renderizarListaAdmin() {
  const contenedor = document.getElementById("listaAdminProductos");
  if (!contenedor) return;

  contenedor.innerHTML = "";
  if (productos.length === 0) {
    contenedor.innerHTML = "<p>No hay productos registrados.</p>";
    return;
  }

  productos.forEach((p) => {
    const row = document.createElement("div");
    row.className = "item-admin-producto";

    const label = document.createElement("span");
    label.textContent = p.nombre;
    if (p.agotado) {
      const tag = document.createElement("strong");
      tag.textContent = " [AGOTADO]";
      label.appendChild(tag);
    }

    const acciones = document.createElement("div");
    acciones.className = "item-admin-producto__acciones";

    const btnEstado = document.createElement("button");
    btnEstado.type = "button";
    btnEstado.className = "boton";
    btnEstado.textContent = p.agotado ? "Marcar Disponible" : "Marcar Agotado";
    btnEstado.addEventListener("click", () => window.alternarAgotadoFirebase(p.id));

    const btnEliminar = document.createElement("button");
    btnEliminar.type = "button";
    btnEliminar.className = "boton boton--peligro";
    btnEliminar.textContent = "Eliminar";
    btnEliminar.addEventListener("click", () => window.eliminarProductoFirebase(p.id));

    acciones.append(btnEstado, btnEliminar);
    row.append(label, acciones);
    contenedor.appendChild(row);
  });
}
window.renderizarListaAdmin = renderizarListaAdmin;

if (typeof window.iniciarSesionAdmin !== "function") {
  window.iniciarSesionAdmin = function () {
    document.getElementById("formularioAdmin").style.display = "none";
    document.getElementById("panelAdmin").style.display = "block";
    renderizarListaAdmin();
  };
}

if (typeof window.cerrarSesionAdmin !== "function") {
  window.cerrarSesionAdmin = function () {
    document.getElementById("formularioAdmin").style.display = "block";
    document.getElementById("panelAdmin").style.display = "none";
  };
}

if (typeof window.agregarProductoFirebase !== "function") {
  window.agregarProductoFirebase = function () {
    const nombre = document.getElementById("prodNombre")?.value.trim();
    const precio = parseFloat(document.getElementById("prodPrecio")?.value);
    const categoria = document.getElementById("prodCategoria")?.value || "videojuegos";
    const imagen = window.imagenSubidaBase64 || "";
    const descripcion = document.getElementById("prodDescripcion")?.value.trim();

    if (!nombre || isNaN(precio) || !imagen || !descripcion) {
      alert("Completa todos los campos y arrastra o selecciona una imagen.");
      return;
    }

    const nuevoId = productos.length > 0 ? Math.max(...productos.map((p) => Number(p.id) || 0)) + 1 : 1;
    productos.push({ id: nuevoId, nombre, precio, categoria, imagen, descripcion, agotado: false });
    filtrarProductos();
    renderizarListaAdmin();

    document.getElementById("prodNombre").value = "";
    document.getElementById("prodPrecio").value = "";
    document.getElementById("prodDescripcion").value = "";
    window.imagenSubidaBase64 = "";
    const preview = document.getElementById("previewImagenAdmin");
    const textoDrop = document.getElementById("dropzoneTexto");
    if (preview) { preview.src = ""; preview.style.display = "none"; }
    if (textoDrop) textoDrop.style.display = "block";
    alert("Producto agregado en esta sesión.");
  };
}

if (typeof window.alternarAgotadoFirebase !== "function") {
  window.alternarAgotadoFirebase = alternarAgotadoLocal;
}

if (typeof window.eliminarProductoFirebase !== "function") {
  window.eliminarProductoFirebase = eliminarProductoLocal;
}

/* ===== ÁRBOL NAVIDEÑO CON ESFERAS DE FOTO ===== */
const CLAVE_ESFERAS = "haruEsferasNavidad_v1";

function obtenerEsferasSeguidores() {
  try {
    const guardadas = JSON.parse(localStorage.getItem(CLAVE_ESFERAS) || "null");
    if (Array.isArray(guardadas)) return guardadas;
  } catch (_) {}

  const iniciales = [
    { id: 1, nombre: "Haru Store", foto: AVATAR_HARU_DEFECTO, color: PALETA_ESFERAS[0] }
  ];
  guardarEsferasSeguidores(iniciales);
  return iniciales;
}

function guardarEsferasSeguidores(lista) {
  try {
    localStorage.setItem(CLAVE_ESFERAS, JSON.stringify(lista));
  } catch (_) {
    alert("Se llenó el espacio de almacenamiento local del navegador. Intenta eliminar alguna esfera o usar fotos más ligeras.");
  }
}

function comprimirAvatarSeguidor(archivo, callback) {
  if (!archivo || !archivo.type.startsWith("image/")) {
    callback(AVATAR_HARU_DEFECTO);
    return;
  }
  const lector = new FileReader();
  lector.onload = (ev) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const size = 128;
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      const lado = Math.min(img.width, img.height);
      const sx = (img.width - lado) / 2;
      const sy = (img.height - lado) / 2;
      ctx.drawImage(img, sx, sy, lado, lado, 0, 0, size, size);
      callback(canvas.toDataURL("image/webp", 0.78));
    };
    img.onerror = () => callback(AVATAR_HARU_DEFECTO);
    img.src = ev.target.result;
  };
  lector.readAsDataURL(archivo);
}

function agregarEsferaSeguidor() {
  const inputNombre = document.getElementById("nombreSeguidor");
  const inputFoto = document.getElementById("fotoSeguidorArchivo");
  const selectColor = document.getElementById("colorEsfera");

  const nombre = (inputNombre?.value || "").trim() || "Seguidor Haru";
  const color = selectColor?.value || "#55FF77";
  const archivo = inputFoto?.files?.[0];

  comprimirAvatarSeguidor(archivo, (foto) => {
    const lista = obtenerEsferasSeguidores();
    lista.push({ id: Date.now(), nombre, foto, color });
    guardarEsferasSeguidores(lista);
    if (inputNombre) inputNombre.value = "";
    if (inputFoto) inputFoto.value = "";
    renderizarArbolSeguidores();
  });
}
window.agregarEsferaSeguidor = agregarEsferaSeguidor;

function eliminarEsferaSeguidor(id) {
  const lista = obtenerEsferasSeguidores().filter((item) => item.id !== id);
  guardarEsferasSeguidores(lista);
  renderizarArbolSeguidores();
}
window.eliminarEsferaSeguidor = eliminarEsferaSeguidor;

function renderizarArbolSeguidores() {
  const copa = document.getElementById("copaArbol");
  const listaEl = document.getElementById("listaEsferasSeguidores");
  const totalEl = document.getElementById("totalEsferasArbol");
  if (!copa || !listaEl) return;

  const lista = obtenerEsferasSeguidores();
  if (totalEl) totalEl.textContent = String(lista.length);

  copa.innerHTML = "";
  lista.forEach((item) => {
    const foto = item.foto || AVATAR_HARU_DEFECTO;
    const nombre = item.nombre || "Seguidor";
    const color = item.color || "#55FF77";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "esfera-seguidor";
    btn.style.setProperty("--color-esfera", color);
    btn.title = nombre;
    btn.addEventListener("click", () => alert(nombre));

    const img = document.createElement("img");
    img.src = foto;
    img.alt = nombre;

    btn.appendChild(img);
    copa.appendChild(btn);
  });

  listaEl.innerHTML = "";
  lista.forEach((item) => {
    const row = document.createElement("div");
    row.className = "arbol-navidad__item";

    const left = document.createElement("span");
    left.style.cssText = "display:flex;align-items:center;gap:8px;min-width:0;";

    const img = document.createElement("img");
    img.src = item.foto || AVATAR_HARU_DEFECTO;
    img.alt = "";
    img.style.cssText = "width:26px;height:26px;border-radius:50%;object-fit:cover;";

    const label = document.createElement("span");
    label.style.cssText = "overflow:hidden;text-overflow:ellipsis;white-space:nowrap;";
    label.textContent = item.nombre || "Seguidor";

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "boton boton--peligro";
    delBtn.textContent = "✕";
    delBtn.addEventListener("click", () => eliminarEsferaSeguidor(item.id));

    left.append(img, label);
    row.append(left, delBtn);
    listaEl.appendChild(row);
  });
}

/* ===== RESPALDO DE EVENTOS Y BUSCADOR ===== */
function asegurarEventosHaru() {
  const btnCatalogo = document.querySelector(".inicio-synthwave__btn");
  if (btnCatalogo && !btnCatalogo.dataset.haruBound) {
    btnCatalogo.dataset.haruBound = "1";
    btnCatalogo.addEventListener("click", (e) => {
      e.preventDefault();
      mostrarTienda();
    });
  }

  const buscador = document.getElementById("entradaBusqueda");
  if (buscador) {
    buscador.setAttribute("autocomplete", "off");
    if (buscador.value.includes("@")) buscador.value = "";
  }
}

/* ===== LLUVIA DE NIEVE (ACTIVA FUERA DE #seccionInicio) ===== */
(function iniciarNieveHaru() {
  const canvas = document.getElementById("canvasNieve");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let ancho = 0;
  let alto = 0;
  const copos = Array.from({ length: 95 }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    r: 1.2 + Math.random() * 2.6,
    vy: 0.7 + Math.random() * 1.5,
    vx: (Math.random() - 0.5) * 0.7
  }));

  function redimensionar() {
    ancho = canvas.width = window.innerWidth;
    alto = canvas.height = window.innerHeight;
  }

  function animar() {
    if (nieveActiva) {
      ctx.clearRect(0, 0, ancho, alto);
      ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
      for (const c of copos) {
        c.y += c.vy;
        c.x += c.vx + Math.sin(c.y * 0.02) * 0.25;
        if (c.y > alto) {
          c.y = -8;
          c.x = Math.random() * ancho;
        }
        if (c.x > ancho) c.x = 0;
        if (c.x < 0) c.x = ancho;
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    requestAnimationFrame(animar);
  }

  window.addEventListener("resize", redimensionar);
  redimensionar();
  requestAnimationFrame(animar);
})();

/* ===== ANIMACIÓN DE ESTRELLAS (PORTADA HARU STORE) ===== */
let estrellasHaruIniciadas = false;

function iniciarEstrellasHaru() {
  if (estrellasHaruIniciadas) return;
  const canvas = document.getElementById("canvasEstrellas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  estrellasHaruIniciadas = true;

  let ancho = 0;
  let alto = 0;
  let estrellas = [];
  const CANTIDAD_ESTRELLAS = 160;

  function redimensionar() {
    const rect = canvas.parentElement?.getBoundingClientRect();
    ancho = Math.max(1, Math.floor(rect?.width || window.innerWidth));
    alto = Math.max(1, Math.floor(rect?.height || window.innerHeight));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = ancho * dpr;
    canvas.height = alto * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function crearEstrella() {
    const cx = ancho * 0.5;
    const cy = alto * 0.34;
    const angulo = Math.random() * Math.PI * 2;
    const distancia = Math.random() * Math.max(ancho, alto) * 0.45;
    return {
      x: cx + Math.cos(angulo) * distancia,
      y: cy + Math.sin(angulo) * distancia,
      vx: Math.cos(angulo),
      vy: Math.sin(angulo),
      velocidad: 0.9 + Math.random() * 2.2,
      tamano: 1.2 + Math.random() * 2.0,
      brillo: Math.random(),
      esVerde: Math.random() < 0.22
    };
  }

  function inicializar() {
    redimensionar();
    estrellas = Array.from({ length: CANTIDAD_ESTRELLAS }, crearEstrella);
  }

  function animar() {
    const inicio = document.getElementById("seccionInicio");
    const visible = !inicio || getComputedStyle(inicio).display !== "none";

    if (visible) {
      ctx.clearRect(0, 0, ancho, alto);
      const cx = ancho * 0.5;
      const cy = alto * 0.34;

      for (const s of estrellas) {
        s.x += s.vx * s.velocidad;
        s.y += s.vy * s.velocidad;
        s.velocidad *= 1.012;
        s.brillo += 0.04;

        const colaX = s.x - s.vx * (s.velocidad * 9);
        const colaY = s.y - s.vy * (s.velocidad * 9);
        const alfa = 0.7 + Math.sin(s.brillo) * 0.3;

        ctx.beginPath();
        ctx.moveTo(colaX, colaY);
        ctx.lineTo(s.x, s.y);
        ctx.strokeStyle = s.esVerde
          ? `rgba(85, 255, 119, ${alfa})`
          : `rgba(255, 255, 255, ${alfa})`;
        ctx.lineWidth = s.tamano;
        ctx.stroke();

        if (s.x < -40 || s.x > ancho + 40 || s.y < -40 || s.y > alto + 40) {
          const angulo = Math.random() * Math.PI * 2;
          s.x = cx + Math.cos(angulo) * 10;
          s.y = cy + Math.sin(angulo) * 10;
          s.vx = Math.cos(angulo);
          s.vy = Math.sin(angulo);
          s.velocidad = 0.8 + Math.random() * 1.4;
        }
      }
    }

    requestAnimationFrame(animar);
  }

  window.addEventListener("resize", redimensionar);
  inicializar();
  requestAnimationFrame(animar);
}

renderizarProductos(productos);
