# TuDespensa — Cliente Web (SPA)

Aplicación web para la gestión de inventario doméstico de alimentos y generación de recetas basadas en el stock disponible en casa. Proyecto desarrollado para el módulo de Desarrollo Web en Entorno Cliente (2º DAW).

---

## Planificación y Backlog

Funcionalidades divididas en piezas incrementales y ordenadas por prioridad de implementación:

| Prioridad | Historia / Pieza funcional | Descripción y criterio de prueba | Estado |
| :--- | :--- | :--- | :--- |
| **1 (Sprint 1)** | **Estructura, navegación y datos base** | Menú funcional entre vistas, módulo de datos con categorías, alimentos y recetas (≥10 registros) y configuración de ESLint sin errores. | Completado |
| **2 (Sprint 1)** | **Listado dinámico y vista de detalle** | Renderizado dinámico desde JS del catálogo de alimentos/recetas y apertura de ficha detallada al pulsar sobre un elemento. | Completado |
| **3 (Sprint 2)** | **Formularios, validación y persistencia (`localStorage` y Cookies)** | Capa de acceso a datos (`almacen.js`), módulo de validación (`validacion.js`), CRUD completo de usuarios en `Registro`, formulario de soporte con cookies en `Contacto` y confirmación con `<dialog>`. | Completado |
| **4 (Sprint 3)** | **Búsqueda y filtrado por categoría** | Filtro reactivo en tiempo real por nombre de ingrediente y por categoría (Lácteos, Verduras, Despensa, etc.). | Completado |
| **5 (Sprint 3)** | **Alta y baja de stock con validación** | Formulario para añadir nuevos alimentos al inventario con validación de campos, control de duplicados y eliminación de stock en la API falsa. | Completado |
| **6 (Sprint 4)** | **Motor de sugerencia de recetas** | Cruce dinámico entre los ingredientes disponibles en stock y los ingredientes requeridos por cada receta. | Completado |
| **7 (Sprint 4)** | **Consumo de API externa y autenticación** | Conexión asíncrona (`fetch`) para carga de datos/recetas y gestión de sesión simulada en `Acceso`. | Completado |
| **8 (Sprint 4)** | **SPA de página única** | Conversión de la aplicación multipágina a un único `index.html` con enrutador propio (`class Enrutador`), redirección de vistas protegidas a Acceso y mantenimiento de vista al recargar. | Completado |

## Puesta en marcha

Sigue estos pasos para arrancar el proyecto en local:

1. **Instala las dependencias** (una sola vez):

   ```bash
   npm install
   ```

   Esto instalará `json-server` como dependencia de desarrollo junto con ESLint y sus plugins.

2. **Levanta la API falsa** en una terminal:

   ```bash
   npm run api
   ```

   Esto arranca `json-server` observando `db.json` en `http://localhost:3000`. Los endpoints disponibles son `/categorias`, `/alimentos`, `/usuarios` y `/mensajes`.

3. **Abre la aplicación web** con Live Server (u otro servidor estático) en otra terminal o ventana:

   - Si usas la extensión **Live Server** de VS Code: haz clic en "Go Live" desde el editor.
   - O sirve la carpeta con cualquier servidor estático (por ejemplo, `npx serve .` o `python -m http.server`).

   Luego abre `http://localhost:5500` (o el puerto que use tu servidor estático) y navega por las vistas: Inicio, Mi Inventario, Acceso, Registro, Contacto y Recetas. Todas las vistas están dentro de un único `index.html` y se navega entre ellas mediante rutas con hash (`#/inventario`, `#/recetas`, `#/acceso`, etc.).

   > ⚠️ Abre `index.html` a través de un servidor HTTP, no directamente como archivo (`file://`), para que las peticiones `fetch` a `http://localhost:3000` funcionen correctamente.

---

## Hito 2: Formularios, Validación y Almacenamiento Local

### Mapa de validación (`js/validacion.js`)

| Formulario | Campo | Regla de validación | Mensaje de error |
| :--- | :--- | :--- | :--- |
| **Registro** | `usuario` | Obligatorio, entre 3 y 20 caracteres, solo letras (con tildes/ñ), números y guion bajo (`/^[a-zA-Z0-9_áéíóúÁÉÍÓÚñÑ]+$/`). | *"Este campo es obligatorio."* / *"El nombre de usuario debe tener al menos 3 caracteres."* / *"El nombre de usuario no puede superar 20 caracteres."* / *"Solo se permiten letras, números y guion bajo."* |
| **Registro** | `email` | Obligatorio y formato válido según expresión regular (`/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/`). | *"Este campo es obligatorio."* / *"Introduce un correo electrónico válido (ejemplo@dominio.com)."* |
| **Registro** | `fechaNacimiento` | Obligatorio, fecha válida, no futura y edad mínima de 16 años (`max="2010-11-24"`, `min="1920-01-01"`). | *"Este campo es obligatorio."* / *"Introduce una fecha válida."* / *"La fecha de nacimiento no puede ser futura."* / *"Debes tener al menos 16 años para gestionar tu despensa."* / *"La fecha introducida es demasiado antigua."* |
| **Registro** | `password` | Obligatorio, mínimo 8 caracteres, al menos 1 mayúscula y 1 número. No se guarda en `localStorage`. | *"Este campo es obligatorio."* / *"La contraseña debe tener al menos 8 caracteres."* / *"Debe incluir al menos una letra mayúscula y un número."* |
| **Registro** | `confirmar_password` | Obligatorio y coincidencia exacta con el campo `password`. | *"Este campo es obligatorio."* / *"Las contraseñas no coinciden."* |
| **Registro** | `condiciones` | Casilla (`checkbox`) marcada obligatoriamente. | *"Debes aceptar las condiciones de uso para continuar."* |
| **Contacto** | `nombre` | Obligatorio, entre 2 y 50 caracteres. | *"Este campo es obligatorio."* |
| **Contacto** | `email` | Obligatorio y formato válido según expresión regular (`/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/`). | *"Este campo es obligatorio."* / *"Introduce un correo electrónico válido (ejemplo@dominio.com)."* |
| **Contacto** | `telefono` | Opcional por defecto; obligatorio si se marca `prefieroLlamada`. Formato español de 9 dígitos (`/^(?:\+34\s?)?[6789]\d{8}$/`). | *"El teléfono es obligatorio si prefieres que te llamemos."* / *"Introduce un teléfono español válido de 9 dígitos."* |
| **Contacto** | `motivo` | Selección obligatoria dentro de las opciones de soporte de la aplicación. | *"Este campo es obligatorio."* |
| **Contacto** | `mensaje` | Obligatorio, entre 15 y 300 caracteres con contador en tiempo real. | *"Este campo es obligatorio."* / *"El mensaje debe tener al menos 15 caracteres."* / *"El mensaje no puede superar los 300 caracteres."* |

### Resumen del Hito 2

* **Qué se ha hecho:**
  * Creación de la capa de persistencia `js/almacen.js` (`obtenerTodos`, `obtenerPorId`, `crear`, `actualizar`, `borrar`) centralizando el acceso a `localStorage`.
  * Implementación del módulo `js/validacion.js` reutilizable en todos los formularios, validando en `blur` y en `input`/`change` tras el primer foco, con atributos de accesibilidad (`aria-invalid`, `aria-describedby` y `role="alert"`).
  * CRUD completo de usuarios en `registro.html` (sin almacenar la contraseña en el navegador) reutilizando el mismo formulario para creación y edición, y listado dinámico con delegación de eventos.
  * Formulario de soporte en `contacto.html` con validación cruzada entre casilla de llamada y teléfono, contador de caracteres, listado de mensajes enviados y persistencia de nombre y correo mediante cookies con caducidad de 7 días.
  * Confirmación previa al borrado mediante el elemento nativo `<dialog>` en ambos listados.
* **Qué falta:**
  * Conectar el formulario de alta de alimentos de `inventario.html` con `almacen.js` para persistir el stock del usuario.
  * Implementar el buscador y filtrado por categorías en tiempo real.
  * Desarrollar la lógica de inicio de sesión en `acceso.html` y el cruce de ingredientes para sugerir recetas en `recetas.html`.
* **Qué ha costado más:**
  * Coordinar el estado de edición en `registro.html` para que el mismo formulario sirva tanto para crear como para actualizar un usuario existente sin perder las validaciones ni dejar errores residuales al cancelar la edición.
  * Gestionar la validación cruzada en `contacto.html` (hacer obligatorio el teléfono dinámicamente al marcar «Prefiero que me llaméis» y reevaluar su estado al desmarcarlo).

---

## Mapa de Pantallas (SPA)

Todas las vistas residen en un único `index.html`. La navegación se realiza mediante rutas con hash:

| Vista | Ruta | ¿Pide sesión? | Datos que muestra |
| :--- | :--- | :--- | :--- |
| **Inicio** | `#/` | No | Banner de acción rápida, guía de conservación y accesos directos a las secciones principales. |
| **Acceso** | `#/acceso` | No | Formulario de inicio de sesión y enlace a registro. |
| **Registro** | `#/registro` | No | Formulario de creación y edición de cuentas de usuario con validación completa y listado de usuarios registrados. |
| **Mi Inventario** | `#/inventario` | **Sí** | Listado dinámico de alimentos en stock, formulario de alta, buscador, filtros por categoría y ordenación, y panel de detalle del alimento. |
| **Recetas Sugeridas** | `#/recetas` | **Sí** | Listado de recetas compatibles al 100 % con el stock real, botón "Generar otras recetas" para rotar propuestas y ficha de detalle con pasos de preparación. |
| **Contacto** | `#/contacto` | No | Formulario de soporte y sugerencias con validación cruzada, cookies para recordar datos y listado de mensajes enviados. |

---

## Estructura del Proyecto

```text
├── index.html          # SPA de página única (todas las vistas: Inicio, Acceso, Registro, Inventario, Recetas, Contacto)
├── ayuda.txt           # Guía de conservación de alimentos (cargada en Inicio)
├── db.json             # Base de datos de la API falsa (json-server) con categorías, alimentos, usuarios, mensajes y recetas
├── css/
│   └── main.css        # Estilos compilados
├── scss/               # Arquitectura ITCSS + BEM
│   ├── elements/        
│   ├── generic/           
│   ├── objects/         
│   ├── settings/        
│   ├── tools/           
│   └── main.scss         
├── js/
│   ├── almacen.js      # Capa de acceso a datos con fetch contra json-server y gestión de sesión en sessionStorage
│   ├── enrutador.js    # Clase ES6 Enrutador: navegación SPA por hash, rutas protegidas y renderizado de vistas
│   ├── recetas.js      # Motor de sugerencia de recetas: cruce de ingredientes con stock, filtro estricto al 100 % y rotación de propuestas
│   ├── validacion.js   # Funciones de validación de formularios
│   ├── ui.js           # Funciones de renderizado en el DOM
│   ├── main.js         # Punto de entrada, eventos, cookies y sesión
│   └── inicio.js       # Carga de ayuda.txt en la vista de Inicio
├── BRIEF.md            # Brief órbita 1
├── ORBITA2.md          # Sistema visual órbita 2
├── CHANGELOG.md        
├── DECISIONES.md       # Decisiones de arquitectura y documentación POO del Hito 4
├── README.md           
├── eslint.config.js    # Configuración de ESLint
├── .vscode/
│   └── settings.json   # Configuración de Live Server (ignora db.json)
└── package.json        # Dependencias de desarrollo
```

---

### Configuración de ESLint

Ejecuta en la terminal dentro de la carpeta del proyecto para inicializar `package.json` e instalar ESLint:

```bash
npm init -y
npm install --save-dev eslint @eslint/js globals
```

--------


## Hito 3: API falsa, búsqueda y sesión

En este hito se ha conectado TuDespensa a una API falsa construida con [json-server](https://github.com/typicode/json-server) (`db.json`) y se ha sustituido el almacenamiento en `localStorage` por peticiones HTTP asíncronas con `fetch`. Además se ha implementado búsqueda, filtrado y ordenación de alimentos, alta y baja de stock, y un inicio de sesión simulado con persistencia en `sessionStorage`.

### Carga asíncrona vs. datos locales en el código

**Ventajas:**
- **Persistencia real entre recargas:** los datos viven en `db.json` y sobreviven al cierre del navegador o al borrado de la caché, a diferencia de `localStorage` que podía limpiarse accidentalmente.
- **Desacoplamiento entre interfaz y datos:** `js/almacen.js` ya no lee/escribe `localStorage` directamente; solo hace peticiones HTTP. La interfaz no sabe *dónde* residen los datos, solo que los pide al servidor.
- **Filtrado y ordenación delegados al servidor:** gracias a `URLSearchParams`, `json-server` resuelve `?q=pollo&categoriaId=5&_sort=nombre&_order=asc` en el backend, evitando traer todo el catálogo al navegador para filtrar en JavaScript.

**Inconvenientes:**
- **Latencia de red:** cada operación (cargar, crear, borrar) espera una respuesta HTTP, por lo que la interfaz no es instantánea como con `localStorage`.
- **Gestión de estados visibles:** hay que mostrar estados de "Cargando...", lista vacía y mensajes de error en el DOM si el servidor no responde (por ejemplo, si `json-server` está apagado).
- **Dependencia del servidor:** si la API no está encendida, la aplicación no puede leer ni escribir datos.

**Cambios implicados en TuDespensa:**
- Reescritura completa de `js/almacen.js` con `fetch` y `async/await`, exponiendo `obtenerTodos`, `obtenerPorId`, `crear`, `actualizar` y `borrar` como módulos ES.
- Eliminación de `js/datos.js` (las categorías y alimentos ahora vienen de `/categorias` y `/alimentos` en `db.json`).
- Gestión de errores con `try/catch` en `js/main.js` y mensajes visibles en el DOM sin usar `alert()`.
- Adaptación de `registro.html`, `contacto.html` e `inventario.html` a la asincronía, con estados de carga y error visibles.

### Por qué `fetch` con `async/await` frente a `XMLHttpRequest` o `.then()`

La lectura secuencial de `async/await` es mucho más limpia y mantenible que los callbacks de `XMLHttpRequest` o las cadenas largas de `.then()/.catch()`. Además, permite gestionar los errores de forma unificada con un solo bloque `try/catch` en lugar de encadenar manejadores de error en cada promesa.

Ejemplo real extraído de `js/almacen.js` (función `crear`):

```javascript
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
```

Comparado con una implementación en `XMLHttpRequest`, este código elimina la necesidad de manejar `onreadystatechange`, comprobar `readyState === 4`, parsear manualmente la respuesta y encadenar callbacks. Con `.then()` sería posible, pero el flujo se rompería en varias funciones intermedias, dificultando la depuración y el manejo centralizado de errores.

### Seguridad del inicio de sesión simulado

**Qué protege:**
- La experiencia de usuario y el flujo visual en el navegador: al iniciar sesión, el nombre del usuario aparece en la cabecera (`@usuario`) y se muestra un botón "Cerrar sesión".
- Los controles de edición y borrado de alimentos en `inventario.html` están ocultos o deshabilitados cuando no hay sesión iniciada, evitando que un usuario anónimo añada o elimine stock por accidente.
- El usuario activo se recuerda en `sessionStorage` bajo la clave `tudespensa_sesion`, por lo que se mantiene durante la pestaña del navegador y se pierde al cerrarla.

**Qué NO protege:**
- Cualquier persona con acceso a las Herramientas de Desarrollo del navegador puede inspeccionar o modificar el contenido de `sessionStorage` y suplantar la identidad de otro usuario.
- No hay validación de contraseñas: `db.json` no almacena contraseñas, por tanto cualquiera puede iniciar sesión con el `usuario` y `email` de cualquier registro existente en `/usuarios`.
- Se pueden lanzar peticiones `POST`/`DELETE`/`PATCH` directamente contra `http://localhost:3000/alimentos` desde la consola del navegador o desde Postman, saltándose completamente la interfaz de TuDespensa.

**En una aplicación real haría falta:**
- Autenticación en servidor con contraseñas hasheadas (bcrypt o Argon2).
- Tokens JWT o cookies `HttpOnly` firmadas para mantener la sesión de forma segura.
- Comprobación de permisos en cada endpoint del backend, para que solo el propietario de un recurso pueda modificarlo o eliminarlo.

### Análisis de una petición real de TuDespensa frente a `ayuda.txt`

**Petición real de la app (búsqueda filtrada y ordenada de alimentos):**

```
GET /alimentos?q=pollo&categoriaId=5&_sort=nombre&_order=asc
```

- **Qué viaja en la URL (`URLSearchParams`):** `q=pollo` (búsqueda por texto), `categoriaId=5` (filtro por categoría), `_sort=nombre` y `_order=asc` (ordenación alfabética ascendente). Todo serializado en la cadena de consulta de la URL.
- **Qué viaja en el body:** nada (vacío), porque es una petición `GET`.
- **Cabeceras:** no se envía `Content-Type` porque no hay cuerpo.
- **Formato de la respuesta:** `application/json`, parseada con `respuesta.json()`. Devuelve un array de objetos alimento que coinciden con los criterios.

**Petición de alta de un alimento:**

```
POST /alimentos
Content-Type: application/json

{"nombre":"Pechuga de Pavo","categoriaId":5,"cantidad":"400 g","caducidad":"2026-12-10","ubicacion":"Nevera"}
```

- **Qué viaja en el body:** el objeto del alimento serializado con `JSON.stringify()`, sin el campo `id` (para que `json-server` lo genere automáticamente).
- **Cabecera:** `Content-Type: application/json` para que el servidor sepa interpretar el cuerpo como JSON.
- **Formato de la respuesta:** `application/json`, con el objeto creado incluyendo su `id` asignado.

**Petición de `ayuda.txt` (vista de Inicio):**

```
GET ./ayuda.txt
```

- **Parámetros:** ninguno. No se usa `URLSearchParams` ni se añade cadena de consulta.
- **Cuerpo:** vacío (es una `GET`).
- **Cabeceras:** no se envía `Content-Type` en la petición.
- **Formato de la respuesta:** texto plano (`text/plain`), leído con `respuesta.text()` e insertado directamente en el DOM respetando los saltos de línea (`white-space: pre-line`).

En resumen: las peticiones a la API (`/alimentos`, `/usuarios`, etc.) intercambian datos estructurados en JSON con parámetros de filtrado en la URL y cuerpos serializados, mientras que la petición a `ayuda.txt` es una recuperación de contenido estático sin parámetros ni cuerpo, leída como texto plano.

---

## Hito 4: SPA de página única

En este hito se ha convertido la aplicación multipágina (seis archivos `.html`) en una **SPA completa dentro de un único `index.html`**, manteniendo todo lo de los hitos anteriores (json-server en `db.json`, validaciones, CRUD de usuarios/mensajes/alimentos y sesión en `sessionStorage`) y completando la vista pendiente de Recetas Sugeridas.

### Qué se ha hecho

1. **Enrutador propio como clase ES6** (`js/enrutador.js`): navegación por hash (`#/inventario`, `#/recetas`, etc.) sin recargar la página. El enrutador usa propiedades privadas (`#`), inyección de dependencias para el guardia de sesión y mantiene la vista al recargar o pegar una URL directa.
2. **Vistas protegidas**: Mi Inventario (`#/inventario`) y Recetas Sugeridas (`#/recetas`) requieren sesión activa y redirigen a Acceso (`#/acceso`) si no la hay. Inicio, Acceso, Registro y Contacto son públicas.
3. **Colección `recetas` en `db.json`**: 11 recetas que usan ingredientes del stock real, incluyendo 3 recetas con ingredientes no disponibles inicialmente (Pimiento Rojo, Pan Rallado, Limón) para probar la reactividad del motor. Para que cada una aparezca en `#/recetas`, añade en Mi Inventario (`#/inventario`) los alimentos que faltan:

| Receta | Ingredientes que faltan inicialmente | Qué añadir en Mi Inventario |
| :--- | :--- | :--- |
| Pasta con pimiento rojo | Pimiento Rojo | Añade el alimento "Pimiento Rojo" (Macarrones, Orégano y Aceite de Oliva Virgen Extra ya están en stock) |
| Pan tostado con limón | Pan Rallado, Limón | Añade los alimentos "Pan Rallado" y "Limón" (Aceite de Oliva Virgen Extra ya está en stock) |
| Pollo al limón | Limón | Añade el alimento "Limón" (Pechuga de Pollo, Orégano y Aceite de Oliva Virgen Extra ya están en stock) |

Una vez añadidos, vuelve a entrar en `#/recetas` y el motor recalculará el cruce con el filtro estricto al 100 % y mostrará las nuevas recetas.
4. **Motor de sugerencia simulado** (`js/recetas.js`): cruce en JavaScript entre los ingredientes de cada receta y el stock real de `/alimentos`, con normalización de textos (minúsculas y sin tildes), filtro estricto al 100 % (solo se sugieren recetas cuyos ingredientes están todos disponibles), botón "Generar otras recetas" que rota propuestas sin repetir hasta agotarlas, y ficha de detalle de cada receta con pasos de preparación y desglose de ingredientes.
5. **Limpieza**: eliminados los 5 archivos `.html` antiguos (`acceso.html`, `contacto.html`, `inventario.html`, `recetas.html`, `registro.html`); todos los enlaces internos usan rutas con hash.

### Mapa completo de rutas

| Ruta | Vista | ¿Pide sesión? | Redirige a `#/acceso` si no hay sesión |
| :--- | :--- | :--- | :--- |
| `#/` | Inicio | No | No |
| `#/acceso` | Acceso | No | No |
| `#/registro` | Registro | No | No |
| `#/inventario` | Mi Inventario | **Sí** | Sí |
| `#/recetas` | Recetas Sugeridas | **Sí** | Sí |
| `#/contacto` | Contacto | No | No |

# 👤 Autor
* **Alumno:** Cristian Carrasco Jiménez
* **Curso:** 2º DAW — IES Rafael Alberti