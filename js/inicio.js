async function cargarAyuda() {
  const contenedor = document.getElementById("contenido-ayuda");
  const estado = document.getElementById("estado-ayuda");

  if (!contenedor) {
    return;
  }

  try {
    if (estado) {
      estado.hidden = false;
      estado.textContent = "Cargando guía...";
    }

    const respuesta = await fetch("./ayuda.txt");

    if (!respuesta.ok) {
      throw new Error("No se pudo cargar la guía (" + respuesta.status + ")");
    }

    const texto = await respuesta.text();

    contenedor.textContent = texto;
    if (estado) {
      estado.hidden = true;
    }
  } catch (error) {
    contenedor.textContent = "";
    if (estado) {
      estado.hidden = false;
      estado.textContent = error.message;
      estado.className = "tarjeta-ayuda__error";
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  cargarAyuda();
});
