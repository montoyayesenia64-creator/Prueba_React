# Ubicación del código por módulo

Esta es la guía para responder rápidamente: **“El profesor me pide cambiar algo; ¿qué archivo abro y qué busco?”** Está ubicada dentro de `src/` y describe la rama `Integrado`.

Cada archivo `.js`, `.jsx` y `.css` de `src/` tiene un comentario **`GUIA DE UBICACION`** cerca del inicio. Indica su módulo, su responsabilidad, qué modificar y qué otros archivos revisar. En CSS con marcador `scope`, la guía aparece después de ese marcador. También se documentaron `index.html`, `vite.config.js` y `eslint.config.js`.

Las imágenes no contienen comentarios de código. Los manifiestos JSON, como `package.json`, se explican aquí porque JSON no admite comentarios.

**Índice:** [Cómo ubicarte](#inicio) · [Administrador](#administrador) · [Público y acceso](#publico) · [Cliente](#cliente) · [Operario](#operario) · [Técnico](#tecnico) · [Archivos comunes](#comunes) · [Ejemplos por módulo](#ejemplos) · [Comprobar el cambio](#comprobar).

<a id="inicio"></a>

## 1. Cómo ubicarte en cinco pasos

1. **Identifica el perfil:** administrador, cliente, operario, técnico o visitante.
2. **Mira la dirección:** `/admin/materiales` y `/operario/materiales` son pantallas diferentes.
3. **Busca la pantalla en su tabla de esta guía** y abre el enlace al archivo.
4. **Lee su cabecera `GUIA DE UBICACION`** y busca con `Ctrl + F` el nombre de la función, variable o clase indicada.
5. **Sigue el cambio completo:** formulario → validación → dato guardado → detalle/tabla → exportación, cuando corresponda. Para diseño, sigue `className` → selector CSS.

En VS Code puedes abrir esta guía con `Ctrl + P` y escribir `UBICACION_DEL_CODIGO`. Para localizar todas las cabeceras, usa `Ctrl + Shift + F` y busca `GUIA DE UBICACION` dentro de `src`.

### Tres tipos de cambio

| Lo que pide | Dónde empezar |
| --- | --- |
| Texto, botón, columna, campo visible | Archivo JSX de la pantalla o componente. |
| Color, tamaño, posición o diseño móvil | Clase CSS del elemento y hoja del módulo. |
| Cálculo, validación, estado o guardado | Función de la pantalla, utilidad o proveedor indicado en su cabecera. |

El recorrido general es `index.html → main.jsx → App.jsx → layout del perfil → pantalla`. Las rutas están en `App.jsx`. El contexto `AppProvider` comparte datos solamente dentro del administrador; las otras áreas tienen sus propios registros.

<a id="administrador"></a>

## 2. Módulo administrador

**Cómo reconocerlo:** rutas `/admin/*`. `/admin` abre el panel de control. Las páginas de negocio están directamente en `src/pages/`, con nombres en inglés.

### Pantallas y reglas

| Archivo | Qué hace | Qué buscar para cambiar algo |
| --- | --- | --- |
| [pages/administrador/Administrador.jsx](pages/administrador/Administrador.jsx) | Organiza menú, barra, contenido, búsqueda y diálogos globales. | `modal`, `searches`, `openSection`, `handleLogout`; el diálogo Nuevo Trabajo abre `NewJobForm`. |
| [pages/Dashboard.jsx](pages/Dashboard.jsx) | Indicadores, búsquedas del panel y exportación PDF. | `addedRevenue`, `active`, `stock`, `income`, `matches`, `pdf`. Parte de bases de demostración. |
| [pages/Materials.jsx](pages/Materials.jsx) | Alta y edición de materiales, stock, filtros, alertas y CSV. | `blank`, `materialStatus`, `submit`, `edit`, `filtered`, `exportData`. |
| [pages/Orders.jsx](pages/Orders.jsx) | Consulta y detalle de pedidos, aprobación, rechazo y consumo al producir. | `tones`, `nextStatus`, `advance`, `filtered`, `csv`. El formulario de alta está en `NewJobForm`. |
| [pages/Calculator.jsx](pages/Calculator.jsx) | Cotización de lotes desde STL o referencia y mano de obra activa estimada. | `density`, `grams` por pieza, `quantity`, `laborRate`, `quote`, `valid`, `pdf`; entrega totales a `NewJobForm`. |
| [pages/Reports.jsx](pages/Reports.jsx) | Informes, filtros, gráfico y exportaciones financieras. | `filtered`, `total`, `expenses`, `pdf`, `exportExcel`. Usa `reportData` de ejemplo. |
| [pages/Users.jsx](pages/Users.jsx) | Alta y edición de registros locales de usuarios. | `blank`, `submit`, `filtered`, `security`; no crea cuentas remotas. |
| [pages/Settings.jsx](pages/Settings.jsx) | Consulta de moneda fija COP, formatos, mantenimiento de demostración y caché temporal. | `ADMIN_CURRENCY`, `saveRegion`, `optimize`, `sections`; la moneda no es editable. |

### Componentes que pertenecen al administrador

| Archivo | Qué hace | Qué modificar aquí |
| --- | --- | --- |
| [components/Sidebar.jsx](components/Sidebar.jsx) | Menú lateral y acceso a acciones globales. | `options` para enlaces, texto e iconos; referencia del logo y botones del menú. |
| [components/Topbar.jsx](components/Topbar.jsx) | Buscador, perfil y botones de la barra superior. | `placeholders`, presentación y callbacks. Los filtros se ejecutan en cada página. |
| [components/NewJobForm.jsx](components/NewJobForm.jsx) | Crea pedidos con cantidad, peso y horas totales del lote. | `form`, `quantity`, `numeric`, `quoteDetails`, `submit`; conserva mano de obra de `quote` y bloquea sus parámetros económicos. |
| [components/UI.jsx](components/UI.jsx) | Botones, tarjetas, etiquetas, interruptores y diálogos reutilizados. | `Button`, `PageHeader`, `StatCard`, `Badge`, `Switch`, `Modal`. Revisar todas las pantallas consumidoras. |
| [components/Icon.jsx](components/Icon.jsx) | Dibuja los iconos SVG administrativos. | Mapa `paths` y componente `Icon`. |
| [components/BarChart.jsx](components/BarChart.jsx) | Presenta gráficos de barras y tabla equivalente. | Configuración visual del gráfico. Las series y cifras llegan desde sus páginas. |
| [components/ActivityList.jsx](components/ActivityList.jsx) | Presenta eventos de actividad. | Dibujo y textos recibidos; la creación de eventos ocurre en `logActivity`. |

### Datos, cálculo y estilos del administrador

| Archivo | Qué hace y cuándo abrirlo |
| --- | --- |
| [context/AppContext.js](context/AppContext.js) | Declara el contexto y el acceso `useAppData`. Abrir al cambiar el contrato de acceso a los datos. |
| [context/AppProvider.jsx](context/AppProvider.jsx) | Mantiene materiales, pedidos, usuarios, ajustes e historial; normaliza materiales y ajustes al cargar, y ajustes mediante `setSettings`; expone `notify`, `logActivity` y `money` como `formatCOP`. |
| [data/initialData.js](data/initialData.js) | Define semillas administrativas y `reportData`; `initialMaterials` pasa por `normalizeAdminMaterials` para convertir sus precios originales USD. |
| [utils/adminCurrency.js](utils/adminCurrency.js) | Define `ADMIN_CURRENCY`, `ADMIN_CURRENCY_SYMBOL` y `ADMIN_CURRENCY_LOCALE`; `formatCOP` presenta importes y `normalizeAdminSettings` fija COP y su símbolo conservando los demás campos del objeto. |
| [utils/adminPricing.js](utils/adminPricing.js) | `MATERIAL_PRICE_LIST` (precios COP/kg de cada material, punto medio del rango), `applyMaterialListPrice`, `formatPriceReference`; `USD_TO_COP_RATE` y `convertUSDToCOP` solo para máquina/energía y materiales marcados USD; `normalizeAdminMaterials` migra semillas antiguas a la lista COP y añade ABS Premium una vez. |
| [utils/adminLabor.js](utils/adminLabor.js) | `DEFAULT_LABOR_RATE_COP`, `materialFactors` y `estimateLabor`: estima preparación por lote, acabado por pieza y supervisión activa. Abrir para cambiar supuestos o tarifa inicial. |
| [utils/calculator.js](utils/calculator.js) | `parseSTL` lee geometría; `calculateQuote` recibe gramos por pieza, cantidad y precio COP/kg; devuelve peso, horas y costos totales. Convierte máquina/energía USD y usa mano de obra local COP. |
| [utils/export.js](utils/export.js) | Formato de descargas: `csvCell`, `exportCSV`, `exportExcel`, `exportPDF`. Las columnas y filas se preparan en cada página. |
| [pages/administrador/Administrador.css](pages/administrador/Administrador.css) | Colores, variables, distribución, menú, barra, tablas, formularios, diálogos y responsive administrativos. |
| [styles/native.css](styles/native.css) | Controles y utilidades visuales compartidas del administrador. |
| [styles/admin-base.css](styles/admin-base.css) | Fuente base del área y centrado común de diálogos. |

**Formato y conversión son distintos:** `adminCurrency.js` presenta COP con formato `es-CO`, incluso al cambiar de región. `adminPricing.js` convierte realmente los costos USD de la calculadora y los precios de materiales USD identificados: usa **3.530,93 COP/USD**, tasa fija del **11/12/2026**, con fuente en la [Superintendencia Financiera](https://www.superfinanciera.gov.co/CargaDriver/). No consulta una tasa en tiempo real.

Los materiales con `currency: "COP"` no vuelven a convertirse. Sin marca, solo se convierten semillas con ID, nombre, unidad y precio originales exactos; los precios personalizados se conservan. `Materials.submit` recibe nuevos precios en COP y elimina la procedencia `priceConversion` al confirmar una edición. Los pedidos anteriores y los datos de otros perfiles permanecen intactos. CSV y XML conservan valores numéricos con encabezados COP.

**Mano de obra del lote:** `adminLabor.js` estima tiempo activo según cantidad, peso por pieza como aproximación del tamaño, material, precisión de capa y tiempo de máquina. La tarifa inicial es **12.000 COP/h**, editable en Cálculos; es un supuesto configurable, no un precio de mercado. Para una pieza Onyx de 124,5 g, capa 0,1 mm y recargo del 25 %, estima unos **40,41 minutos activos**, cobra **COP 8.081,13** de mano de obra y totaliza **COP 336.315,21**.

`quote.grams` y `quote.printHours` son totales del lote; `gramsPerUnit` y `printHoursPerUnit` conservan la base por pieza. `NewJobForm` guarda esos totales como `weight` y `hours`, además de cantidad y metadatos de mano de obra. Al provenir de cotización, bloquea cantidad, material, peso, horas, importe y recargo; se cambian en Cálculos para recalcular. `Orders.advance` descuenta `weight` directamente: **no debe volver a multiplicarlo por cantidad**. Los pedidos anteriores sin cantidad se muestran como una pieza.

**Para no confundirte:** `pages/Materials.jsx` es administrativo; `pages/materiales/Materiales.jsx` es del operario. Lo mismo ocurre con `Orders.jsx` y `pedidos/Pedidos.jsx`.

<a id="publico"></a>

## 3. Módulo público, inicio de sesión y registro

**Cómo reconocerlo:** `/`, `/login`, `/registro` y secciones como `/#catalogo`.

| Archivo | Qué hace | Dónde cambiar |
| --- | --- | --- |
| [pages/inicio/Inicio.jsx](pages/inicio/Inicio.jsx) | Portada, catálogo público, empresa, contacto y pie de página. | `productos`, `TarjetaProducto`, `Inicio` o el texto visible. Fotografías en `public/Imagenes/`. |
| [pages/inicio/Inicio.css](pages/inicio/Inicio.css) | Diseño de las secciones y tarjetas públicas. | Clase del elemento y sus reglas móviles. |
| [components/navbar/Navbar.jsx](components/navbar/Navbar.jsx) | Encabezado público y enlaces a secciones. | `irASeccion`, enlaces, logo y botón de carrito. |
| [components/navbar/Navbar.css](components/navbar/Navbar.css) | Diseño del encabezado público. | Tamaños, posiciones y responsive del menú. |
| [components/carrito/Carrito.jsx](components/carrito/Carrito.jsx) | Muestra productos, cantidades, total y enlaces del carrito. | Presentación y cálculo visible; operaciones de la lista en `App.jsx` → `PublicLayout`. |
| [components/carrito/Carrito.css](components/carrito/Carrito.css) | Diseño del panel del carrito público. | Panel, filas, controles y botones de compra. |
| [pages/login/Login.jsx](pages/login/Login.jsx) | Valida las cuentas provisionales y abre el panel del rol. | `usuarios`, `iniciarSesion`, `usuarioSesion`; redirección común en `session.js`. |
| [pages/login/Login.css](pages/login/Login.css) | Diseño del formulario de acceso. | Distribución, campos, mensajes y tamaños. |
| [pages/registro/Registro.jsx](pages/registro/Registro.jsx) | Formulario y validaciones del registro demostrativo. | `registrarUsuario`, `correosExistentes`, controles y mensajes. No crea una cuenta utilizable. |
| [pages/registro/Registro.css](pages/registro/Registro.css) | Diseño del formulario de registro. | Campos, mensajes, logo y responsive. |
| [styles/public-base.css](styles/public-base.css) | Base de estilos públicos y aviso de error de guardado. | `.public-scope`, fuente, fondo y `.public-storage-error`. |

El carrito se guarda en `carritoPrintSmart`. No se transfiere automáticamente al formulario del portal cliente.

<a id="cliente"></a>

## 4. Módulo cliente

**Cómo reconocerlo:** la ruta es `/cliente`. Sus secciones internas cambian por estado React, dentro del mismo archivo; no son rutas `/cliente/pedidos` o `/cliente/catalogo`.

| Archivo | Qué hace | Dónde cambiar |
| --- | --- | --- |
| [pages/cliente/Cliente.jsx](pages/cliente/Cliente.jsx) | Contiene catálogo, formulario de pedido, perfil, historial y seguimiento. | Usa el mapa interno que aparece debajo y la cabecera de este archivo. |
| [pages/cliente/css/Cliente.css](pages/cliente/css/Cliente.css) | Diseño principal del portal y sus componentes. | Clases `.cl-*` de tarjetas, catálogo, formularios, navegación y estado. |
| [pages/cliente/css/variables.css](pages/cliente/css/variables.css) | Paleta, medidas y utilidades. | Variables `--purple-*`; comprobar también las `--cl-*` de `Cliente.css`. |
| [pages/cliente/css/responsive.css](pages/cliente/css/responsive.css) | Ajustes según el tamaño de pantalla. | Reglas `@media` y sobrescrituras móviles. |
| [pages/cliente/css/sidebar_toggle.css](pages/cliente/css/sidebar_toggle.css) | Apertura, cierre y distribución del menú lateral. | Selectores del estado oculto/visible y espacio del contenido. |
| [pages/cliente/css/carrito.css](pages/cliente/css/carrito.css) | Hoja adicional del portal, dentro de su ámbito CSS. | Selectores usados en el portal; no controla el carrito público. |
| [assets/iconos.css](assets/iconos.css) | Iconos locales del cliente mediante SVG y máscaras CSS. | `.icono-ui` y clase específica del icono. Conservar la licencia. |
| [js/auth.js](js/auth.js) | Adapta el contrato del cliente a la sesión común. | `Auth`, `obtenerSesion`, `cerrarSesion`; la lectura base está en `utils/session.js`. |

### Mapa rápido dentro de `Cliente.jsx`

| Si te piden… | Busca con `Ctrl + F` |
| --- | --- |
| Producto, categoría o imagen del catálogo | `CATALOGO`, `FILTROS`, `Catalogo`, `imagenCatalogo`. |
| Materiales, colores o relleno ofrecidos | `MATERIALES`, `COLORES`, `DENSIDADES`. |
| Precio, cantidad, porcentaje mostrado como IVA o total | `PRECIOS_MATERIAL`, `usePedidoForm`, `setCampoPrecio`, `precioFijo`, `const iva`, `const total`. |
| Campo del proyecto o carga de referencia | `PEDIDO_INICIAL`, `Paso1`, `cargarArchivo`, `siguiente`. |
| Dirección, opciones de pago o resumen | `datosEnvio`, `Paso2`, `finalizar`. |
| Confirmación o dato guardado | `finalizar`, `Paso3`, `guardarJSON`. |
| Estado, cancelación o historial | `ETAPAS_PEDIDO`, `pedidoCerrado`, `avanzarEstado`, `cancelarPedido`, `MisPedidos`, `DetalleGuardado`. |
| Datos de perfil | `Configuracion`, `guardarPerfil`, `cambiarAvatar`. |
| Menú y sección visible | `ClientePortal`, `navItem`, `seccion`, `irA`, `PLACEHOLDERS`. |
| Contenido de ejemplo | `HISTORIAL_PEDIDOS`, `NOTIFICACIONES`, `FLUJO`, `ACTUALIZACIONES`, `EstadoPedido`. |

Los pedidos y perfil se guardan en claves `ps3d_cliente_v1:<email>:pedidos` y `:perfil`. El archivo de referencia conserva solo su nombre en el pedido. Los pagos y el avance mostrado no están conectados a servicios reales de cobro o producción.

<a id="operario"></a>

## 5. Módulo operario

**Cómo reconocerlo:** rutas `/operario/*`. Las pantallas usan nombres en español y carpetas propias.

| Archivo JSX y CSS asociado | Qué hace | Dónde cambiar |
| --- | --- | --- |
| [operario/Operario.jsx](pages/operario/Operario.jsx) · [Operario.css](pages/operario/Operario.css) | Layout, menú, cabecera, notificaciones y contenido. | `modulos`, `sidebarCollapsed`, `notificaciones`, `leerNombreOperario`; CSS para distribución. |
| [iniciooperario/InicioOperario.jsx](pages/iniciooperario/InicioOperario.jsx) · [InicioOperario.css](pages/iniciooperario/InicioOperario.css) | Panel, pedidos de ejemplo, alertas y reposición persistida. | `pedidos`, `alertas`, `solicitarReposicion`, clave `solicitudes_reposicion`. |
| [pedidos/Pedidos.jsx](pages/pedidos/Pedidos.jsx) · [Pedidos.css](pages/pedidos/Pedidos.css) | Consulta de pedidos, búsqueda, filtros y detalle. | `pedidos`, `pedidosFiltrados`, `calcularPesoTotal`, `obtenerClaseEstado`. |
| [impresiones/Impresiones.jsx](pages/impresiones/Impresiones.jsx) · [Impresiones.css](pages/impresiones/Impresiones.css) | Preparación, asignación, inicio, avance y resultado de impresión. | `actualizarTrabajo`, `prepararImpresion`, `asignarImpresion`, `iniciarImpresion`, `monitorearImpresion`, `registrarResultados`, `obtenerAccion`. |
| [materiales/Materiales.jsx](pages/materiales/Materiales.jsx) · [Materiales.css](pages/materiales/Materiales.css) | Consulta de stock y solicitud temporal de reposición. | `materiales`, `obtenerEstado`, `materialesFiltrados`, `abrirSolicitud`, `solicitarReposicion`. |
| [configuracion/Configuracion.jsx](pages/configuracion/Configuracion.jsx) · [Configuracion.css](pages/configuracion/Configuracion.css) | Perfil y preferencias del operario. | `guardarPerfil`, `guardarNotificaciones`; persiste solo el nombre en `printsmart_nombre_operario`. |
| [calculos/Calculos.jsx](pages/calculos/Calculos.jsx) · [Calculos.css](pages/calculos/Calculos.css) | Alterna las dos calculadoras. También se abre en el modal de Impresiones. | `pestana` y componentes `CalcularCostos`, `CalculadoraCostos`. |
| [calculos/CalcularCostos.jsx](pages/calculos/CalcularCostos.jsx) · [CalcularCostos.css](pages/calculos/CalcularCostos.css) | Estima peso, costo de material y stock restante. | `calcular`, `pesoTotal`, `costoTotal`, `stockRestante`. |
| [calculos/CalculadoraCostos.jsx](pages/calculos/CalculadoraCostos.jsx) · [CalculadoraCostos.css](pages/calculos/CalculadoraCostos.css) | Estima precio con material, energía, mano de obra y gastos. | `formulario`, `calcular`, `costoMaterial`, `costoEnergia`, `costoProduccion`, `ganancia`, `precioVenta`. |
| [styles/operario-base.css](styles/operario-base.css) | Base visual compartida de este perfil. | Selectores dentro de `.operario-scope`. |

El avance de Impresiones es estado temporal. Los pedidos, materiales y equipos del operario no son las colecciones del administrador o técnico. Las solicitudes creadas desde Inicio y Materiales tampoco forman un único registro compartido.

<a id="tecnico"></a>

## 6. Módulo técnico

**Cómo reconocerlo:** rutas `/tecnico/*`. Los JSX están en `pages/tecnico` y `components/tecnico`; el CSS activo está en `styles/tecnico`.

| Archivo JSX y CSS asociado | Qué hace | Dónde cambiar |
| --- | --- | --- |
| [components/tecnico/Layout.jsx](components/tecnico/Layout.jsx) · [Layout.css](styles/tecnico/Layout.css) | Organiza menú, cabecera y pantalla hija. | `titulos`, ubicación del contenido y composición del layout. |
| [components/tecnico/Sidebar.jsx](components/tecnico/Sidebar.jsx) · [Sidebar.css](styles/tecnico/Sidebar.css) | Menú técnico y cierre de sesión. | `menuItems`, enlaces, iconos, logo y `cerrarSesion`. |
| [components/tecnico/Navbar.jsx](components/tecnico/Navbar.jsx) · [Navbar.css](styles/tecnico/Navbar.css) | Cabecera y edición del perfil técnico. | `perfilInicial`, `leerPerfil`, `guardarPerfil`, `cambiarFoto`; clave `tecnicoPerfil`. |
| [pages/tecnico/Dashboard.jsx](pages/tecnico/Dashboard.jsx) · [Dashboard.css](styles/tecnico/Dashboard.css) | Indicadores y actividad a partir de registros técnicos. | `cargarInformacion`, `impresorasActivas`, `mantenimientosPendientes`, `actividad`. |
| [pages/tecnico/Impresoras.jsx](pages/tecnico/Impresoras.jsx) · [Impresoras.css](styles/tecnico/Impresoras.css) | Alta, edición, fotografía, filtros y baja de equipos. | `formularioInicial`, `abrirFormulario`, `guardarImpresora`, `guardarEnAlmacenamiento`, `darDeBaja`. |
| [pages/tecnico/Diagnosticos.jsx](pages/tecnico/Diagnosticos.jsx) · [Diagnosticos.css](styles/tecnico/Diagnosticos.css) | Registra fallas, inicia revisión y finaliza diagnósticos. | `formularioInicial`, `resultadoInicial`, `guardarDiagnostico`, `iniciarRevision`, `finalizarDiagnostico`, `prepararEstadoImpresora`. |
| [pages/tecnico/Mantenimientos.jsx](pages/tecnico/Mantenimientos.jsx) · [Mantenimientos.css](styles/tecnico/Mantenimientos.css) | Programa mantenimientos, inicia intervenciones y registra pruebas de cierre. | `impresorasPreventivas`, `diagnosticosDisponibles`, `guardarMantenimiento`, `iniciarIntervencion`, `finalizarIntervencion`, `guardarOperacionCompleta`. |
| [styles/tecnico/base.css](styles/tecnico/base.css) | Base de estilos técnicos. | Reglas dentro de `.tecnico-scope`. |

Las claves `impresoras`, `diagnosticos` y `mantenimientos` se relacionan dentro de este módulo. Si cambias cuándo un equipo queda disponible, revisa tanto el cierre de mantenimiento como la actualización desde diagnóstico y los filtros de impresoras.

Los archivos [pages/tecnico/Tecnico.jsx](pages/tecnico/Tecnico.jsx) y [Tecnico.css](pages/tecnico/Tecnico.css) solo contienen orientación: no son la entrada ni la hoja activa del módulo. El layout real es `components/tecnico/Layout.jsx`.

<a id="comunes"></a>

## 7. Archivos comunes y configuración

| Archivo | Qué hace | Cuándo abrirlo |
| --- | --- | --- |
| [App.jsx](App.jsx) | Router central, acceso por rol, layouts, compatibilidad de enlaces y estado del carrito público. | Nueva ruta, redirección, acceso, vista 404 o comportamiento del carrito. |
| [main.jsx](main.jsx) | Monta React y carga las bases CSS. | Orden de estilos o composición de entrada. |
| [index.css](index.css) | Estilos mínimos compartidos y foco visible. | Un ajuste base que deba aplicar a todas las áreas. |
| [App.css](App.css) | Dimensiones del contenedor `root`. Se importa desde `App.jsx`. | Tamaño común del contenedor; no contiene el diseño particular de cada rol. |
| [utils/session.js](utils/session.js) | Lectura, normalización y cierre de sesión local. | `ROLE_ALIASES`, `normalizeRole`, `rolePath`, `getSession`, `clearSession`. |
| [utils/persistence.js](utils/persistence.js) | Lectura/escritura y protección básica de datos incompatibles. | `decodePersistentValue`, `readPersistentValue`, `writePersistentValue`, `persistentErrorMessage`. |
| [hooks/usePersistentState.js](hooks/usePersistentState.js) | Conecta estado React con almacenamiento local; admite un tercer argumento opcional `normalize` en la lectura inicial. | Administración lo usa para ajustes y materiales USD reconocidos; `AppProvider.setSettings` normaliza cambios posteriores de ajustes. El carrito conserva su uso sin normalizador. |
| [hooks/useLocalStorage.js](hooks/useLocalStorage.js) | Hook conservado para valores JSON, sin consumidores actuales en `src`. | Editarlo no cambia las pantallas que usan `usePersistentState`. |
| [components/Navbar.jsx](components/Navbar.jsx) | Archivo conservado con orientación; no exporta un componente activo. | Para menú público usa `components/navbar/Navbar.jsx`; para administrador, `Topbar.jsx`. |
| [index.html](../index.html) | Documento de entrada, título de pestaña, metadatos y favicon. | Cambio de título, descripción, icono o color del navegador. |
| [vite.config.js](../vite.config.js) | Configuración de Vite y plugin React. | Ajustes del servidor de desarrollo o compilación. |
| [eslint.config.js](../eslint.config.js) | Reglas de revisión estática. | Configuración de análisis de JavaScript, JSX y hooks. |
| [package.json](../package.json) | Scripts y dependencias del proyecto. | Comandos npm o paquetes; no admite comentarios dentro del JSON. |
| [package-lock.json](../package-lock.json) | Versiones resueltas por npm. | Instalación reproducible; se mantiene mediante npm, no añadiendo documentación en su interior. |

### Recursos de imágenes

`public/Imagenes/` contiene fotografías y el logo comercial; se referencian con URL como `/Imagenes/logo.jpeg`. `src/assets/img/` contiene los productos del catálogo del cliente, resueltos desde `Cliente.jsx`. `public/logo2.jpeg` se usa en administración, cliente y favicon; `public/logo-smartprint.jpeg` en el menú técnico. Busca la referencia antes de reemplazar un recurso compartido.

<a id="ejemplos"></a>

## 8. Ejemplo aplicado a cada módulo

| Petición del profesor | Recorrido para hacer el cambio |
| --- | --- |
| **Administrador:** “Añade fecha de entrega al pedido” | `NewJobForm.jsx`: campo en `form`, control y validación de `submit` → `Orders.jsx`: detalle, búsqueda y CSV → compatibilidad con pedidos antiguos y ejemplos de `initialOrders`. Si viene desde la cotización, revisar `Calculator.jsx`. |
| **Público:** “Añade un producto con fotografía y precio” | `Inicio.jsx` → `productos`: nuevo registro → imagen en `public/Imagenes/` → `TarjetaProducto` si cambia la presentación → comprobar alta y cantidades en el carrito. Esto no añade el producto a `CATALOGO` del cliente. |
| **Cliente:** “Añade un campo al pedido personalizado” | `Cliente.jsx` → `PEDIDO_INICIAL` → control en `Paso1` → validación en `usePedidoForm` → propiedad en el registro de `finalizar` → visualización en `DetalleGuardado` → comprobar recarga. Para envío, el punto inicial es `datosEnvio` y `Paso2`. |
| **Operario:** “Cambia las condiciones para terminar una impresión” | `Impresiones.jsx` → `registrarResultados`, `monitorearImpresion` y `obtenerAccion` → controles que se muestran según el estado → comprobar avance inválido, resultado y cierre. Los cambios actuales de la lista son temporales. |
| **Técnico:** “Añade número de serie a las impresoras” | `Impresoras.jsx` → `formularioInicial` → control JSX → lectura al editar en `abrirFormulario` → objeto de `guardarImpresora` → ficha y filtro si aplica → comprobar equipo nuevo y antiguo al recargar. |

**Si pide cambiar un color:** identifica el perfil, busca `className` en JSX y luego su selector en el CSS indicado por la tabla. Los ámbitos son `.admin-scope`, `.public-scope`, `.cliente-scope`, `.operario-scope` y `.tecnico-scope`.

**Si pide añadir una pantalla:** además de crearla, añade la ruta en `App.jsx` y su entrada al menú correspondiente: `Sidebar.options` en administrador; `menuItems` en técnico y `titulos` en su Layout; `Operario.modulos` en operario. El cliente usa `seccion`, `navItem` e `irA` dentro de `Cliente.jsx`.

**Si pide que los perfiles compartan un pedido:** actualmente sus datos son independientes. Hay que definir el modelo común y conectar creación, actualizaciones, permisos y almacenamiento compartido. Cambiar solo una etiqueta o un nombre de archivo no une el proceso.

<a id="comprobar"></a>

## 9. Cómo confirmar que cambiaste el lugar correcto

- Abre la pantalla y el perfil donde se pidió el cambio; revisa la dirección real.
- Si agregaste un campo, verifica su validación, objeto guardado, detalle, exportación si aplica y recarga.
- Prueba también un registro antiguo: cambiar `initialData.js` no actualiza lo que ya estaba guardado.
- Si modificaste un componente común, revisa las pantallas que lo utilizan.
- Si el cambio es visual, comprueba escritorio y móvil y que no afecte otro rol.

Desde la raíz, las comprobaciones del proyecto son:

```powershell
npm.cmd run lint
npm.cmd test
npm.cmd run build
node scripts/check-integration.mjs
```

Las pruebas están en `tests/`; los recorridos de navegador están en `scripts/`. Los scripts de navegador requieren un perfil de QA separado. Las instrucciones están en [docs/VERIFICACION.md](../docs/VERIFICACION.md).

Para un recorrido más amplio, consulta [la guía de arquitectura y cambios](../docs/GUIA_NAVEGACION_Y_CAMBIOS_INTEGRADO.md). Si futuras modificaciones cambian un nombre o responsabilidad, actualiza esta tabla y la cabecera del archivo afectado.
