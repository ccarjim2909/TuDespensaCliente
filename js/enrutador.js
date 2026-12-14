export class Enrutador {
  #contenedor;
  #rutas = new Map();
  #guardia = null;
  #rutasProtegidas = new Set();
  #onNavigate = null;

  constructor(contenedorSelector) {
    this.#contenedor = document.querySelector(contenedorSelector);
    if (!this.#contenedor) {
      throw new Error(`Enrutador: no se encontró el contenedor "${contenedorSelector}"`);
    }
  }

  registrar(ruta, idVista) {
    this.#rutas.set(ruta, idVista);
  }

  onNavigate(fn) {
    this.#onNavigate = fn;
  }

  registrarGuardia(fn) {
    this.#guardia = fn;
  }

  proteger(ruta) {
    this.#rutasProtegidas.add(ruta);
  }

  irARuta(ruta) {
    location.hash = ruta;
  }

  iniciar() {
    window.addEventListener("hashchange", () => this.#navegar());
    this.#navegar();
  }

  #navegar() {
    const ruta = this.#resolverRuta();

    if (this.#rutasProtegidas.has(ruta) && this.#guardia && !this.#guardia()) {
      this.irARuta("/acceso");
      return;
    }

    const idVista = this.#rutas.get(ruta) || this.#rutas.get("/");
    if (idVista) {
      this.#actualizarVista(idVista);
      if (this.#onNavigate) {
        this.#onNavigate(idVista);
      }
    }
  }

  #resolverRuta() {
    return location.hash.replace("#", "") || "/";
  }

  #actualizarVista(idVista) {
    const vistas = this.#contenedor.querySelectorAll(".vista");
    for (let i = 0; i < vistas.length; i = i + 1) {
      vistas[i].hidden = true;
    }

    const activa = document.getElementById(idVista);
    if (activa) {
      activa.hidden = false;
    }
  }
}
