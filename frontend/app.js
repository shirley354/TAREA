const API_URL = "http://localhost:3000/api";
let carrito = [];

// ------------------- HELPER -------------------
function getCantidad(item) { return item.cantidad || 1; }
function getSubtotal(item) { return item.precio * getCantidad(item); }

// ------------------- CARGAR PRODUCTOS -------------------
async function cargarProductos() {
  try {
    const res = await fetch(`${API_URL}/productos`);
    const productos = await res.json();
    const cont = document.getElementById("productos");
    cont.innerHTML = "";
    productos.forEach(p => {
      const div = document.createElement("div");
      div.className = "producto";
      div.innerHTML = `
        <img src="${p.imagen}" alt="${p.nombre}">
        <h3>${p.nombre}</h3>
        <p>${p.descripcion}</p>
        <p><strong>S/. ${p.precio.toFixed(2)}</strong></p>
        <button onclick="agregarCarrito(${p.id}, '${p.nombre}', ${p.precio})">Agregar al Carrito</button>
      `;
      cont.appendChild(div);
    });
  } catch (err) {
    console.error(err);
    
  }
}

// ------------------- CARRITO -------------------
function agregarCarrito(id, nombre, precio) {
  const existente = carrito.find(c => c.id === id);
  if (existente) {
    existente.cantidad++;
  } else {
    carrito.push({ id, nombre, precio, cantidad: 1 });
  }
  renderCarrito();
  mostrarToast(`${nombre} agregado al carrito ✅`);
}

function renderCarrito() {
    const ul = document.getElementById("lista-carrito");
       ul.innerHTML = ""; 

    carrito.forEach((c, i) => {
        const li = document.createElement("li");
        li.innerHTML = `
          ${c.nombre} x${c.cantidad || 1} = S/. ${(c.precio * (c.cantidad || 1)).toFixed(2)}
          <button onclick="editarCantidad(${i})">✏️</button>
          <button onclick="eliminarCarrito(${i})">🗑️</button>
        `;
        ul.appendChild(li);
    });

    // Actualizar total
    const total = carrito.reduce((acc, item) => acc + (item.precio * getCantidad(item)), 0);
    document.getElementById("total").innerHTML = `<strong>Total: S/. ${total.toFixed(2)}</strong>`;

    // Activar o desactivar el botón de pago
    document.getElementById("hacer-pedido").disabled = carrito.length === 0;
}


function editarCantidad(i) {
  const nueva = parseInt(prompt("Nueva cantidad:", carrito[i].cantidad));
  if (nueva > 0) {
    carrito[i].cantidad = nueva;
    renderCarrito();
  }
}

function eliminarCarrito(i) {
  carrito.splice(i, 1);
  renderCarrito();
}

// ------------------- MODAL DE PAGO -------------------
const modal = document.getElementById("modal-pago");
document.getElementById("hacer-pedido").onclick = () => { abrirModal(); };

function abrirModal() {
  modal.style.display = "flex";
  document.getElementById("detalle-pago").innerHTML = "";
  document.getElementById("confirmar-pago-btn").style.display = "none";
}

function cerrarModal() {
  modal.style.display = "none";
  document.getElementById("detalle-pago").innerHTML = "";
  document.getElementById("confirmar-pago-btn").style.display = "none";
}

// Opciones de pago
function pagoEfectivo() {
  document.getElementById("detalle-pago").innerHTML = `
    📦 Pagarás en efectivo al recibir tu pedido.
  `;
  document.getElementById("confirmar-pago-btn").style.display = "block";
}

function pagoYape() {
  document.getElementById("detalle-pago").innerHTML = `
    📱 Paga con Yape/Plin al número: <strong>+51 901882861</strong> <br>
    Escanea el QR:<br>
    <img src="img/QR.jpg" alt="QR Yape/Plin" style="width:150px; margin-top:10px;">
  `;
  document.getElementById("confirmar-pago-btn").style.display = "block";
}

function pagoTarjeta() {
  document.getElementById("detalle-pago").innerHTML = `
    💳 Ingresa los números de tu tarjeta:<br>
    <input type="text" placeholder="XXXX-XXXX-XXXX-XXXX" id="tarjeta-input">
  `;
  document.getElementById("confirmar-pago-btn").style.display = "block";
}

// Confirmar pago
async function confirmarPagoModal() {
  const btn = document.getElementById("confirmar-pago-btn");
  btn.disabled = true;

  // Aquí podrías validar la tarjeta si se desea
  alert("✅ Pago realizado con éxito. ¡Gracias por tu compra!");

  // Guardar pedido en la BD
  await hacerPedido();

  cerrarModal();
}


// ------------------- TOASTS -------------------
function mostrarToast(mensaje) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = mensaje;
  document.body.appendChild(toast);
  setTimeout(() => { toast.remove(); }, 2000);
}

// ------------------- INICIALIZACIÓN -------------------
cargarProductos();
cargarPedidos();
