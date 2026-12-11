# Guía para ubicarse y realizar cambios en PrintSmart 3D

**Rama:** `Integrado` · **Versión de referencia:** `6c0fb50` · **Fecha:** 10 de diciembre de 2026.

Esta guía está dirigida a quien mantiene el proyecto. Su objetivo es ayudarte a pasar de una solicitud del cliente al archivo, componente, función y dato que corresponde revisar. Describe la arquitectura actual; los ejemplos de modificaciones son instrucciones para cambios futuros, no cambios ya realizados.

**Cómo usarla cuando el cliente pida algo:** identifica el perfil y la dirección de la pantalla, busca la solicitud en los atajos y abre el enlace del archivo. Dentro del editor busca el símbolo indicado con `Ctrl + F`. Si afecta datos o reglas, sigue también el guardado y las pantallas que los consumen.

**Índice:** [Atajos](#atajos) · [Arquitectura](#arquitectura) · [Recorrido paso a paso](#recorrido) · [Rutas y pantallas](#rutas) · [Dentro del portal cliente](#portal-cliente) · [Datos y guardado](#datos) · [Diseño y recursos](#diseno) · [Ejemplos de cambios](#ejemplos) · [Búsquedas](#busquedas) · [Verificación](#verificacion).

<a id="atajos"></a>

## 1. Atajos según lo que pida el cliente

Antes de buscar “pedidos” o “materiales”, confirma si habla del **administrador, cliente u operario**. Hay archivos con nombres parecidos que pertenecen a áreas diferentes.

| Si te dice… | Abre primero | Busca dentro o revisa después |
| --- | --- | --- |
| “Cambia un texto o sección de la página principal” | [inicio/Inicio.jsx](../src/pages/inicio/Inicio.jsx) | Texto visible o `function Inicio`; apariencia en `Inicio.css`. |
| “Agrega un producto a la vitrina pública” | [inicio/Inicio.jsx](../src/pages/inicio/Inicio.jsx) | `const productos`, `TarjetaProducto`; imágenes en `public/Imagenes/`. |
| “Agrega un producto al catálogo del cliente” | [cliente/Cliente.jsx](../src/pages/cliente/Cliente.jsx) | `CATALOGO`, `Catalogo`, `FILTROS`; imágenes en `src/assets/img/`. |
| “Cambia el carrito de la página pública” | [carrito/Carrito.jsx](../src/components/carrito/Carrito.jsx) | Presentación y total aquí; operaciones y estado en `App.jsx` → `PublicLayout`. |
| “Cambia acceso, registro o redirección por rol” | [login/Login.jsx](../src/pages/login/Login.jsx), [registro/Registro.jsx](../src/pages/registro/Registro.jsx) | `iniciarSesion`, `registrarUsuario`; `session.js` y `App.jsx` → `RequireRole`. |
| “Agrega un campo al pedido del cliente” | [cliente/Cliente.jsx](../src/pages/cliente/Cliente.jsx) | `PEDIDO_INICIAL` → `Paso1` o `Paso2` → `usePedidoForm` → `finalizar` → `DetalleGuardado`. |
| “Cambia precios, IVA o envío del cliente” | [cliente/Cliente.jsx](../src/pages/cliente/Cliente.jsx) | `PRECIOS_MATERIAL`, `precioFijo`, `const precio`, `const iva`, `const total`, `Paso2`. |
| “Cambia seguimiento o cancelación del cliente” | [cliente/Cliente.jsx](../src/pages/cliente/Cliente.jsx) | `ETAPAS_PEDIDO`, `avanzarEstado`, `cancelarPedido`, `pedidoCerrado`, `DetalleGuardado`. |
| “Agrega un campo a un material del administrador” | [Materials.jsx](../src/pages/Materials.jsx) | `blank`, `submit`, `edit`, `exportData`; ejemplos en `initialMaterials`. |
| “Agrega un campo al alta de trabajo del administrador” | [NewJobForm.jsx](../src/components/NewJobForm.jsx) | `form`, `submit`; visualización y CSV en `Orders.jsx`. |
| “Cambia estados o descuento de inventario administrativo” | [Orders.jsx](../src/pages/Orders.jsx) | `tones`, `nextStatus`, `advance`; indicadores en `Dashboard.jsx`. |
| “Cambia la cotización técnica o la lectura STL” | [Calculator.jsx](../src/pages/Calculator.jsx), [calculator.js](../src/utils/calculator.js) | `density`, `grams` por pieza, `quantity`, `laborRate`, `readFile`, `valid`, `parseSTL`, `calculateQuote`. |
| “Cambia el costo o el tiempo de mano de obra de un lote” | [adminLabor.js](../src/utils/adminLabor.js) | `DEFAULT_LABOR_RATE_COP`, `materialFactors`, `estimateLabor`; preparación, acabado, supervisión y factor de capa. Son supuestos configurables. |
| “Cambia informes, indicadores o descargas” | [Reports.jsx](../src/pages/Reports.jsx), [Dashboard.jsx](../src/pages/Dashboard.jsx) | `reportData`, `filtered`, `pdf`; formato de archivo en `utils/export.js`. |
| “Cambia usuarios o configuración del administrador” | [Users.jsx](../src/pages/Users.jsx), [Settings.jsx](../src/pages/Settings.jsx) | `submit`, `security`, `saveRegion`; estado en `AppProvider`. La moneda es COP de solo lectura. |
| “Cambia cómo se muestran los importes administrativos” | [adminCurrency.js](../src/utils/adminCurrency.js) | `formatCOP`, `ADMIN_CURRENCY_LOCALE`; moneda COP y formato `es-CO` fijos, independientes de la región elegida. |
| “Cambia el precio COP de un material, la tasa USD/COP o revisa una migración de materiales” | [adminPricing.js](../src/utils/adminPricing.js) | `MATERIAL_PRICE_LIST` (COP/kg por material), `USD_TO_COP_RATE`, fecha, fuente, `convertUSDToCOP`, `roundCOP`, `normalizeAdminMaterials`; no confundir conversión con formato. |
| “Agrega un dato a una impresora” | [tecnico/Impresoras.jsx](../src/pages/tecnico/Impresoras.jsx) | `formularioInicial`, `abrirFormulario`, `guardarImpresora`. |
| “Cambia las reglas de falla o mantenimiento” | [tecnico/Diagnosticos.jsx](../src/pages/tecnico/Diagnosticos.jsx), [tecnico/Mantenimientos.jsx](../src/pages/tecnico/Mantenimientos.jsx) | `finalizarDiagnostico`, `guardarMantenimiento`, `iniciarIntervencion`, `finalizarIntervencion`. |
| “Cambia preparación, asignación o avance del operario” | [impresiones/Impresiones.jsx](../src/pages/impresiones/Impresiones.jsx) | `prepararImpresion`, `asignarImpresion`, `monitorearImpresion`, `registrarResultados`. |
| “Cambia solicitudes de reposición” | [iniciooperario/InicioOperario.jsx](../src/pages/iniciooperario/InicioOperario.jsx), [materiales/Materiales.jsx](../src/pages/materiales/Materiales.jsx) | Ambos tienen `solicitarReposicion`, pero guardan solicitudes distintas. |
| “Cambia las calculadoras del operario” | [calculos/CalcularCostos.jsx](../src/pages/calculos/CalcularCostos.jsx), [calculos/CalculadoraCostos.jsx](../src/pages/calculos/CalculadoraCostos.jsx) | `calcular`, `pesoTotal`, `costoTotal`, `costoProduccion`, `precioVenta`. |
| “Agrega una pantalla o modifica un menú” | [App.jsx](../src/App.jsx) y el menú del perfil | Sigue el [ejemplo de pantalla nueva](#pantalla-nueva); añadir un enlace no crea la ruta. |
| “Cambia colores, logo o diseño móvil” | [Mapa de diseño](#diseno) | Identifica primero el rol y la clase CSS del elemento. |
| “Que un pedido del cliente llegue al operario” | [Mapa de datos](#datos) y [conexión entre áreas](#conectar-areas) | Requiere compartir el pedido y sus reglas; actualmente no existe ese circuito completo. |

<a id="arquitectura"></a>

## 2. Cómo está conformado el proyecto

Es una **aplicación de una sola página o SPA**, desarrollada con React, JavaScript y JSX, preparada con Vite. React Router organiza las rutas. Hay estilos CSS por área, gráficos con Chart.js y exportación PDF con jsPDF. No hay un backend ni una base de datos central conectados.

La arquitectura se organiza por pantallas y roles. Las reglas están repartidas entre páginas, hooks y utilidades; actualmente no existe una capa única de servicios que gestione todos los pedidos del negocio.

```mermaid
flowchart TD
    H["index.html: contenedor root"] --> M["src/main.jsx: monta React y carga bases CSS"]
    M --> A["src/App.jsx: rutas, layouts y acceso por rol"]
    A --> P["PublicLayout: inicio, login, registro y carrito"]
    A --> AD["AdminLayout: AppProvider y Administrador"]
    A --> C["ClientePortal: secciones internas por estado"]
    A --> T["TechnicalLayout: menú, cabecera y Outlet"]
    A --> O["Operario: menú, cabecera y Outlet"]
    P --> PD["Carrito local"]
    AD --> AP["Páginas administrativas y colecciones locales compartidas"]
    C --> CD["Perfil y pedidos locales del cliente"]
    T --> TDATA["Páginas técnicas: equipos, diagnósticos y mantenimientos locales"]
    O --> OD["Páginas operativas: ejemplos y cambios principalmente temporales"]
```

Cada rama del diagrama conserva sus propios datos. El `AppProvider` del administrador no es un proveedor global para cliente, operario y técnico.

### Carpetas principales

```text
Prueba_React/
├── index.html                  Documento inicial y título de la pestaña
├── package.json                Dependencias y comandos npm
├── vite.config.js              Configuración de desarrollo y compilación
├── eslint.config.js            Reglas de revisión del código
├── public/                     Archivos servidos por URL: logos y fotografías
│   └── Imagenes/               Recursos de la vitrina pública
├── src/
│   ├── main.jsx                Entrada de React e importación de bases CSS
│   ├── App.jsx                 Mapa central de rutas y layouts
│   ├── index.css / App.css     Base común mínima
│   ├── components/             UI, menú y barra del administrador
│   │   ├── navbar/             Menú público
│   │   ├── carrito/            Carrito público
│   │   └── tecnico/            Layout, menú y cabecera técnicos
│   ├── context/                Contexto y proveedor de datos administrativos
│   ├── data/initialData.js     Semillas administrativas e informes de ejemplo
│   ├── hooks/                  Utilidades de estado persistido
│   ├── utils/                  Sesión, persistencia, moneda COP, cálculo STL y exportaciones
│   ├── js/auth.js              Adaptador de sesión para el portal cliente
│   ├── assets/                Imágenes importadas e iconos del cliente
│   ├── styles/                Bases CSS por rol y estilos técnicos
│   └── pages/
│       ├── Dashboard.jsx ...   Pantallas administrativas en la raíz de pages
│       ├── administrador/      Layout y CSS del administrador
│       ├── inicio/ login/ registro/  Pantallas públicas
│       ├── cliente/            Portal completo en Cliente.jsx y su CSS
│       ├── tecnico/            Dashboard, impresoras, diagnósticos y mantenimiento
│       ├── operario/           Layout del operario
│       ├── iniciooperario/     Inicio y alertas del operario
│       └── pedidos/ impresiones/ materiales/ configuracion/ calculos/
│                               Pantallas del operario
├── tests/                      Pruebas existentes de reglas y utilidades
├── scripts/                    Comprobaciones de integración y navegador
├── docs/                       Guías y documentación
├── dist/                       Compilación generada, si ya se ejecutó build
├── node_modules/               Dependencias instaladas
└── .qa/                        Evidencias y perfiles locales de prueba
```

Para modificar el producto se trabaja principalmente en `src/` y `public/`. `dist/` se regenera al compilar; `node_modules/` contiene dependencias. Editar esos resultados no mantiene el cambio en el código fuente.

### Términos que encontrarás al leer los archivos

| Término | Cómo reconocerlo y para qué sirve |
| --- | --- |
| Componente | Función que devuelve JSX: dibuja una parte de la interfaz. |
| Layout | Componente que organiza menú, cabecera y contenido de un área. |
| `Outlet` | Espacio del layout donde React Router muestra la página hija. |
| Props | Datos o funciones que un componente recibe de su padre. |
| `useState` | Guarda un valor mientras ese componente está montado; no implica persistencia. |
| Contexto y `useAppData()` | Permiten a las páginas administrativas acceder a datos del proveedor. |
| Hook | Función reutilizable de React, como `usePersistentState`. |
| `localStorage` | Guardado en ese navegador y dirección del sitio; no es una base compartida en servidor. |

<a id="recorrido"></a>

## 3. Recorrido paso a paso: de abrir una URL a guardar un cambio

Ejemplo: el cliente quiere modificar el formulario de **Materiales del administrador**, cuya dirección es `/admin/materiales`.

1. **Documento de entrada.** [index.html](../index.html) declara `#root` y carga `src/main.jsx`. Aquí se cambia el título de la pestaña, la descripción general o el favicon.
2. **Montaje de React.** [main.jsx](../src/main.jsx) dibuja `<App />` dentro de `root` e importa las bases de estilos. No define la pantalla de materiales.
3. **Selección y acceso.** [App.jsx](../src/App.jsx) encuentra la ruta `admin/materiales`. `RequireRole` comprueba la sesión local; `AdminLayout` coloca `AppProvider` alrededor de `Administrador`.
4. **Estructura visible.** [Administrador.jsx](../src/pages/administrador/Administrador.jsx) dibuja `Sidebar`, `Topbar` y `Outlet`. Entrega `search` y `onHistory` al contenido. El adaptador `AdminPage`, en `App.jsx`, convierte ese contexto de `Outlet` en props para la página.
5. **Pantalla y validación.** [Materials.jsx](../src/pages/Materials.jsx) obtiene datos con `useAppData()`. `blank` define el borrador; `submit` valida y construye el registro; `edit` prepara su edición.
6. **Actualización de datos.** `setMaterials` procede de [AppProvider.jsx](../src/context/AppProvider.jsx). React actualiza las pantallas consumidoras y [usePersistentState.js](../src/hooks/usePersistentState.js) intenta guardar la colección mediante [persistence.js](../src/utils/persistence.js).
7. **Resultado y presentación.** Tabla, detalle, indicadores y exportación toman los datos actualizados. Para cambiar la apariencia revisa la clase JSX y el selector correspondiente en [Administrador.css](../src/pages/administrador/Administrador.css).

```text
URL → App.jsx → layout → página → formulario y validación
    → setter del estado → persistencia → detalle, tabla e indicadores
```

Este recorrido de contexto y persistencia corresponde a administración. En cliente, técnico y operario debes seguir los lectores y las funciones de guardado de sus propios módulos, indicados a continuación.

<a id="rutas"></a>

## 4. Mapa de rutas y pantallas activas

Todas las rutas están declaradas en [App.jsx](../src/App.jsx). Cambiar solo el texto de un enlace no cambia la declaración de la ruta.

### Zona pública

| Ruta o elemento | Archivo activo | Ubicación del comportamiento |
| --- | --- | --- |
| `/` y secciones como `/#catalogo` | [inicio/Inicio.jsx](../src/pages/inicio/Inicio.jsx) | `productos`, `TarjetaProducto`, `Inicio`; secciones HTML por `id`. |
| `/login` | [login/Login.jsx](../src/pages/login/Login.jsx) | `usuarios`, `iniciarSesion`, `usuarioSesion`; cuentas provisionales. |
| `/registro` | [registro/Registro.jsx](../src/pages/registro/Registro.jsx) | `registrarUsuario`; valida campos, sin crear cuenta real. |
| Menú público | [components/navbar/Navbar.jsx](../src/components/navbar/Navbar.jsx) | `irASeccion`, acceso y apertura del carrito. |
| Carrito público | [components/carrito/Carrito.jsx](../src/components/carrito/Carrito.jsx) + [App.jsx](../src/App.jsx) | `Carrito` presenta; `PublicLayout` mantiene estado, altas, cantidades y bajas. |

`NavegacionSecciones`, en `App.jsx`, trata los hashes de secciones y compatibiliza enlaces antiguos. `PublicLayout` se utiliza también en login y registro.

### Administrador

El layout está en [administrador/Administrador.jsx](../src/pages/administrador/Administrador.jsx). El estado compartido pertenece a [AppProvider.jsx](../src/context/AppProvider.jsx); las páginas consumen [useAppData](../src/context/AppContext.js).

| Ruta | Página | Símbolos para ubicar lógica |
| --- | --- | --- |
| `/admin/dashboard` | [Dashboard.jsx](../src/pages/Dashboard.jsx) | `addedRevenue`, `active`, `stock`, `income`, `matches`, `pdf`. |
| `/admin/materiales` | [Materials.jsx](../src/pages/Materials.jsx) | `blank`, `materialStatus`, `submit`, `edit`, `filtered`, `exportData`. |
| `/admin/pedidos` | [Orders.jsx](../src/pages/Orders.jsx) | `tones`, `nextStatus`, `advance`, `filtered`, `csv`. El alta está en `NewJobForm.jsx`. |
| `/admin/calculos` | [Calculator.jsx](../src/pages/Calculator.jsx) | `density`, `grams` por pieza, `quantity`, `laborRate`, `quote`, `valid`, `readFile`, `pdf`, `NewJobForm`. |
| `/admin/reportes` | [Reports.jsx](../src/pages/Reports.jsx) | `reportData`, `filtered`, `total`, `expenses`, `pdf`, `exportExcel`. |
| `/admin/usuarios` | [Users.jsx](../src/pages/Users.jsx) | `blank`, `submit`, `filtered`, `security`. |
| `/admin/configuracion` | [Settings.jsx](../src/pages/Settings.jsx) | `ADMIN_CURRENCY`, `saveRegion`, `optimize`, `sections`; moneda de solo lectura. |

`/admin` redirige a su dashboard. `/administrador/*` y rutas antiguas como `/pedidos` son alias administrativos; **`/pedidos` no es la pantalla del operario**. Una ruta inexistente utiliza `NotFound` en `App.jsx`.

La presentación monetaria se centraliza en [adminCurrency.js](../src/utils/adminCurrency.js). `formatCOP` usa COP y separadores colombianos (`es-CO`) incluso si cambia la preferencia regional; formatear no convierte cifras. `normalizeAdminSettings` fija moneda y símbolo de los ajustes, mientras que [adminPricing.js](../src/utils/adminPricing.js) sí convierte los costos USD de referencia de la calculadora y los precios de materiales USD reconocidos.

La tasa fija es **1 USD = 3.530,93 COP**, fechada el **11 de diciembre de 2026** y verificada en la [Superintendencia Financiera](https://www.superfinanciera.gov.co/CargaDriver/). No se actualiza automáticamente. Los materiales ya marcados COP y los pedidos anteriores no se reconvierten; los otros perfiles conservan sus propios datos y fórmulas.

### Técnico

El layout activo es [components/tecnico/Layout.jsx](../src/components/tecnico/Layout.jsx); su mapa `titulos` determina el título de la cabecera según la URL. Los estilos están en `src/styles/tecnico/`.

| Ruta | Página | Símbolos para ubicar lógica |
| --- | --- | --- |
| `/tecnico` | [tecnico/Dashboard.jsx](../src/pages/tecnico/Dashboard.jsx) | `cargarInformacion`, `impresorasActivas`, `mantenimientosPendientes`, `actividad`. |
| `/tecnico/impresoras` | [tecnico/Impresoras.jsx](../src/pages/tecnico/Impresoras.jsx) | `formularioInicial`, `abrirFormulario`, `guardarImpresora`, `guardarEnAlmacenamiento`, `darDeBaja`. |
| `/tecnico/diagnosticos` | [tecnico/Diagnosticos.jsx](../src/pages/tecnico/Diagnosticos.jsx) | `guardarDiagnostico`, `iniciarRevision`, `finalizarDiagnostico`, `prepararEstadoImpresora`. |
| `/tecnico/mantenimientos` | [tecnico/Mantenimientos.jsx](../src/pages/tecnico/Mantenimientos.jsx) | `diagnosticosDisponibles`, `guardarMantenimiento`, `iniciarIntervencion`, `finalizarIntervencion`, `guardarOperacionCompleta`. |

### Operario

El layout está en [operario/Operario.jsx](../src/pages/operario/Operario.jsx), que contiene su menú, cabecera, notificaciones y `Outlet`. Las páginas tienen su CSS en la misma carpeta que su JSX.

| Ruta | Página | Símbolos para ubicar lógica |
| --- | --- | --- |
| `/operario` | [iniciooperario/InicioOperario.jsx](../src/pages/iniciooperario/InicioOperario.jsx) | `pedidos`, `alertas`, `solicitarReposicion`. |
| `/operario/pedidos` | [pedidos/Pedidos.jsx](../src/pages/pedidos/Pedidos.jsx) | `pedidosFiltrados`, `calcularPesoTotal`, `obtenerClaseEstado`. |
| `/operario/impresiones` | [impresiones/Impresiones.jsx](../src/pages/impresiones/Impresiones.jsx) | `actualizarTrabajo`, `prepararImpresion`, `asignarImpresion`, `iniciarImpresion`, `monitorearImpresion`, `registrarResultados`. |
| `/operario/materiales` | [materiales/Materiales.jsx](../src/pages/materiales/Materiales.jsx) | `materiales`, `obtenerEstado`, `abrirSolicitud`, `solicitarReposicion`. |
| `/operario/calculos` | [calculos/Calculos.jsx](../src/pages/calculos/Calculos.jsx) | `pestana`; monta `CalcularCostos` o `CalculadoraCostos`. También se usa en un modal de Impresiones. |
| `/operario/configuracion` | [configuracion/Configuracion.jsx](../src/pages/configuracion/Configuracion.jsx) | `guardarPerfil`, `guardarNotificaciones`, `leerNombreOperario`. |

### Archivos con nombres que pueden confundirte

| Nombre | Cómo distinguirlo |
| --- | --- |
| `pages/Materials.jsx` / `pages/materiales/Materiales.jsx` | Inventario administrativo / consulta y reposición del operario. |
| `pages/Orders.jsx` / `pages/pedidos/Pedidos.jsx` | Gestión administrativa / consulta del operario. |
| `pages/Calculator.jsx` / `pages/calculos/*` | Cotizador STL administrativo / calculadoras del operario. |
| `pages/Dashboard.jsx` / `pages/tecnico/Dashboard.jsx` | Panel administrativo / panel técnico. El cliente tiene otro `Dashboard` dentro de `Cliente.jsx`. |
| `components/Sidebar.jsx` / `components/tecnico/Sidebar.jsx` | Menú administrativo / menú técnico. El del operario está dentro de `Operario.jsx`. |
| `components/Navbar.jsx` | Está vacío y no es el menú público activo. El real está en `components/navbar/Navbar.jsx`. |
| `pages/tecnico/Tecnico.jsx` y `Tecnico.css` | Están vacíos y no definen el área técnica actual. Su entrada es `components/tecnico/Layout.jsx`. |
| `hooks/useLocalStorage.js` | Existe, pero no tiene consumidores en `src` en la versión revisada. Administración usa `usePersistentState`. |

Algunos comentarios históricos están desactualizados. Por ejemplo, `App.css` afirma que no se importa, pero `App.jsx` sí lo importa. Para determinar qué se ejecuta, sigue los `import`, las rutas y las llamadas actuales.

<a id="portal-cliente"></a>

## 5. Cómo orientarte dentro del archivo grande del cliente

[Cliente.jsx](../src/pages/cliente/Cliente.jsx) contiene datos, lógica, componentes y navegación del portal. Su función exportada se llama `ClientePortal`, aunque `App.jsx` la importa con el nombre `Cliente`.

**La única ruta es `/cliente`.** Las secciones cambian mediante `seccion` e `irA`; no existen rutas `/cliente/pedidos` o `/cliente/catalogo` en el router actual.

| Lo que ves en el portal | Valor de `seccion` | Componente que debes buscar |
| --- | --- | --- |
| Inicio | `dashboard` | `function Dashboard`. |
| Catálogo | `catalogo` | `function Catalogo`. |
| Realizar pedido | `realizar` | `RealizarPedido` → `Paso1`, `Paso2`, `Paso3`. |
| Mis pedidos | `pedidos` | `function MisPedidos`. |
| Estado de un pedido guardado | `estado` | `function DetalleGuardado`. |
| Estado ilustrativo sin pedido guardado | `estado` | `function EstadoPedido`; usa ejemplos independientes. |
| Configuración | `config` | `function Configuracion`. |

### Orden de lectura recomendado dentro de `Cliente.jsx`

| Paso | Busca | Qué encontrarás |
| --- | --- | --- |
| 1 | `CATALOGO`, `PRECIOS_MATERIAL`, `MATERIALES`, `COLORES`, `DENSIDADES`, `FILTROS` | Productos, tarifas y opciones de los formularios. |
| 2 | `ETAPAS_PEDIDO`, `pedidoCerrado`, `estadoPedido` | Estados de los pedidos locales y reglas para reconocerlos. |
| 3 | `leerDatosCliente`, `guardarJSON`, `PEDIDO_INICIAL` | Lectura, escritura y valores iniciales del pedido. |
| 4 | `function usePedidoForm` | Estado y reglas del formulario; cálculo, referencia, pasos y confirmación. |
| 5 | `setCampoPrecio`, `const precio`, `const iva`, `const total` | Cómo cambia el importe. Revisa también `precioFijo` y `precargarProducto`. |
| 6 | `cargarArchivo`, `siguiente`, `finalizar` | Validación del archivo, avance del formulario y objeto que se guarda. |
| 7 | `function ClientePortal` | Sesión, perfil, pedidos, menú y selección de componentes visibles. |
| 8 | `avanzarEstado`, `cancelarPedido`, `guardarPerfil` | Actualizaciones de pedidos y perfil. |
| 9 | `function Paso1`, `function Paso2`, `function Paso3` | Campos del proyecto; envío/pago/resumen; confirmación. |
| 10 | `HISTORIAL_PEDIDOS`, `NOTIFICACIONES`, `FLUJO`, `ACTUALIZACIONES` | Datos de demostración. Cambiarlos no actualiza los pedidos que ya guardaste. |

Para agregar una sección interna, revisa el botón `navItem`, el estado `seccion`, `irA`, `PLACEHOLDERS` y las condiciones de renderizado del contenido. Una subruta real requeriría además modificar el modelo de navegación en `App.jsx`; no se obtiene solo añadiendo un botón.

<a id="datos"></a>

## 6. Dónde viven los datos y quién los guarda

No busques una carpeta de controladores o endpoints para guardar un pedido: la versión revisada trabaja con React y almacenamiento del navegador. Las claves permiten localizar rápidamente al dueño de cada dato.

| Dato o clave | Quién lo gestiona | Persistencia y alcance |
| --- | --- | --- |
| `printsmart.materials.v1`, `printsmart.orders.v1` | [AppProvider.jsx](../src/context/AppProvider.jsx) | Materiales y pedidos administrativos en `localStorage`. |
| `printsmart.users.v1`, `printsmart.settings.v1`, `printsmart.activity.v1` | [AppProvider.jsx](../src/context/AppProvider.jsx) | Usuarios, ajustes e historial administrativos. |
| `carritoPrintSmart` | [App.jsx](../src/App.jsx) → `PublicLayout` | Carrito público, independiente del portal cliente. |
| `usuarioPrintSmart` | [Login.jsx](../src/pages/login/Login.jsx), [session.js](../src/utils/session.js) | Sesión provisional. `getSession`, `normalizeRole`, `rolePath`, `clearSession`. |
| `rolActual`, `clienteNombre`, `clienteEmail` | [session.js](../src/utils/session.js), [auth.js](../src/js/auth.js) | Compatibilidad de sesión en `sessionStorage`. |
| `ps3d_cliente_v1:<email>:perfil` y `:pedidos` | [Cliente.jsx](../src/pages/cliente/Cliente.jsx) → `clave`, `guardarJSON` | Perfil y pedidos del cliente en `localStorage`. |
| `ps3d_sidebar_oculto` | [Cliente.jsx](../src/pages/cliente/Cliente.jsx) | Preferencia local del menú. |
| `impresoras`, `diagnosticos`, `mantenimientos` | [Páginas técnicas](../src/pages/tecnico/) | Registros técnicos locales relacionados entre sí. |
| `tecnicoPerfil` | [tecnico/Navbar.jsx](../src/components/tecnico/Navbar.jsx) | Perfil técnico local. |
| `printsmart_nombre_operario` | [Configuracion.jsx](../src/pages/configuracion/Configuracion.jsx), [Operario.jsx](../src/pages/operario/Operario.jsx) | Nombre persistido; evento `printsmart_nombre_actualizado` para actualizar el encabezado. |
| `solicitudes_reposicion` | [InicioOperario.jsx](../src/pages/iniciooperario/InicioOperario.jsx) | Solicitudes locales persistidas desde Inicio. |
| `impresiones`, `solicitudes` de Materiales del operario | [Impresiones.jsx](../src/pages/impresiones/Impresiones.jsx), [Materiales.jsx](../src/pages/materiales/Materiales.jsx) | Estado temporal de la pantalla. |
| Archivo STL y referencia seleccionada | [Calculator.jsx](../src/pages/Calculator.jsx), [Cliente.jsx](../src/pages/cliente/Cliente.jsx) | El contenido no se almacena permanentemente. El pedido cliente conserva su nombre. |

### Cuatro detalles que explican muchos problemas al modificar datos

1. **Cambiar una semilla no actualiza por sí solo registros existentes.** [initialData.js](../src/data/initialData.js) proporciona los valores administrativos iniciales. Si ya existe una colección guardada, se lee esa colección. La migración acotada `normalizeAdminMaterials` convierte sus precios USD identificados; para otros campos nuevos hay que admitir su ausencia o definir su migración. Borrar el almacenamiento no es una migración.
2. **Los arrays no reciben campos nuevos automáticamente.** [persistence.js](../src/utils/persistence.js) valida el tipo principal y conserva arrays guardados. No completa cada registro desde las semillas. Un nombre de clave nuevo también deja los datos anteriores bajo la clave antigua si no se migran.
3. **No todos los datos con el mismo nombre se comparten.** El inventario administrativo, los materiales del operario y las opciones del cliente son fuentes separadas. Las solicitudes de reposición de Inicio y Materiales del operario también tienen estructuras distintas.
4. **Algunos valores se copian al confirmar.** El carrito guarda nombre y precio del producto; los pedidos guardan su importe. Cambiar una tarifa o un catálogo no recalcula automáticamente registros ya confirmados. El correo de contacto del perfil cliente tampoco cambia la identidad usada en su clave de pedidos.

El historial administrativo se añade mediante `logActivity` y conserva hasta 40 eventos. Los avisos temporales se muestran mediante `notify`; ambos están en `AppProvider.jsx`. Un aviso de éxito por sí solo no demuestra que exista un servicio remoto.

Para los ajustes administrativos, `usePersistentState` recibe `normalizeAdminSettings` como tercer argumento opcional al leer; para materiales recibe `normalizeAdminMaterials`. `AppProvider.setSettings` normaliza además cambios posteriores de ajustes. El carrito y las otras colecciones conservan su uso sin esos normalizadores; se mantiene la protección de datos incompatibles.

La migración monetaria solo reconoce un material con `currency: "USD"` o una semilla sin moneda cuyo ID, nombre, unidad y precio coincidan exactamente con los originales. Guarda `currency: "COP"` y la procedencia `priceConversion`; una segunda lectura no vuelve a multiplicar el precio. Un precio personalizado sin ese origen USD se conserva. Al confirmar una edición en Materiales, el precio escrito se interpreta como COP y se elimina la procedencia anterior; los pedidos ya guardados no se recalculan.

<a id="diseno"></a>

## 7. Dónde cambiar diseño, menús, logos e imágenes

### Estilos por área

Busca primero el `className` del elemento en su JSX y después el selector en CSS. Las bases cargan en [main.jsx](../src/main.jsx); las páginas y layouts importan sus hojas particulares.

| Área | Estilos a revisar | Contenedor que delimita el área |
| --- | --- | --- |
| Base común | [index.css](../src/index.css), [App.css](../src/App.css) | Reglas comunes a toda la aplicación. |
| Pública | [public-base.css](../src/styles/public-base.css), [Inicio.css](../src/pages/inicio/Inicio.css), [Navbar.css](../src/components/navbar/Navbar.css), [Carrito.css](../src/components/carrito/Carrito.css); login y registro tienen su CSS. | `.public-scope`. |
| Administración | [Administrador.css](../src/pages/administrador/Administrador.css), [native.css](../src/styles/native.css), [admin-base.css](../src/styles/admin-base.css) | `.admin-scope`. Variables como `--primary`, `--sidebar-width`, `--topbar-height`. |
| Cliente | [Cliente.css](../src/pages/cliente/css/Cliente.css), [variables.css](../src/pages/cliente/css/variables.css), [responsive.css](../src/pages/cliente/css/responsive.css), [sidebar_toggle.css](../src/pages/cliente/css/sidebar_toggle.css), [carrito.css](../src/pages/cliente/css/carrito.css) | `.cliente-scope`; revisar tanto variables `--cl-*` como `--purple-*` según el selector. |
| Técnico | [styles/tecnico/](../src/styles/tecnico/): `base.css`, `Layout.css`, `Sidebar.css`, `Navbar.css` y una hoja por página. | `.tecnico-scope`. |
| Operario | [operario-base.css](../src/styles/operario-base.css), [Operario.css](../src/pages/operario/Operario.css) y CSS junto al JSX de cada pantalla. | `.operario-scope`. |

Una regla como `:where(.admin-scope) .sidebar` afecta el menú administrativo. No cambia el técnico ni el operario. Para modificar móvil, revisa también los `@media` y las hojas de ajustes que se importan después.

El archivo `pages/cliente/css/carrito.css` no controla el carrito público. Su hoja está en `components/carrito/Carrito.css`.

### Menús, barras y controles

| Elemento | Archivo que debes editar |
| --- | --- |
| Menú del administrador | [components/Sidebar.jsx](../src/components/Sidebar.jsx) → `options`. |
| Buscador y barra del administrador | [components/Topbar.jsx](../src/components/Topbar.jsx) → `placeholders`; el filtro de registros se hace en cada página. |
| Menú público | [components/navbar/Navbar.jsx](../src/components/navbar/Navbar.jsx) → `irASeccion`. |
| Menú del cliente | [Cliente.jsx](../src/pages/cliente/Cliente.jsx) → `navItem`, `irA`, `seccion`. |
| Menú técnico y títulos | [tecnico/Sidebar.jsx](../src/components/tecnico/Sidebar.jsx) → `menuItems`; [Layout.jsx](../src/components/tecnico/Layout.jsx) → `titulos`. |
| Cabecera y perfil técnico | [tecnico/Navbar.jsx](../src/components/tecnico/Navbar.jsx) → `perfilInicial`, `guardarPerfil`, `cambiarFoto`. |
| Menú, cabecera y notificaciones del operario | [Operario.jsx](../src/pages/operario/Operario.jsx) → `modulos`, `notificaciones`, `sidebarCollapsed`. |
| Botones, diálogos y tarjetas reutilizados en administración | [UI.jsx](../src/components/UI.jsx). Revisar sus consumidores porque el cambio puede afectar varias pantallas administrativas. |
| Iconos administrativos | [Icon.jsx](../src/components/Icon.jsx). Otros módulos también usan `lucide-react`; el cliente importa [iconos.css](../src/assets/iconos.css). |
| Gráfico y lista de actividad administrativos | [BarChart.jsx](../src/components/BarChart.jsx), [ActivityList.jsx](../src/components/ActivityList.jsx). Los datos llegan desde sus páginas o proveedor. |

### Recursos de marca e imágenes

| Recurso | Dónde se usa |
| --- | --- |
| [public/Imagenes/logo.jpeg](../public/Imagenes/logo.jpeg) | Menú y pie públicos, login, registro y menú del operario. |
| [public/logo2.jpeg](../public/logo2.jpeg) | Menú administrativo y menú del cliente; `index.html` también lo referencia como favicon. |
| [public/logo-smartprint.jpeg](../public/logo-smartprint.jpeg) | Menú técnico. |
| [public/Imagenes/](../public/Imagenes/) | Fotografías del catálogo público, portada y sección de empresa; referencias en `Inicio.jsx`. |
| [src/assets/img/](../src/assets/img/) | Catálogo del portal cliente; `imagenCatalogo` lo resuelve mediante `import.meta.glob`. |

Los recursos de `public/` se referencian desde la raíz de la URL, por ejemplo `/Imagenes/logo.jpeg`. Los de `src/assets/` se resuelven mediante imports o el mecanismo de Vite usado por el módulo. Respeta las mayúsculas, los espacios y la extensión exacta del archivo.

<a id="ejemplos"></a>

## 8. Ejemplos: cómo recorrer un cambio completo

### A. “Quiero cambiar el precio de un producto”

1. Identifica dónde lo vio: vitrina pública o catálogo del portal cliente.
2. En la vitrina, cambia `precio` en `Inicio.jsx` → `productos`. En el portal, revisa `Cliente.jsx` → `CATALOGO`.
3. Si se refiere a tarifa de fabricación del cliente, revisa `PRECIOS_MATERIAL` y `usePedidoForm`, no solamente `CATALOGO`.
4. Comprueba la interacción con cantidad, material y relleno: `setCampoPrecio` anula `precioFijo` y utiliza la fórmula de referencia. Actualmente no conserva necesariamente el precio unitario de catálogo al cambiar cantidad.
5. Revisa un carrito nuevo y uno existente: el precio copiado en el carrito y el total de pedidos confirmados no se actualizan automáticamente.

Para una tarifa administrativa, la cadena es distinta: `Materials.jsx` guarda `material.price` en COP; `Calculator.jsx` recibe cantidad y tarifa manual COP/h; [calculateQuote](../src/utils/calculator.js) calcula el lote, convierte las referencias USD de máquina y energía y añade el recargo. [estimateLabor](../src/utils/adminLabor.js) estima por separado el trabajo activo en COP. El precio del material ya en COP no se convierte otra vez. Las fórmulas del operario permanecen en sus dos calculadoras.

Si solo cambia la presentación de importes administrativos, abre `adminCurrency.js` → `formatCOP`. La moneda permanece en COP y el formato en `es-CO`; no hay un selector para convertirla. Los encabezados CSV y XML indican COP y conservan sus valores numéricos, sin reemplazarlos por textos monetarios formateados.

Para cambiar la conversión efectiva, abre `adminPricing.js`: actualiza tasa, fecha y fuente juntas. Revisa también `normalizeAdminMaterials`, las tarifas USD de máquina/energía en `calculateQuote` y los redondeos de cada rubro. Cambiar la tasa no reconvierte materiales que ya están marcados COP ni modifica pedidos anteriores.

Para cambiar mano de obra, abre `adminLabor.js`: la preparación es de 8 minutos por lote; el acabado depende de cantidad, peso por pieza, material y capa; la supervisión representa el 2 % del tiempo total de máquina. La tarifa inicial de 12.000 COP/h se edita en Cálculos. Son parámetros ilustrativos y configurables, no una tarifa de mercado ni una medición automática. La referencia de una pieza Onyx de 124,5 g, capa 0,1 mm y recargo 25 % estima unos 40,41 minutos activos, cobra **COP 8.081,13** de mano de obra y totaliza **COP 336.315,21**.

### B. “Agrega una fecha de entrega al pedido del administrador”

1. Abre [NewJobForm.jsx](../src/components/NewJobForm.jsx). Añade el campo al estado `form`, al JSX y a la validación de `submit`; define su formato y si es obligatorio.
2. Revisa el objeto guardado. `submit` incluye `...form` y convierte explícitamente algunos números; un nuevo campo numérico necesitará su conversión. Si viene desde la cotización, ajusta también la precarga y el objeto `quote` entregado por `Calculator.jsx`.
3. En [Orders.jsx](../src/pages/Orders.jsx), muéstralo en el detalle o tabla y añádelo a `filtered` y `csv` si debe buscarse o exportarse.
4. Documenta el campo y ajusta los ejemplos de `initialOrders` en [initialData.js](../src/data/initialData.js).
5. Define cómo mostrar pedidos antiguos sin fecha: una ausencia admisible, un valor por defecto o una migración. Verifica creación desde el menú y desde una cotización, edición si la incorporas, descarga y recarga.

Este formulario es administrativo. Para añadir la misma información al cliente tendrás que recorrer aparte `PEDIDO_INICIAL` o `datosEnvio`, `Paso1`/`Paso2`, `finalizar` y `DetalleGuardado` de `Cliente.jsx`.

`NewJobForm` guarda `quantity` y los totales `quote.grams → weight` y `quote.printHours → hours`; conserva además `gramsPerUnit`, `printHoursPerUnit`, `laborHours`, `laborRate` y `labor` cuando existen. Al provenir de cotización, cantidad, material, peso, horas, importe y recargo quedan bloqueados: se modifican en Cálculos para mantener coherencia. En alta manual son editables y el usuario introduce los totales del lote.

### C. “Cambia cuándo se descuenta el material o agrega un estado”

1. Revisa [Orders.jsx](../src/pages/Orders.jsx): `tones` define etiquetas/colores; `nextStatus` define la siguiente acción; `advance` comprueba y descuenta stock al entrar en `En producción`.
2. Busca todos los textos del estado en `src`: filtros, botones e indicadores los comparan como cadenas. [Dashboard.jsx](../src/pages/Dashboard.jsx) interpreta estados y [NewJobForm.jsx](../src/components/NewJobForm.jsx) asigna el inicial.
3. Si mueves el descuento, retíralo del momento anterior y define cómo impedir un segundo consumo y qué ocurre ante una anulación. El flujo actual no tiene un registro separado de movimientos ni transacciones de servidor.
4. Verifica stock suficiente e insuficiente, avance repetido y recarga. Las listas del operario no pasan por `advance`.

**Detalle de materiales:** administración relaciona el material de un pedido por su **nombre**, no por ID. `Materials.submit` actualiza pedidos cuando se renombra. Pasar a IDs exige ajustar y migrar los consumidores. Para cambiar densidad de resina, revisa tanto `Calculator.density` como la conversión `1100` de `Orders.advance`.

**Cantidad y consumo:** `weight` ya incluye todas las piezas. `Orders.advance` debe descontarlo directamente, sin multiplicar otra vez por `quantity`. `hours` también es total; `gramsPerUnit` y `printHoursPerUnit` son solo las bases por pieza. Los pedidos anteriores sin cantidad conservan sus importes y se presentan como una pieza.

### D. “Agrega un campo a la ficha de impresora”

1. Abre [Impresoras.jsx](../src/pages/tecnico/Impresoras.jsx) y sigue `formularioInicial` → `abrirFormulario` → `guardarImpresora`.
2. Añade el control con su `name` y comprueba que se incluya en el objeto `datos` guardado. Un input visible no basta.
3. Haz que se recupere al editar y se muestre en la ficha. Si debe encontrarse por búsqueda, revisa `impresorasFiltradas`.
4. Admite equipos antiguos sin el dato y revisa [Impresoras.css](../src/styles/tecnico/Impresoras.css) si cambia el espacio de la ficha.
5. Comprueba alta, edición, búsqueda y recarga. Esto no añade el campo a la lista fija de equipos del operario.

### E. “Después de reparar, quiero cambiar cuándo vuelve a estar disponible”

Abre [Mantenimientos.jsx](../src/pages/tecnico/Mantenimientos.jsx) y busca `finalizarIntervencion`, `existeFallaCorrectivaPendiente` y `nuevoEstadoImpresora`. La escritura de mantenimiento y equipo se coordina en `guardarOperacionCompleta`. Revisa también `Diagnosticos.jsx` → `prepararEstadoImpresora`, los filtros de `Impresoras.jsx` y los indicadores del dashboard técnico.

Verifica al menos una prueba aprobada, una fallida y otra falla correctiva todavía pendiente. Cambiar únicamente la etiqueta visible no cambia la elegibilidad de equipos ni sus estados guardados.

### F. “Quiero otra columna en el informe o un PDF distinto”

Primero cambia los datos y filas preparados por la página: `Reports.jsx` para informes, `Materials.jsx` → `exportData` para inventario, `Orders.jsx` → `csv` para pedidos o `Calculator.jsx` → `pdf` para cotizaciones. Después revisa [export.js](../src/utils/export.js) si cambia el formato común de descarga.

Para formato monetario de pantalla, PDF, ejes y tooltips, revisa también `adminCurrency.js` → `formatCOP` y su uso en `BarChart.jsx`. Mantén las columnas monetarias de CSV y XML como números e identifica COP en sus encabezados.

`Reports.jsx` usa `reportData`, una serie de ejemplo de 2023. Para convertirlo en un informe de operaciones reales hay que definir la fuente de ingresos/gastos y fechas, conectarla y usar los mismos filtros para totales, gráfico y exportaciones. Agregar un pedido no modifica automáticamente esa serie.

<a id="pantalla-nueva"></a>

### G. “Agrega una pantalla al menú”

Ejemplo futuro: una pantalla administrativa de entregas en `/admin/entregas`.

1. Crea el componente de página y su interfaz.
2. Impórtalo en [App.jsx](../src/App.jsx) y añade una ruta hija de `admin`. Si recibe el buscador, usa el patrón `<AdminPage page={NuevaPagina} />`.
3. Añade la opción a [Sidebar.jsx](../src/components/Sidebar.jsx) → `options`.
4. Añade el texto del buscador a [Topbar.jsx](../src/components/Topbar.jsx) → `placeholders` e implementa el filtro en la página.
5. Consume datos administrativos existentes con `useAppData`. Si la nueva entidad debe compartirse, define su estado en `AppProvider`, su clave de persistencia y la compatibilidad de sus registros.
6. Aplica CSS dentro de `.admin-scope` y verifica URL directa, recarga, menú y perfil permitido. Conserva el router central único.

Para técnico, añade la ruta hija, `menuItems` en su Sidebar y `titulos` en su Layout. Para operario, añade la ruta hija y `modulos` en `Operario.jsx`. Para cliente, sigue primero el [mapa de navegación interna](#portal-cliente).

<a id="conectar-areas"></a>

### H. “Quiero que el pedido pase automáticamente entre perfiles”

Esta petición afecta la arquitectura. El cliente guarda sus pedidos en `ps3d_cliente_v1:<email>:pedidos`; administración usa `printsmart.orders.v1`; el operario utiliza una lista propia en memoria. Las impresoras técnicas y las asignadas por el operario también son fuentes diferentes.

Para planearlo, localiza los puntos de creación y actualización: `Cliente.jsx` → `usePedidoForm` y `finalizar`; `NewJobForm.jsx` → `submit`; `Orders.jsx` → `advance`; `Impresiones.jsx` → `actualizarTrabajo`; y las escrituras técnicas. Después define un identificador común, estados, permisos, unidades, archivos y reglas de inventario. Conecta esos puntos a un servicio compartido y migra los registros que correspondan. Renombrar componentes o copiar una lista no crea el proceso compartido.

Lo mismo aplica a “activar pagos” o “crear cuentas reales”: hay que incorporar el servicio correspondiente. `Paso2` muestra opciones de pago y `Registro.jsx` valida campos, pero actualmente no existen los servicios remotos que realizan esas operaciones.

<a id="busquedas"></a>

## 9. Cómo encontrar el lugar rápidamente en el editor o terminal

En VS Code, `Ctrl + P` abre un archivo por nombre y `Ctrl + Shift + F` busca un texto en el proyecto. Dentro del archivo, usa `Ctrl + F` con el símbolo de las tablas. Para nombres repetidos, escribe parte de la carpeta, por ejemplo `tecnico/Impresoras` o `pages/Orders`.

Desde la raíz del proyecto, estos comandos de PowerShell permiten seguir la misma pista:

```powershell
# Confirmar dónde estás trabajando
git branch --show-current
git status --short

# Buscar un texto exacto que ves en pantalla
rg -n -F 'Nuevo Trabajo de Impresión' src

# Identificar rutas y los componentes importados
rg -n 'RequireRole|AdminLayout|TechnicalLayout|path=' src/App.jsx

# Localizar las reglas del pedido cliente
rg -n 'usePedidoForm|const iva|precioFijo|ETAPAS_PEDIDO|cancelarPedido' src/pages/cliente/Cliente.jsx

# Saber quién lee o escribe un dato
rg -n -F 'printsmart.orders.v1' src
rg -n 'setOrders|setMaterials|useAppData' src

# Encontrar las referencias reales a un logo
rg -n 'logo.jpeg|logo2.jpeg|logo-smartprint.jpeg' src index.html

# Buscar la clase del menú y sus ajustes móviles
rg -n --glob '*.css' 'sidebar-tecnico|@media' src/styles/tecnico
```

Si el cambio no aparece, revisa en este orden: archivo importado y perfil correctos; clase y hoja CSS realmente cargadas; datos persistidos frente a semillas; otro selector que sobrescriba el estilo; estado temporal frente a guardado; diferencia entre `localhost`, `127.0.0.1` o puertos del navegador.

<a id="verificacion"></a>

## 10. Cómo comprobar un cambio y mantener esta guía útil

Para un cambio visual pequeño, recorre el elemento afectado y sus tamaños de pantalla relevantes. Para una regla de datos, verifica creación, actualización, casos inválidos y recarga. Si cambias un componente compartido, revisa las pantallas que lo importan.

| Tipo de cambio | Comprobación apropiada |
| --- | --- |
| Cálculo, geometría STL o exportación CSV | Revisar las expectativas de [business.test.js](../tests/business.test.js) y ejecutar las pruebas pertinentes. |
| Persistencia o sesión | Revisar [persistence.test.js](../tests/persistence.test.js) y [session.test.js](../tests/session.test.js); comprobar que salir conserve datos de negocio. |
| Imports, nueva página, ruta o recurso | Ejecutar revisión estática, compilación y `check-integration.mjs`; probar enlace y recarga directa. |
| Formulario o campo nuevo | Crear un registro, comprobar validación, detalle, exportación si aplica, recarga y registros antiguos sin el campo. |
| CSS o componente compartido | Verificar sus consumidores y móviles; confirmar que los selectores continúen dentro del rol previsto. |

Los comandos disponibles en el proyecto son:

```powershell
npm.cmd run lint
npm.cmd test
npm.cmd run build
node scripts/check-integration.mjs
```

Para ejecutar la interfaz usa `npm.cmd run dev` y la dirección que indique Vite. En una instalación nueva, las dependencias se preparan con `npm.cmd ci`; los requisitos de Node están en el [README](../README.md). Esta guía describe comandos y criterios de revisión; su creación no implica una nueva ejecución de esas pruebas.

El recorrido automatizado de navegador está en [integration-smoke.mjs](../scripts/integration-smoke.mjs). Sus instrucciones exigen un perfil exclusivo de QA porque prepara datos de prueba. Consulta la [documentación de verificación](VERIFICACION.md) antes de ejecutarlo. `.qa/` y `dist/` son resultados locales, excluidos de Git.

Si una futura modificación cambia una ruta, una clave o el nombre de una función, actualiza su fila en esta guía. Los símbolos se usan como referencia principal para que puedas encontrarlos aunque se desplacen las líneas del archivo.

**Documentación complementaria:** [explicación para el cliente y preguntas frecuentes](ANALISIS_CLIENTE_INTEGRADO.md), [reglas y fórmulas de arquitectura](ARQUITECTURA.md), [guía detallada por archivo](CODIGO.md), [README](../README.md).
