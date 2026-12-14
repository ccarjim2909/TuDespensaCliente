const URL_API = "http://localhost:3000";

export async function obtenerRecetas() {
  const respuesta = await fetch(URL_API + "/recetas");
  if (!respuesta.ok) {
    throw new Error("Error al obtener recetas (" + respuesta.status + ")");
  }
  return await respuesta.json();
}

export async function obtenerAlimentosStock() {
  const respuesta = await fetch(URL_API + "/alimentos");
  if (!respuesta.ok) {
    throw new Error("Error al obtener alimentos (" + respuesta.status + ")");
  }
  return await respuesta.json();
}

export function normalizarTexto(texto) {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

export function calcularCompatibilidad(receta, alimentosStock) {
  const nombresStock = alimentosStock.map((alimento) => normalizarTexto(alimento.nombre));
  const ingredientesEnStock = [];
  const ingredientesFaltantes = [];

  for (let i = 0; i < receta.ingredientes.length; i = i + 1) {
    const ingrediente = receta.ingredientes[i];
    const normalizado = normalizarTexto(ingrediente);
    if (nombresStock.includes(normalizado)) {
      ingredientesEnStock.push(ingrediente);
    } else {
      ingredientesFaltantes.push(ingrediente);
    }
  }

  const porcentaje =
    receta.ingredientes.length > 0
      ? Math.round((ingredientesEnStock.length / receta.ingredientes.length) * 100)
      : 0;

  return {
    receta,
    ingredientesEnStock,
    ingredientesFaltantes,
    porcentaje
  };
}

export function filtrarRecetasCompatibles(recetas, alimentosStock) {
  const compatibles = [];
  for (let i = 0; i < recetas.length; i = i + 1) {
    const compatibilidad = calcularCompatibilidad(recetas[i], alimentosStock);
    if (compatibilidad.porcentaje === 100) {
      compatibles.push(compatibilidad);
    }
  }
  return compatibles;
}

export function rotarRecetas(compatibles, indiceActual, tamanoTanda) {
  const siguienteIndice = (indiceActual + tamanoTanda) % compatibles.length;
  const tanda = [];
  for (let i = 0; i < tamanoTanda; i = i + 1) {
    const posicion = (siguienteIndice + i) % compatibles.length;
    tanda.push(compatibles[posicion]);
  }
  return { tanda, siguienteIndice };
}
