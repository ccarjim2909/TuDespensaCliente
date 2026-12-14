import { obtenerSesion } from "./almacen.js";

export function obtenerNombreCategoria(categorias, categoriaId) {
  for (let i = 0; i < categorias.length; i = i + 1) {
    const categoriaActual = categorias[i];

    if (categoriaActual.id === categoriaId) {
      return categoriaActual.nombre;
    }
  }
  return "Sin categoría";
}

export function renderizarListadoAlimentos(contenedor, alimentos, categorias, panelDetalle, onBorrar) {
  const sesion = obtenerSesion();
  contenedor.innerHTML = "";

  alimentos.forEach((alimento) => {
    const li = document.createElement("li");
    li.className = "o-cuadricula__item";

    const nombreCategoria = obtenerNombreCategoria(categorias, alimento.categoriaId);
    const imagenSrc = alimento.imagen || "";

    li.innerHTML = `
      <article class="tarjeta-alimento" data-id="${alimento.id}">
        <figure class="tarjeta-alimento__imagen">
          <img src="${imagenSrc}" alt="${alimento.nombre}" class="tarjeta-alimento__imagen-img">
        </figure>
        <h3 class="tarjeta-alimento__nombre">${alimento.nombre}</h3>
        <p class="tarjeta-alimento__categoria">${nombreCategoria}</p>
        <button type="button" class="tarjeta-alimento__detalle boton boton--secundario boton--pequeno">Ver ficha</button>
        ${sesion ? "<button type=\"button\" class=\"tarjeta-alimento__borrar boton boton--oscuro boton--pequeno\" data-id=\"" + alimento.id + "\">Borrar</button>" : ""}
      </article>
    `;

    const btnDetalle = li.querySelector(".tarjeta-alimento__detalle");
    btnDetalle.addEventListener("click", (evento) => {
      evento.stopPropagation();
      renderizarDetalleAlimento(panelDetalle, alimento, categorias);
      panelDetalle.scrollIntoView({ behavior: "smooth" });
    });

    if (onBorrar) {
      const btnBorrar = li.querySelector(".tarjeta-alimento__borrar");
      if (btnBorrar) {
        btnBorrar.addEventListener("click", (evento) => {
          evento.stopPropagation();
          onBorrar(String(alimento.id));
        });
      }
    }

    contenedor.appendChild(li);
  });
}

export function renderizarDetalleAlimento(contenedorDetalle, alimento, categorias) {
  const nombreCategoria = obtenerNombreCategoria(categorias, alimento.categoriaId);

  contenedorDetalle.innerHTML = `
    <article class="ficha-detalle">
      <header class="ficha-detalle__cabecera">
        <h2 class="ficha-detalle__titulo">${alimento.nombre}</h2>
        <span class="ficha-detalle__etiqueta">${nombreCategoria}</span>
      </header>
      <section class="ficha-detalle__cuerpo">
        <dl class="ficha-detalle__datos">
          <dt>Cantidad disponible:</dt>
          <dd>${alimento.cantidad}</dd>
          <dt>Ubicación:</dt>
          <dd>${alimento.ubicacion}</dd>
          <dt>Fecha de caducidad:</dt>
          <dd>${alimento.caducidad}</dd>
          <dt>Notas:</dt>
          <dd>${alimento.notas}</dd>
        </dl>
        <figure class="ficha-detalle__imagen">
          <img src="${alimento.imagen || "img/chef-hat.svg"}" alt="${alimento.nombre}" class="ficha-detalle__imagen-img">
        </figure>
      </section>
    </article>
  `;
  contenedorDetalle.hidden = false;
}

export function renderizarUsuarios(contenedor, usuarios, contadorElemento) {
  contenedor.innerHTML = "";

  if (contadorElemento) {
    contadorElemento.textContent = usuarios.length + (usuarios.length === 1 ? " usuario" : " usuarios");
  }

  if (usuarios.length === 0) {
    const liVacio = document.createElement("li");
    liVacio.className = "o-cuadricula__item";
    liVacio.innerHTML = "<p>No hay usuarios registrados todavía.</p>";
    contenedor.appendChild(liVacio);
    return;
  }

  for (let i = 0; i < usuarios.length; i = i + 1) {
    const u = usuarios[i];
    const li = document.createElement("li");
    li.className = "o-cuadricula__item";

    li.innerHTML = `
      <article class="tarjeta-registro" data-id="${u.id}">
        <header>
          <h3 class="tarjeta-registro__titulo">@${u.usuario}</h3>
          <p class="tarjeta-registro__dato">${u.email}</p>
        </header>
        <p class="tarjeta-registro__dato">Nacimiento: ${u.fechaNacimiento}</p>
        <p class="tarjeta-registro__dato">Condiciones aceptadas: ${u.condiciones ? "Sí" : "No"}</p>
        <footer class="tarjeta-registro__acciones">
          <button type="button" class="boton boton--secundario boton--pequeno" data-accion="editar" data-id="${u.id}">Editar</button>
          <button type="button" class="boton boton--oscuro boton--pequeno" data-accion="borrar" data-id="${u.id}">Borrar</button>
        </footer>
      </article>
    `;

    contenedor.appendChild(li);
  }
}

export function renderizarMensajes(contenedor, mensajes, contadorElemento) {
  contenedor.innerHTML = "";

  if (contadorElemento) {
    contadorElemento.textContent = mensajes.length + (mensajes.length === 1 ? " mensaje" : " mensajes");
  }

  if (mensajes.length === 0) {
    const liVacio = document.createElement("li");
    liVacio.className = "o-cuadricula__item";
    liVacio.innerHTML = "<p>No hay mensajes enviados todavía.</p>";
    contenedor.appendChild(liVacio);
    return;
  }

  for (let i = 0; i < mensajes.length; i = i + 1) {
    const m = mensajes[i];
    const li = document.createElement("li");
    li.className = "o-cuadricula__item";
    const infoTelefono = m.telefono ? m.telefono + (m.prefieroLlamada ? " (Llamar)" : "") : "No indicado";

    li.innerHTML = `
      <article class="tarjeta-registro" data-id="${m.id}">
        <header>
          <h3 class="tarjeta-registro__titulo">${m.motivo}</h3>
          <p class="tarjeta-registro__dato">${m.nombre} · ${m.email}</p>
        </header>
        <p class="tarjeta-registro__dato">Teléfono: ${infoTelefono}</p>
        <p class="tarjeta-registro__dato">${m.mensaje}</p>
        <footer class="tarjeta-registro__acciones">
          <button type="button" class="boton boton--oscuro boton--pequeno" data-accion="borrar" data-id="${m.id}">Borrar</button>
        </footer>
      </article>
    `;

    contenedor.appendChild(li);
  }
}

export function mostrarEstadoListado(contenedor, tipo, mensaje) {
  contenedor.innerHTML = "";
  const li = document.createElement("li");
  li.className = "o-cuadricula__item";
  li.innerHTML = "<p class=\"listado__estado listado__estado--" + tipo + "\">" + mensaje + "</p>";
  contenedor.appendChild(li);
}
