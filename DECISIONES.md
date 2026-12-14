# Decisiones de Arquitectura — TuDespensa Hito 4

## 2026-12-14 · Hito 4 · Enrutado SPA por hash
El enrutador se implementa como clase ES6 `Enrutador` en `js/enrutador.js`, usando `location.hash` y el evento `hashchange` (rutas tipo `#/inventario`, `#/recetas`). Motivo: los servidores estáticos simples (Live Server, `npx serve`, `python -m http.server`) no tienen reglas de fallback al `index.html`, así que con history API (`pushState`) recargar o pegar `/inventario` daría 404; con hash el navegador siempre carga `index.html` y la clase lee el fragmento para renderizar la vista exacta sin fallos.

## 2026-12-14 · Hito 4 · Vistas que requieren sesión
Solo **Mi Inventario** (`#/inventario`) y **Recetas Sugeridas** (`#/recetas`) requieren sesión activa y redirigen a Acceso (`#/acceso`) si no la hay. Inicio, Acceso, Registro y Contacto son públicas, para que cualquier usuario nuevo pueda conocer la app, crearse una cuenta o pedir soporte antes de entrar.

## Documentación POO — clase Enrutador (`js/enrutador.js`)

### Qué pidió el agente (enunciado del Hito 4)
- El enrutador propio debe implementarse como una clase ES6 (por ejemplo `class Enrutador` en `js/enrutador.js`) para poder documentar las características de POO en `DECISIONES.md`.

### Qué ajustó el alumno
- Se usa `<main class="o-contenedor" id="router-outlet">` como contenedor principal de las vistas, manteniendo el HTML semántico sin etiquetas `<div>`.
- La clase `Enrutador` incluye propiedades privadas con `#`, `constructor`, métodos públicos `registrar()`, `irARuta()` e `iniciar()`, y métodos privados para resolver el hash y actualizar la vista.
- Se desacopló la comprobación de sesión: `Enrutador` no importa `almacen.js`. En su lugar, se inyecta una función de comprobación mediante `registrarGuardia(fn)` (inyección de dependencias / función de orden superior), y las rutas se marcan como protegidas con `proteger(ruta)`.

### Características de POO aplicadas en la clase Enrutador
- **Encapsulamiento:** propiedades privadas `#contenedor`, `#rutas`, `#guardia` y `#rutasProtegidas` accesibles solo desde dentro de la clase mediante el operador `#` de ES6.
- **Clase ES6 y constructor:** definición con `class Enrutador` y método `constructor` que inicializa el contenedor DOM, el mapa de rutas y el conjunto de rutas protegidas.
- **Métodos públicos (API):** `registrar(ruta, idVista)`, `registrarGuardia(fn)`, `proteger(ruta)`, `irARuta(ruta)` e `iniciar()` forman la interfaz pública de la clase.
- **Métodos privados:** `#resolverRuta()` y `#actualizarVista(idVista)` son internos y no expuestos al exterior.
- **Inyección de dependencias:** la comprobación de sesión se resuelve a través de una función externa pasada al enrutador, no mediante una importación directa de `almacen.js`, lo que hace a `Enrutador` reutilizable en otros contextos.
- **Composición:** `#navegar()` compone la lógica de navegación con el guardia externo: si la ruta está protegida y el guardia devuelve `false`, se redirige a `/acceso`.
