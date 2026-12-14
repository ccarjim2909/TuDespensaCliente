# Decisiones de Arquitectura — TuDespensa Hito 4

## 2026-12-14 · Hito 4 · Enrutado SPA por hash
El enrutador se implementa como clase ES6 `Enrutador` en `js/enrutador.js`, usando `location.hash` y el evento `hashchange` (rutas tipo `#/inventario`, `#/recetas`). Motivo: los servidores estáticos simples (Live Server, `npx serve`, `python -m http.server`) no tienen reglas de fallback al `index.html`, así que con history API (`pushState`) recargar o pegar `/inventario` daría 404; con hash el navegador siempre carga `index.html` y la clase lee el fragmento para renderizar la vista exacta sin fallos.

## 2026-12-14 · Hito 4 · Vistas que requieren sesión
Solo **Mi Inventario** (`#/inventario`) y **Recetas Sugeridas** (`#/recetas`) requieren sesión activa y redirigen a Acceso (`#/acceso`) si no la hay. Inicio, Acceso, Registro y Contacto son públicas, para que cualquier usuario nuevo pueda conocer la app, crearse una cuenta o pedir soporte antes de entrar.

## Documentación POO — clase Enrutador (`js/enrutador.js`)

### Qué pidió el agente (enunciado del Hito 4)
1. Convertir la aplicación multipágina actual (`index.html`, `inventario.html`, `recetas.html`, `acceso.html`, `registro.html`, `contacto.html`) en una SPA completa dentro de un único `index.html`, manteniendo todo lo de los hitos anteriores (json-server en `db.json`, validaciones, CRUD de usuarios/mensajes/alimentos y sesión en `sessionStorage`).
2. Completar la vista de Recetas Sugeridas: añadir una colección "recetas" en `db.json` y cruzar en JS los ingredientes de cada receta con el stock real de `/alimentos` para sugerir recetas compatibles; dar funcionalidad real al botón "Generar otras recetas" (rotando propuestas) y permitir ver el detalle de cada receta.
3. Implementar el enrutador propio como una clase ES6 (por ejemplo `class Enrutador` en `js/enrutador.js`) para poder documentar las características de POO en `DECISIONES.md`.
4. Las vistas que requieran sesión deben redirigir automáticamente a la vista de acceso si no hay sesión activa.
5. Si se recarga la página o se pega una URL concreta, la SPA debe mantener la misma vista.

### Qué ajustó el alumno
- Se usa `<main class="o-contenedor" id="router-outlet">` como contenedor principal de las vistas, manteniendo el HTML semántico sin etiquetas `<div>`.
- La clase `Enrutador` incluye propiedades privadas con `#`, `constructor`, métodos públicos `registrar()`, `irARuta()` e `iniciar()`, y métodos privados para resolver el hash y actualizar la vista.
- Se desacopló la comprobación de sesión: `Enrutador` no importa `almacen.js`. En su lugar, se inyecta una función de comprobación mediante `registrarGuardia(fn)` (inyección de dependencias / función de orden superior), y las rutas se marcan como protegidas con `proteger(ruta)`.
- El motor de recetas usa filtro estricto al 100 %: solo se sugieren recetas cuyos ingredientes están todos disponibles en el stock (`porcentaje === 100`). Esto se acordó en el Hito 4 para evitar mostrar recetas incompletas.
- Se eliminaron los 5 archivos `.html` antiguos (`acceso.html`, `contacto.html`, `inventario.html`, `recetas.html`, `registro.html`) y todos los enlaces internos usan rutas con hash.

### Características de POO aplicadas en la clase Enrutador
- **Encapsulamiento:** propiedades privadas `#contenedor`, `#rutas`, `#guardia` y `#rutasProtegidas` accesibles solo desde dentro de la clase mediante el operador `#` de ES6.
- **Clase ES6 y constructor:** definición con `class Enrutador` y método `constructor` que inicializa el contenedor DOM, el mapa de rutas y el conjunto de rutas protegidas.
- **Métodos públicos (API):** `registrar(ruta, idVista)`, `registrarGuardia(fn)`, `proteger(ruta)`, `irARuta(ruta)` e `iniciar()` forman la interfaz pública de la clase.
- **Métodos privados:** `#resolverRuta()` y `#actualizarVista(idVista)` son internos y no expuestos al exterior.
- **Inyección de dependencias:** la comprobación de sesión se resuelve a través de una función externa pasada al enrutador, no mediante una importación directa de `almacen.js`, lo que hace a `Enrutador` reutilizable en otros contextos.
- **Composición:** `#navegar()` compone la lógica de navegación con el guardia externo: si la ruta está protegida y el guardia devuelve `false`, se redirige a `/acceso`.

## 2026-12-14 · Hito 4 · Recetas extra y reactividad del motor de sugerencia

El motor de sugerencia (`js/recetas.js`) usa un **filtro estricto al 100 %**: solo se sugieren recetas cuyos ingredientes están todos disponibles en `/alimentos` (`porcentaje === 100`). Como no hay una API externa de IA real, el "motor" es un cruce en JavaScript contra la propia API falsa de json-server.

Se añadieron 3 recetas "extra" en `db.json` que usan ingredientes no disponibles inicialmente, para demostrar la reactividad del motor al añadir alimentos desde Mi Inventario:

| Receta | Ingredientes que faltan inicialmente | Qué añadir en Mi Inventario (`#/inventario`) |
| :--- | :--- | :--- |
| Pasta con pimiento rojo | Pimiento Rojo | Añade el alimento "Pimiento Rojo" (Macarrones, Orégano y Aceite de Oliva Virgen Extra ya están en stock) |
| Pan tostado con limón | Pan Rallado, Limón | Añade los alimentos "Pan Rallado" y "Limón" (Aceite de Oliva Virgen Extra ya está en stock) |
| Pollo al limón | Limón | Añade el alimento "Limón" (Pechuga de Pollo, Orégano y Aceite de Oliva Virgen Extra ya están en stock) |

Una vez añadidos los alimentos en `#/inventario` y vuelto a entrar en `#/recetas`, el motor recalcula el cruce con el filtro estricto al 100 % y muestra las nuevas recetas automáticamente, simulando el comportamiento de un motor de recomendación real sin necesidad de claves de API externas.
