import {
  obtenerTodos,
  obtenerPorId,
  crear,
  actualizar,
  borrar,
  obtenerSesion,
  guardarSesion,
  limpiarSesion
} from "./almacen.js";
import {
  renderizarListadoAlimentos,
  renderizarUsuarios,
  renderizarMensajes,
  mostrarEstadoListado
} from "./ui.js";
import {
  validarUsuario,
  validarEmail,
  validarFechaNacimiento,
  validarContrasena,
  validarRepetirContrasena,
  validarAceptacion,
  validarCampoObligatorio,
  validarTelefono,
  validarMotivo,
  validarMensaje
} from "./validacion.js";

function guardarCookie(nombre, valor, diasCaducidad) {
  const fecha = new Date();
  fecha.setTime(fecha.getTime() + diasCaducidad * 24 * 60 * 60 * 1000);
  const expiracion = "expires=" + fecha.toUTCString();
  document.cookie = nombre + "=" + encodeURIComponent(valor) + ";" + expiracion + ";path=/;SameSite=Lax";
}

function leerCookie(nombre) {
  const prefijo = nombre + "=";
  const partes = document.cookie.split(";");
  let resultado = "";
  let i = 0;

  while (i < partes.length && resultado === "") {
    const c = partes[i].trim();
    if (c.indexOf(prefijo) === 0) {
      resultado = decodeURIComponent(c.substring(prefijo.length));
    }
    i = i + 1;
  }

  return resultado;
}

function mostrarEstadoCampo(campo, mensajeError) {
  const idError = campo.getAttribute("aria-describedby");
  const contenedorError = idError ? document.getElementById(idError.split(" ")[0]) : null;

  if (mensajeError !== null) {
    campo.setAttribute("aria-invalid", "true");
    if (contenedorError) {
      contenedorError.textContent = mensajeError;
    }
  } else {
    campo.setAttribute("aria-invalid", "false");
    if (contenedorError) {
      contenedorError.textContent = "";
    }
  }
}

function limpiarEstadoFormulario(formulario) {
  const campos = formulario.querySelectorAll("input, select, textarea");
  for (let i = 0; i < campos.length; i = i + 1) {
    campos[i].dataset.tocado = "false";
    campos[i].removeAttribute("aria-invalid");
    const idError = campos[i].getAttribute("aria-describedby");
    if (idError) {
      const span = document.getElementById(idError.split(" ")[0]);
      if (span) {
        span.textContent = "";
      }
    }
  }
}

function obtenerElementoErrorGlobal(formulario, id) {
  let elemento = document.getElementById(id);
  if (!elemento) {
    elemento = document.createElement("p");
    elemento.id = id;
    elemento.className = "formulario-auth__error";
    elemento.setAttribute("role", "alert");
    formulario.parentElement.insertBefore(elemento, formulario.nextSibling);
  }
  return elemento;
}

function mostrarErrorGlobal(formulario, id, mensaje) {
  const elemento = obtenerElementoErrorGlobal(formulario, id);
  elemento.textContent = mensaje;
}

function limpiarErrorGlobal(id) {
  const elemento = document.getElementById(id);
  if (elemento) {
    elemento.textContent = "";
  }
}

function pedirConfirmacion(mensaje, callbackAceptar) {
  const dialogo = document.getElementById("dialogo-confirmacion");

  if (!dialogo || typeof dialogo.showModal !== "function") {
    if (window.confirm(mensaje)) {
      callbackAceptar();
    }
    return;
  }

  const texto = document.getElementById("dialogo-confirmacion-texto");
  const btnCancelar = document.getElementById("btn-dialogo-cancelar");
  const btnAceptar = document.getElementById("btn-dialogo-aceptar");

  texto.textContent = mensaje;

  btnCancelar.onclick = () => {
    dialogo.close();
  };

  btnAceptar.onclick = () => {
    dialogo.close();
    callbackAceptar();
  };

  dialogo.showModal();
}

function obtenerMensajeError(error) {
  if (error instanceof TypeError && /failed to fetch/i.test(error.message)) {
    return "No se ha podido conectar con el servidor. Comprueba que la API está encendida.";
  }
  return error.message;
}

let recargarInventario = null;

function obtenerBotonAccion() {
  return document.querySelector(".cabecera__accion");
}

function obtenerContenedorSesion() {
  return document.querySelector(".cabecera__sesion");
}

function crearContenedorSesion(usuario) {
  const contenedor = document.createElement("div");
  contenedor.className = "cabecera__sesion";
  contenedor.innerHTML =
    "<span class=\"cabecera__usuario\">@" + usuario.usuario + "</span>" +
    "<button type=\"button\" class=\"boton boton--secundario boton--mediano cabecera__cerrar-sesion\">Cerrar sesión</button>";
  const btnCerrar = contenedor.querySelector(".cabecera__cerrar-sesion");
  btnCerrar.addEventListener("click", () => {
    limpiarSesion();
    actualizarCabeceraSesion();
    aplicarRestriccionesSesion();
    if (typeof recargarInventario === "function") {
      recargarInventario();
    }
  });
  return contenedor;
}

function crearBotonAccion() {
  const boton = document.createElement("a");
  boton.href = "#/acceso";
  boton.className = "cabecera__accion boton boton--secundario boton--mediano";
  boton.textContent = "Iniciar sesión";
  return boton;
}

function actualizarCabeceraSesion() {
  const sesion = obtenerSesion();
  const contenedorSesion = obtenerContenedorSesion();
  const botonAccion = obtenerBotonAccion();

  if (sesion) {
    if (!contenedorSesion && botonAccion) {
      botonAccion.replaceWith(crearContenedorSesion(sesion));
    } else if (contenedorSesion) {
      contenedorSesion.querySelector(".cabecera__usuario").textContent = "@" + sesion.usuario;
    }
  } else {
    if (contenedorSesion) {
      contenedorSesion.replaceWith(crearBotonAccion());
    } else if (!botonAccion) {
      const cabecera = document.querySelector(".cabecera");
      if (cabecera) {
        cabecera.appendChild(crearBotonAccion());
      }
    }
  }
}

function aplicarRestriccionesSesion() {
  const sesion = obtenerSesion();
  const formulario = document.querySelector(".formulario-ingrediente");
  const aviso = document.querySelector(".inventario-sesion-requerida");
  const botonesBorrar = document.querySelectorAll(".tarjeta-alimento__borrar");

  if (!formulario || !aviso) {
    return;
  }

  if (sesion) {
    aviso.hidden = true;
    formulario.hidden = false;
    const campos = formulario.querySelectorAll("input, select, button");
    for (let i = 0; i < campos.length; i = i + 1) {
      campos[i].disabled = false;
    }
    for (let i = 0; i < botonesBorrar.length; i = i + 1) {
      botonesBorrar[i].disabled = false;
    }
  } else {
    aviso.hidden = false;
    formulario.hidden = true;
    const campos = formulario.querySelectorAll("input, select, button");
    for (let i = 0; i < campos.length; i = i + 1) {
      campos[i].disabled = true;
    }
    for (let i = 0; i < botonesBorrar.length; i = i + 1) {
      botonesBorrar[i].disabled = true;
    }
  }
}

async function inicializarAcceso() {
  const form = document.getElementById("formulario-acceso");
  if (!form) {
    return;
  }

  const inputUsuario = document.getElementById("acceso-usuario");
  const inputEmail = document.getElementById("acceso-email");

  const camposValidables = [inputUsuario, inputEmail];

  function validarUnCampo(campo) {
    let error = null;

    if (campo === inputUsuario) {
      error = validarUsuario(campo.value, campo);
    } else if (campo === inputEmail) {
      error = validarEmail(campo.value, campo);
    }

    mostrarEstadoCampo(campo, error);
    return error === null;
  }

  for (let i = 0; i < camposValidables.length; i = i + 1) {
    const campo = camposValidables[i];

    campo.addEventListener("blur", () => {
      campo.dataset.tocado = "true";
      validarUnCampo(campo);
    });

    const eventoTiempoReal = "input";
    campo.addEventListener(eventoTiempoReal, () => {
      if (campo.dataset.tocado === "true") {
        validarUnCampo(campo);
      }
    });
  }

  async function cargarUsuariosConParametros(usuario, email) {
    const parametros = new URLSearchParams();
    parametros.append("usuario", usuario);
    parametros.append("email", email);
    return await obtenerTodos("usuarios", parametros);
  }

  form.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    limpiarErrorGlobal("error-acceso-global");

    let primerInvalido = null;

    for (let i = 0; i < camposValidables.length; i = i + 1) {
      const campo = camposValidables[i];
      campo.dataset.tocado = "true";
      const esValido = validarUnCampo(campo);

      if (!esValido && primerInvalido === null) {
        primerInvalido = campo;
      }
    }

    if (primerInvalido !== null) {
      primerInvalido.focus();
      return;
    }

    try {
      const usuarios = await cargarUsuariosConParametros(inputUsuario.value.trim(), inputEmail.value.trim());

      if (usuarios.length === 0) {
        mostrarErrorGlobal(form, "error-acceso-global", "No existe ningún usuario con ese nombre y correo electrónico.");
        return;
      }

      guardarSesion(usuarios[0]);
      if (typeof window.actualizarCabeceraSesionSPA === "function") {
        window.actualizarCabeceraSesionSPA();
      }
      location.hash = "/inventario";
    } catch (error) {
      const mensaje = obtenerMensajeError(error);
      mostrarErrorGlobal(form, "error-acceso-global", mensaje);
    }
  });
}


let inventarioInicializado = false;

async function inicializarInventario() {
  if (inventarioInicializado) {
    await cargarAlimentos();
    aplicarRestriccionesSesion();
    return;
  }

  const listaStock = document.getElementById("lista-alimentos");
  const contadorStock = document.querySelector(".inventario-stock__contador");
  const panelDetalle = document.querySelector("#detalle-alimento");

  if (!listaStock || !panelDetalle) {
    return;
  }

  const inputBuscador = document.getElementById("buscador-alimentos");
  const selectCategoria = document.getElementById("filtro-categoria");
  const selectOrden = document.getElementById("orden-alimentos");

  let temporizadorDebounce = null;

  async function cargarCategorias() {
    try {
      const categorias = await obtenerTodos("categorias");

      if (selectCategoria) {
        selectCategoria.innerHTML = "<option value=\"\">Todas las categorías</option>";
        categorias.forEach((categoria) => {
          const option = document.createElement("option");
          option.value = categoria.id;
          option.textContent = categoria.nombre;
          selectCategoria.appendChild(option);
        });
      }

      const selectFormulario = document.getElementById("alimento-categoria");
      if (selectFormulario) {
        selectFormulario.innerHTML = "<option value=\"\">Selecciona una categoría</option>";
        categorias.forEach((categoria) => {
          const option = document.createElement("option");
          option.value = categoria.id;
          option.textContent = categoria.nombre;
          selectFormulario.appendChild(option);
        });
      }

      return categorias;
    } catch (error) {
      mostrarEstadoListado(listaStock, "error", obtenerMensajeError(error));
      return [];
    }
  }

  function obtenerParametros() {
    const parametros = new URLSearchParams();

    if (inputBuscador && inputBuscador.value.trim() !== "") {
      parametros.append("q", inputBuscador.value.trim());
    }

    if (selectCategoria && selectCategoria.value !== "") {
      parametros.append("categoriaId", selectCategoria.value);
    }

    if (selectOrden && selectOrden.value !== "") {
      const partes = selectOrden.value.split("&");
      for (let i = 0; i < partes.length; i = i + 1) {
        const [clave, valor] = partes[i].split("=");
        parametros.append(clave, valor);
      }
    }

    return parametros;
  }

  async function cargarAlimentos() {
    try {
      mostrarEstadoListado(listaStock, "cargando", "Cargando alimentos...");
      const parametros = obtenerParametros();
      const alimentos = await obtenerTodos("alimentos", parametros);

      if (contadorStock) {
        contadorStock.textContent = alimentos.length + " alimentos";
      }

      const categorias = await obtenerTodos("categorias");
      renderizarListadoAlimentos(listaStock, alimentos, categorias, panelDetalle, manejarBorrarAlimento);
      limpiarErrorGlobal("error-alimento-global");
    } catch (error) {
      mostrarEstadoListado(listaStock, "error", obtenerMensajeError(error));
    }
  }

  async function manejarBorrarAlimento(id) {
    pedirConfirmacion("¿Seguro que quieres eliminar este alimento?", async () => {
      try {
        await borrar("alimentos", id);
        await cargarAlimentos();
      } catch (error) {
        mostrarEstadoListado(listaStock, "error", obtenerMensajeError(error));
      }
    });
  }

  await cargarCategorias();

  if (inputBuscador) {
    inputBuscador.addEventListener("input", () => {
      clearTimeout(temporizadorDebounce);
      temporizadorDebounce = setTimeout(() => {
        cargarAlimentos();
      }, 250);
    });
  }

  if (selectCategoria) {
    selectCategoria.addEventListener("change", () => {
      cargarAlimentos();
    });
  }

  if (selectOrden) {
    selectOrden.addEventListener("change", () => {
      cargarAlimentos();
    });
  }

  await cargarAlimentos();

  const form = document.querySelector(".formulario-ingrediente");
  if (form) {
    const inputNombre = document.getElementById("alimento-nombre");
    const selectCat = document.getElementById("alimento-categoria");
    const inputCantidad = document.getElementById("alimento-cantidad");
    const inputCaducidad = document.getElementById("alimento-caducidad");
    const selectUbicacion = document.getElementById("alimento-ubicacion");

    const camposValidables = [inputNombre, selectCat, inputCantidad, inputCaducidad, selectUbicacion];

    function validarUnCampo(campo) {
      let error = null;

      if (campo === inputNombre || campo === inputCantidad || campo === inputCaducidad) {
        error = validarCampoObligatorio(campo.value, campo);
      } else if (campo === selectCat || campo === selectUbicacion) {
        error = validarCampoObligatorio(campo.value, campo);
      }

      mostrarEstadoCampo(campo, error);
      return error === null;
    }

    for (let i = 0; i < camposValidables.length; i = i + 1) {
      const campo = camposValidables[i];
      const eventoTiempoReal = campo.tagName === "SELECT" ? "change" : "input";

      campo.addEventListener("blur", () => {
        campo.dataset.tocado = "true";
        validarUnCampo(campo);
      });

      campo.addEventListener(eventoTiempoReal, () => {
        if (campo.dataset.tocado === "true") {
          validarUnCampo(campo);
        }
      });
    }

    form.addEventListener("submit", async (evento) => {
      evento.preventDefault();
      limpiarErrorGlobal("error-alimento-global");

      let primerInvalido = null;

      for (let i = 0; i < camposValidables.length; i = i + 1) {
        const campo = camposValidables[i];
        campo.dataset.tocado = "true";
        const esValido = validarUnCampo(campo);

        if (!esValido && primerInvalido === null) {
          primerInvalido = campo;
        }
      }

      if (primerInvalido !== null) {
        primerInvalido.focus();
        return;
      }

      const nuevoAlimento = {
        nombre: inputNombre.value.trim(),
        categoriaId: Number(selectCat.value),
        cantidad: inputCantidad.value.trim(),
        caducidad: inputCaducidad.value,
        ubicacion: selectUbicacion.value
      };

      try {
        await crear("alimentos", nuevoAlimento);

        form.reset();
        limpiarEstadoFormulario(form);
        limpiarErrorGlobal("error-alimento-global");
        await cargarAlimentos();
      } catch (error) {
        const mensaje = obtenerMensajeError(error);
        mostrarErrorGlobal(form, "error-alimento-global", mensaje);
      }
    });
  }

  aplicarRestriccionesSesion();
  recargarInventario = cargarAlimentos;
  inventarioInicializado = true;
}

async function inicializarRegistro() {
  const form = document.getElementById("formulario-registro");
  if (!form) {
    return;
  }

  const inputId = document.getElementById("registro-id");
  const inputUsuario = document.getElementById("registro-usuario");
  const inputEmail = document.getElementById("registro-email");
  const inputFecha = document.getElementById("registro-fecha");
  const inputPassword = document.getElementById("registro-password");
  const inputConfirmar = document.getElementById("registro-confirmar");
  const inputCondiciones = document.getElementById("registro-condiciones");

  const btnSubmit = document.getElementById("btn-submit-registro");
  const btnCancelarEdicion = document.getElementById("btn-cancelar-edicion");
  const listaUsuarios = document.getElementById("lista-usuarios");
  const contadorUsuarios = document.getElementById("contador-usuarios");

  const camposValidables = [
    inputUsuario,
    inputEmail,
    inputFecha,
    inputPassword,
    inputConfirmar,
    inputCondiciones
  ];

  function validarUnCampo(campo) {
    let error = null;

    if (campo === inputUsuario) {
      error = validarUsuario(campo.value, campo);
    } else if (campo === inputEmail) {
      error = validarEmail(campo.value, campo);
    } else if (campo === inputFecha) {
      error = validarFechaNacimiento(campo.value, campo);
    } else if (campo === inputPassword) {
      error = validarContrasena(campo.value, campo);
      if (inputConfirmar.dataset.tocado === "true") {
        mostrarEstadoCampo(
          inputConfirmar,
          validarRepetirContrasena(inputConfirmar.value, inputPassword.value, inputConfirmar)
        );
      }
    } else if (campo === inputConfirmar) {
      error = validarRepetirContrasena(campo.value, inputPassword.value, campo);
    } else if (campo === inputCondiciones) {
      error = validarAceptacion(campo.checked, campo);
    }

    mostrarEstadoCampo(campo, error);
    return error === null;
  }

  for (let i = 0; i < camposValidables.length; i = i + 1) {
    const campo = camposValidables[i];

    campo.addEventListener("blur", () => {
      campo.dataset.tocado = "true";
      validarUnCampo(campo);
    });

    const eventoTiempoReal = campo.type === "checkbox" || campo.type === "date" ? "change" : "input";
    campo.addEventListener(eventoTiempoReal, () => {
      if (campo.dataset.tocado === "true") {
        validarUnCampo(campo);
      }
    });
  }

  function salirModoEdicion() {
    form.reset();
    inputId.value = "";
    btnSubmit.textContent = "Crear cuenta";
    btnCancelarEdicion.hidden = true;
    limpiarEstadoFormulario(form);
    limpiarErrorGlobal("error-registro-global");
  }

  btnCancelarEdicion.addEventListener("click", () => {
    salirModoEdicion();
  });

  async function cargarUsuarios() {
    try {
      mostrarEstadoListado(listaUsuarios, "cargando", "Cargando...");
      const usuarios = await obtenerTodos("usuarios");
      renderizarUsuarios(listaUsuarios, usuarios, contadorUsuarios);
      limpiarErrorGlobal("error-registro-global");
    } catch {
      mostrarEstadoListado(listaUsuarios, "error", "No se pudo cargar los usuarios. ¿Está el servidor API encendido?");
    }
  }

  await cargarUsuarios();

  form.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    let primerInvalido = null;

    for (let i = 0; i < camposValidables.length; i = i + 1) {
      const campo = camposValidables[i];
      campo.dataset.tocado = "true";
      const esValido = validarUnCampo(campo);

      if (!esValido && primerInvalido === null) {
        primerInvalido = campo;
      }
    }

    if (primerInvalido !== null) {
      primerInvalido.focus();
      return;
    }

    const fechaISO = new Date(inputFecha.value + "T00:00:00").toISOString().split("T")[0];

    const datosUsuario = {
      usuario: inputUsuario.value.trim(),
      email: inputEmail.value.trim(),
      fechaNacimiento: fechaISO,
      condiciones: Boolean(inputCondiciones.checked)
    };

    try {
      if (inputId.value !== "") {
        await actualizar("usuarios", inputId.value, datosUsuario);
      } else {
        await crear("usuarios", datosUsuario);
      }

      salirModoEdicion();
      await cargarUsuarios();
    } catch (error) {
      mostrarErrorGlobal(form, "error-registro-global", error.message);
    }
  });

  listaUsuarios.addEventListener("click", async (evento) => {
    const boton = evento.target.closest("button[data-accion]");
    if (!boton) {
      return;
    }

    const accion = boton.dataset.accion;
    const id = boton.dataset.id;

    if (accion === "editar") {
      try {
        const usuario = await obtenerPorId("usuarios", id);
        if (usuario !== null) {
          limpiarEstadoFormulario(form);
          limpiarErrorGlobal("error-registro-global");
          inputId.value = usuario.id;
          inputUsuario.value = usuario.usuario;
          inputEmail.value = usuario.email;
          inputFecha.value = usuario.fechaNacimiento;
          inputCondiciones.checked = Boolean(usuario.condiciones);
          inputPassword.value = "";
          inputConfirmar.value = "";

          btnSubmit.textContent = "Guardar cambios";
          btnCancelarEdicion.hidden = false;
          form.scrollIntoView({ behavior: "smooth" });
          inputUsuario.focus();
        }
      } catch (error) {
        mostrarErrorGlobal(form, "error-registro-global", error.message);
      }
    } else if (accion === "borrar") {
      pedirConfirmacion("¿Seguro que quieres eliminar este usuario?", async () => {
        try {
          await borrar("usuarios", id);
          if (String(inputId.value) === String(id)) {
            salirModoEdicion();
          }
          await cargarUsuarios();
        } catch {
          mostrarEstadoListado(listaUsuarios, "error", "No se pudo borrar el usuario. ¿Está el servidor API encendido?");
        }
      });
    }
  });
}

async function inicializarContacto() {
  const form = document.getElementById("formulario-contacto");
  if (!form) {
    return;
  }

  const inputNombre = document.getElementById("contacto-nombre");
  const inputEmail = document.getElementById("contacto-email");
  const checkLlamar = document.getElementById("contacto-llamar");
  const inputTelefono = document.getElementById("contacto-telefono");
  const etiquetaTelefono = document.getElementById("etiqueta-telefono-opcional");
  const selectMotivo = document.getElementById("contacto-motivo");
  const areaMensaje = document.getElementById("contacto-mensaje");
  const contadorCaracteres = document.getElementById("contador-caracteres-mensaje");

  const listaMensajes = document.getElementById("lista-mensajes");
  const contadorMensajes = document.getElementById("contador-mensajes");

  const nombreGuardado = leerCookie("td_contacto_nombre");
  const emailGuardado = leerCookie("td_contacto_email");

  if (nombreGuardado !== "") {
    inputNombre.value = nombreGuardado;
  }
  if (emailGuardado !== "") {
    inputEmail.value = emailGuardado;
  }

  function actualizarContadorMensaje() {
    const max = areaMensaje.maxLength > 0 ? areaMensaje.maxLength : 300;
    const min = areaMensaje.minLength > 0 ? areaMensaje.minLength : 15;
    const actual = areaMensaje.value.length;
    contadorCaracteres.textContent = actual + " / " + max + " caracteres (mínimo " + min + ")";
  }

  actualizarContadorMensaje();

  const camposValidables = [
    inputNombre,
    inputEmail,
    inputTelefono,
    selectMotivo,
    areaMensaje
  ];

  function validarUnCampo(campo) {
    let error = null;

    if (campo === inputNombre) {
      error = validarCampoObligatorio(campo.value, campo);
    } else if (campo === inputEmail) {
      error = validarEmail(campo.value, campo);
    } else if (campo === inputTelefono) {
      error = validarTelefono(campo.value, checkLlamar.checked);
    } else if (campo === selectMotivo) {
      error = validarMotivo(campo.value, campo);
    } else if (campo === areaMensaje) {
      error = validarMensaje(campo.value, campo);
    }

    mostrarEstadoCampo(campo, error);
    return error === null;
  }

  checkLlamar.addEventListener("change", () => {
    inputTelefono.required = checkLlamar.checked;
    etiquetaTelefono.textContent = checkLlamar.checked ? "(obligatorio)" : "(opcional)";

    if (inputTelefono.dataset.tocado === "true" || checkLlamar.checked) {
      inputTelefono.dataset.tocado = "true";
      validarUnCampo(inputTelefono);
    }
  });

  for (let i = 0; i < camposValidables.length; i = i + 1) {
    const campo = camposValidables[i];

    campo.addEventListener("blur", () => {
      campo.dataset.tocado = "true";
      validarUnCampo(campo);
    });

    const eventoTiempoReal = campo.tagName === "SELECT" ? "change" : "input";
    campo.addEventListener(eventoTiempoReal, () => {
      if (campo === areaMensaje) {
        actualizarContadorMensaje();
      }
      if (campo.dataset.tocado === "true") {
        validarUnCampo(campo);
      }
    });
  }

  async function cargarMensajes() {
    try {
      mostrarEstadoListado(listaMensajes, "cargando", "Cargando...");
      const mensajes = await obtenerTodos("mensajes");
      renderizarMensajes(listaMensajes, mensajes, contadorMensajes);
      limpiarErrorGlobal("error-contacto-global");
    } catch {
      mostrarEstadoListado(listaMensajes, "error", "No se pudo cargar los mensajes. ¿Está el servidor API encendido?");
    }
  }

  await cargarMensajes();

  form.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    let primerInvalido = null;

    for (let i = 0; i < camposValidables.length; i = i + 1) {
      const campo = camposValidables[i];
      campo.dataset.tocado = "true";
      const esValido = validarUnCampo(campo);

      if (!esValido && primerInvalido === null) {
        primerInvalido = campo;
      }
    }

    if (primerInvalido !== null) {
      primerInvalido.focus();
      return;
    }

    const datosMensaje = {
      nombre: inputNombre.value.trim(),
      email: inputEmail.value.trim(),
      prefieroLlamada: Boolean(checkLlamar.checked),
      telefono: inputTelefono.value.trim(),
      motivo: selectMotivo.value,
      mensaje: areaMensaje.value.trim()
    };

    try {
      await crear("mensajes", datosMensaje);

      guardarCookie("td_contacto_nombre", datosMensaje.nombre, 7);
      guardarCookie("td_contacto_email", datosMensaje.email, 7);

      form.reset();
      inputTelefono.required = false;
      etiquetaTelefono.textContent = "(opcional)";
      actualizarContadorMensaje();
      limpiarEstadoFormulario(form);
      limpiarErrorGlobal("error-contacto-global");

      inputNombre.value = leerCookie("td_contacto_nombre");
      inputEmail.value = leerCookie("td_contacto_email");

      await cargarMensajes();
    } catch (error) {
      mostrarErrorGlobal(form, "error-contacto-global", error.message);
    }
  });

  listaMensajes.addEventListener("click", async (evento) => {
    const boton = evento.target.closest("button[data-accion=\"borrar\"]");
    if (!boton) {
      return;
    }

    const id = boton.dataset.id;
    pedirConfirmacion("¿Seguro que quieres borrar este mensaje?", async () => {
      try {
        await borrar("mensajes", id);
        await cargarMensajes();
      } catch {
        mostrarEstadoListado(listaMensajes, "error", "No se pudo borrar el mensaje. ¿Está el servidor API encendido?");
      }
    });
  });
}

export {
  inicializarInventario,
  inicializarRegistro,
  inicializarContacto,
  inicializarAcceso,
  aplicarRestriccionesSesion
};
