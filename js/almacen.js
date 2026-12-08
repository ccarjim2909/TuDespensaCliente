const URL_API = "http://localhost:3000";

async function obtenerTodos(coleccion, parametros) {
  let url = URL_API + "/" + coleccion;

  if (parametros) {
    const textoParametros = parametros.toString ? parametros.toString() : String(parametros);
    if (textoParametros !== "") {
      url = url + "?" + textoParametros;
    }
  }

  const respuesta = await fetch(url);

  if (!respuesta.ok) {
    throw new Error("Error al obtener " + coleccion + " (" + respuesta.status + ")");
  }

  return await respuesta.json();
}

async function obtenerPorId(coleccion, id) {
  const respuesta = await fetch(URL_API + "/" + coleccion + "/" + id);

  if (!respuesta.ok) {
    throw new Error("Error al obtener " + coleccion + " " + id + " (" + respuesta.status + ")");
  }

  return await respuesta.json();
}

async function crear(coleccion, dato) {
  const datoSinId = { ...dato };
  delete datoSinId.id;

  const respuesta = await fetch(URL_API + "/" + coleccion, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(datoSinId)
  });

  if (!respuesta.ok) {
    throw new Error("Error al crear en " + coleccion + " (" + respuesta.status + ")");
  }

  return await respuesta.json();
}

async function actualizar(coleccion, id, dato) {
  const respuesta = await fetch(URL_API + "/" + coleccion + "/" + id, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dato)
  });

  if (!respuesta.ok) {
    throw new Error("Error al actualizar " + coleccion + " " + id + " (" + respuesta.status + ")");
  }

  return await respuesta.json();
}

async function borrar(coleccion, id) {
  const respuesta = await fetch(URL_API + "/" + coleccion + "/" + id, {
    method: "DELETE"
  });

  if (!respuesta.ok) {
    throw new Error("Error al borrar " + coleccion + " " + id + " (" + respuesta.status + ")");
  }

  return true;
}

const CLAVE_SESION = "tudespensa_sesion";

function obtenerSesion() {
  const valor = sessionStorage.getItem(CLAVE_SESION);
  if (!valor) {
    return null;
  }
  try {
    return JSON.parse(valor);
  } catch {
    return null;
  }
}

function guardarSesion(usuario) {
  sessionStorage.setItem(CLAVE_SESION, JSON.stringify(usuario));
}

function limpiarSesion() {
  sessionStorage.removeItem(CLAVE_SESION);
}

export {
  obtenerTodos,
  obtenerPorId,
  crear,
  actualizar,
  borrar,
  obtenerSesion,
  guardarSesion,
  limpiarSesion,
  CLAVE_SESION
};
