# Guía del código por archivo

Esta guía complementa los comentarios escritos dentro de los archivos. Los bloques `/** ... */` describen funciones, componentes y parámetros; los comentarios `//` explican decisiones o reglas concretas. En CSS se usan comentarios `/* ... */` y en HTML `<!-- ... -->`.

## Por dónde empezar

1. [index.html](../index.html) declara el contenedor `root` y carga el módulo de entrada.
2. [main.jsx](../src/main.jsx) realiza el único montaje de React con `StrictMode`. [native.css](../src/styles/native.css) define controles administrativos locales; [Icon.jsx](../src/components/Icon.jsx) contiene sus iconos SVG.
3. [App.jsx](../src/App.jsx) configura un único `BrowserRouter`, los layouts por rol, las rutas anidadas y los alias. `AppProvider` se monta dentro del área administrativa.
4. [Administrador.jsx](../src/pages/administrador/Administrador.jsx) organiza menú, barra superior, páginas y diálogos.
5. Las páginas administrativas reciben la búsqueda de su sección por `Outlet` y usan `useAppData()`. Los directorios `src/pages`, `src/components` y `src/hooks` están en minúsculas; los demás roles conservan sus contratos propios.

El recorrido de una modificación es: **formulario → validación → setter del contexto → nuevo estado → actualización de la pantalla y escritura en localStorage**.

## Entrada, estado y datos

| Archivo                                                     | Responsabilidad y puntos de lectura                                                                                                                                   |
| ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [index.html](../index.html)                                 | Documento inicial, metadatos, favicon y contenedor de React. Los comentarios explican la relación de `root` con `main.jsx`.                                           |
| [src/main.jsx](../src/main.jsx)                             | Entrada de React, orden de estilos y uso de `StrictMode` en desarrollo.                                                                                               |
| [src/App.jsx](../src/App.jsx)                               | Centraliza BrowserRouter, rutas, layouts, guard de rol, compatibilidad de enlaces y carrito público. Entrega contexto de navegación mediante Outlet.                  |
| [AppContext.js](../src/context/AppContext.js)               | Declara el contexto y `useAppData()`. Los consumidores deben estar dentro de `AppProvider`.                                                                           |
| [AppProvider.jsx](../src/context/AppProvider.jsx)           | Inicializa materiales, pedidos, usuarios, ajustes e historial. Normaliza materiales y ajustes al leer; `setSettings` normaliza cambios de ajustes; `notify` controla avisos, `logActivity` conserva 40 eventos y `money` expone `formatCOP`. |
| [usePersistentState.js](../src/hooks/usePersistentState.js) | Inicializa desde almacenamiento y guarda por efecto. Admite un tercer argumento opcional `normalize` para la lectura inicial. Si el JSON o su estructura son incompatibles, conserva el original, usa un valor en memoria y comunica el error. |
| [initialData.js](../src/data/initialData.js)                | Documenta campos y unidades de las semillas; `initialMaterials` convierte precios USD originales mediante `normalizeAdminMaterials`. También contiene la serie fija de informes, que no se convierte. |
| [session.js](../src/utils/session.js)                       | Normaliza roles y sesiones existentes; resuelve el panel de cada rol y elimina solo las claves de acceso al cerrar sesión.                                            |
| [persistence.js](../src/utils/persistence.js)               | Decodifica, verifica el tipo principal, comprueba el valor guardado antes de escribir y conserva contenidos incompatibles.                                            |
| [auth.js](../src/js/auth.js)                                | Adapta los nombres y funciones originales del portal cliente a la sesión común; no proporciona un cliente fijo ni crea una autenticación remota.                      |

`localStorage` conserva registros administrativos `printsmart.*.v1`, carrito `carritoPrintSmart` y sesión provisional `usuarioPrintSmart`. El adaptador admite `rolActual`, `clienteNombre`, `clienteEmail` de `sessionStorage`. También se conservan `ps3d_sidebar_oculto`, `printsmart_nombre_operario` y `solicitudes_reposicion`. El cierre de sesión no borra las claves de datos. Un guard frontend consulta estos datos, pero no implementa autorización de servidor.

El login mantiene las cuatro cuentas provisionales originales de [Login.jsx](../src/pages/login/Login.jsx). El registro mantiene el comportamiento existente y no crea usuarios en un backend. `Administrador` recibe `user` y `onLogout` desde `App`; el indicador antiguo `printsmart.signedout` no controla el acceso. Los diálogos, filtros y borradores usan estado React y no persisten salvo que su módulo lo implemente expresamente.

## Componentes compartidos

| Archivo                                                | Qué recibe y qué hace                                                                                                                                                                          |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Sidebar.jsx](../src/components/Sidebar.jsx)           | Recibe `collapsed` y callbacks del layout. `options` relaciona rutas, etiquetas e iconos; `NavLink` detecta la ruta activa. El logo se carga desde `public/logo2.jpeg` usando la base de Vite. |
| [Topbar.jsx](../src/components/Topbar.jsx)             | Recibe usuario, sección y búsqueda. Notifica cambios mediante callbacks; no filtra registros dentro del componente.                                                                            |
| [UI.jsx](../src/components/UI.jsx)                     | Documenta `Icon`, `Button`, `PageHeader`, `StatCard`, `Badge`, `EmptyState`, `Switch` y `Modal`. Explica variantes, contenido opcional, estado controlado y foco del diálogo nativo.           |
| [ActivityList.jsx](../src/components/ActivityList.jsx) | Recibe eventos ya ordenados/filtrados y los muestra. Los tiempos son textos de los datos, no un reloj relativo automático.                                                                     |
| [BarChart.jsx](../src/components/BarChart.jsx)         | Recibe categorías y series de valores. Registra Chart.js, renderiza barras y una tabla equivalente accesible. `max` es una sugerencia de escala.                                               |
| [NewJobForm.jsx](../src/components/NewJobForm.jsx)     | Recibe `quote`, valida cantidad entera de 1 a 1000 y valores finitos; guarda peso/horas totales y metadatos de mano de obra. Bloquea los parámetros económicos de una cotización; el alta manual conserva campos editables. |

Una **prop** es un dato o función que recibe un componente. Un **callback** permite avisar al componente padre de una acción. Un **componente controlado**, como el buscador o un interruptor, recibe su valor desde React y solicita cambios mediante un callback.

## Pantallas

| Archivo                                                           | Funciones y reglas documentadas                                                                                                                                                                                                        |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Administrador.jsx](../src/pages/administrador/Administrador.jsx) | Layout con Outlet, `openSection`, `handleLogout`, búsquedas por sección, menú móvil y diálogos. Recibe usuario y callback de cierre ya conectados; conserva confirmación, espera y reintento.                                          |
| [Dashboard.jsx](../src/pages/Dashboard.jsx)                       | Bases históricas de ejemplo, incorporación de pedidos completados, variación de stock en kg, escalado de periodos, búsqueda entre módulos y exportación PDF.                                                                           |
| [Materials.jsx](../src/pages/Materials.jsx)                       | `materialStatus` clasifica stock; `submit` guarda precios nuevos en COP y elimina `priceConversion` al confirmar la edición; `edit` carga el formulario; `exportData` descarga filas filtradas. Renombrar actualiza pedidos asociados. |
| [Orders.jsx](../src/pages/Orders.jsx)                             | `nextStatus` controla el avance; `advance` descuenta el peso total del lote sin multiplicarlo otra vez por cantidad. Detalle y CSV incluyen cantidad; pedidos antiguos sin ese campo se muestran como una pieza. |
| [Calculator.jsx](../src/pages/Calculator.jsx)                     | Calcula gramos por pieza y permite cantidad de 1 a 1000 y tarifa manual de 0 a 1.000.000 COP/h. Muestra trabajo activo, peso/horas por pieza y totales; `valid` controla acciones y `pdf` conserva desglose y tasa fechada. |
| [Reports.jsx](../src/pages/Reports.jsx)                           | Intersección de cliente, periodo y búsqueda. Los totales, barras, PDF y Excel comparten las filas filtradas; los demás indicadores conservan valores de ejemplo.                                                                       |
| [Users.jsx](../src/pages/Users.jsx)                               | Borrador inicial, búsqueda/pestañas, creación o edición, validación del nombre, normalización del correo, duplicados e interruptores de seguridad de demostración.                                                                     |
| [Settings.jsx](../src/pages/Settings.jsx)                         | `matches` filtra tarjetas; muestra COP como moneda de solo lectura; `saveRegion` aplica preferencias regionales sin cambiar el formato monetario; `optimize` elimina cachés temporales propias y actualiza el medidor ilustrativo. |

### Módulos público y de roles

| Archivos                                                                                                                                                     | Responsabilidad                                                                                                                                                                                                |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Navbar.jsx](../src/components/navbar/Navbar.jsx), [Carrito.jsx](../src/components/carrito/Carrito.jsx), [Inicio.jsx](../src/pages/inicio/Inicio.jsx)        | Navegación comercial por hash, catálogo, imágenes y carrito público. El layout público en App conserva cantidades, altas y bajas con `carritoPrintSmart`.                                                      |
| [Login.jsx](../src/pages/login/Login.jsx), [Registro.jsx](../src/pages/registro/Registro.jsx)                                                                | Formularios y validaciones existentes. El login crea la sesión provisional sin guardar contraseña y navega según el rol normalizado.                                                                           |
| [Cliente.jsx](../src/pages/cliente/Cliente.jsx) y `src/pages/cliente/css/`                                                                                   | Seis secciones internas: dashboard, catálogo, realizar pedido, pedidos, estado y configuración; conserva formularios, carrito, archivos y recursos del portal. La navegación es estado React, sin otro router. |
| [Layout.jsx](../src/components/tecnico/Layout.jsx), [Navbar.jsx](../src/components/tecnico/Navbar.jsx), [Sidebar.jsx](../src/components/tecnico/Sidebar.jsx) | Estructura técnica con Outlet y navegación propia, sin Navbar comercial.                                                                                                                                       |
| `src/pages/tecnico/`                                                                                                                                         | Dashboard, gestión de impresoras, diagnósticos y mantenimientos en `/tecnico` y sus rutas anidadas.                                                                                                            |
| `src/pages/operario/` y `src/pages/iniciooperario/`                                                                                                          | Layout con Outlet, sidebar plegable, notificaciones, perfil, indicadores y alertas de reposición.                                                                                                              |
| `src/pages/pedidos/`, `impresiones/`, `materiales/`, `configuracion/`, `calculos/`                                                                           | Módulos del operario: filtros y detalles, flujo de impresiones, solicitudes de reposición, perfil y calculadoras de consumo/costos. Sus entidades se mantienen separadas de las del administrador.             |

El mapa central incluye `/`, `/login`, `/registro`, `/admin/*`, `/tecnico/*`, `/cliente` y `/operario/*`. Los alias administrativos y hashes antiguos se resuelven en App; una dirección inexistente muestra la vista común. El mapa completo está en [ARQUITECTURA.md](ARQUITECTURA.md).

### Cómo leer la validación en Users.jsx

```js
if (!form.name.trim())
  return notify("Escribe el nombre del usuario.", "warning");
```

`form.name` es el nombre del borrador. `trim()` quita los espacios de los extremos; si solo había espacios, queda una cadena vacía. `!` comprueba ese caso y `notify` muestra el aviso. `return` termina el envío antes de construir o guardar el usuario.

En el mismo archivo:

- `editing === null` significa alta; si contiene un ID, se reemplaza ese registro.
- El correo se normaliza con `trim().toLowerCase()` antes de comprobar duplicados.
- La búsqueda de duplicados excluye el usuario editado para permitir guardar su mismo correo.
- `setUsers` crea una colección nueva para que React actualice sus consumidores.
- `logActivity` y `notify` registran el resultado y avisan al usuario.
- El formulario deshabilita el cambio de rol/estado del administrador principal; esta protección es de interfaz, no una autorización de servidor.

## Utilidades

| Archivo                                     | Contratos principales                                                                                                                                                                                                                      |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [adminCurrency.js](../src/utils/adminCurrency.js) | `ADMIN_CURRENCY`, `ADMIN_CURRENCY_SYMBOL` y `ADMIN_CURRENCY_LOCALE` definen COP y `es-CO`; `formatCOP(value, digits)` presenta importes; `normalizeAdminSettings` fija moneda y símbolo conservando los demás campos del objeto de ajustes. |
| [adminPricing.js](../src/utils/adminPricing.js) | `MATERIAL_PRICE_LIST` define el precio COP/kg de cada material (punto medio del rango; "desde" usa el mínimo; Onyx es referencia de cotización industrial). Tasa USD/COP solo para máquina/energía y materiales marcados USD; `normalizeAdminMaterials` migra semillas antiguas (USD o convertidas por TRM) a la lista COP y añade ABS Premium una sola vez. |
| [adminLabor.js](../src/utils/adminLabor.js) | `estimateLabor` recibe peso por pieza, cantidad, capa, material, horas de máquina por pieza y tarifa COP/h. Devuelve minutos de preparación, acabado y supervisión, horas activas y costo COP. `DEFAULT_LABOR_RATE_COP` es 12.000; los coeficientes son ilustrativos. |
| [calculator.js](../src/utils/calculator.js) | `parseSTL` devuelve volumen y caras. `calculateQuote` recibe `grams` por pieza, `quantity`, `materialType`, `laborRate` COP/h y `price` COP/kg. Devuelve `grams` y `printHours` totales, bases por pieza, `laborDetails`, `laborHours`, `laborRate`, `labor`, `unitTotal` y costos redondeados. |
| [export.js](../src/utils/export.js)         | `download` crea y libera una URL temporal; `csvCell` escapa celdas; `exportCSV` genera UTF-8; `exportExcel` genera SpreadsheetML `.xml`; `exportPDF` carga jsPDF bajo demanda, ajusta líneas y pagina el contenido.                        |

Las utilidades de cálculo no acceden a React ni al almacenamiento. Las de exportación usan APIs del navegador para descargar archivos, por lo que se ejecutan desde acciones de la interfaz.

Los importes administrativos se muestran siempre en COP con separadores colombianos (`es-CO`), aunque se elija otra región. La presentación de `adminCurrency.js` no multiplica valores. La conversión efectiva está en `adminPricing.js`: usa la tasa fija **1 USD = 3.530,93 COP**, del **11 de diciembre de 2026**, verificada en la [Superintendencia Financiera](https://www.superfinanciera.gov.co/CargaDriver/), sin consulta automática en línea.

`AppProvider` pasa normalizadores iniciales a `usePersistentState` para ajustes y materiales. Solo convierte materiales marcados USD o semillas sin marca cuyo ID, nombre, unidad y precio originales coincidan exactamente. Guarda `currency: "COP"` y `priceConversion` con origen, precio anterior, tasa y fecha. Los precios ya marcados COP y los personalizados sin origen USD reconocido no se multiplican. `setSettings` mantiene además la normalización de ajustes posteriores. Los pedidos anteriores y los otros perfiles no se convierten.

Máquina y electricidad conservan su conversión desde referencias USD. La mano de obra ahora se calcula directamente en COP a partir de trabajo activo estimado; no se cobran todas las horas de máquina como si fueran atención continua. El modelo comparte 8 minutos de preparación por lote, estima acabado según cantidad, peso, material y capa, y añade supervisión equivalente al 2 % del tiempo total de máquina. La tarifa inicial de 12.000 COP/h es editable e ilustrativa; no se presenta como tarifa de mercado.

La referencia actual de una pieza de 124,5 g, Onyx, capa 0,1 mm y recargo del 25 % estima unos 40,41 minutos activos a 12.000 COP/h: **COP 8.081,13** de mano de obra y **COP 336.315,21** de total. Cada rubro se redondea a centavos antes de calcular subtotal y recargo. Los encabezados CSV y XML identifican COP; sus valores monetarios siguen siendo numéricos.

Al crear un pedido desde cotización, `quote.grams` se guarda como `weight` total y `quote.printHours` como `hours` totales. También se guardan `quantity`, `gramsPerUnit`, `printHoursPerUnit`, `laborHours`, `laborRate` y `labor` cuando existen. Los campos económicos quedan bloqueados para conservar esa relación; el cambio se hace en Cálculos. `Orders.advance` usa directamente el peso total para descontar stock, sin una segunda multiplicación por cantidad.

## Estilos

| Archivo                                                           | Qué documenta                                                                                                                                                                                                                                                 |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [index.css](../src/index.css)                                     | Base global, tipografía, modelo de tamaño, contenedor React, herencia de fuente y foco visible.                                                                                                                                                               |
| [App.css](../src/App.css)                                         | Hoja común de la aplicación, incluida desde App; conservarla sin imponer el diseño de un rol a los demás.                                                                                                                                                     |
| [Administrador.css](../src/pages/administrador/Administrador.css) | Incluye comentarios por bloques: variables, layout, menú/logo, barra superior, botones, tarjetas, tablas, formularios, cada módulo, diálogos, avisos y accesibilidad. También explica las adaptaciones para escritorio, tableta, móvil y movimiento reducido. |

Para cambiar un estilo, busca primero su clase en JSX y después el selector CSS. `src/styles/native.css` y `src/styles/admin-base.css` aportan la base administrativa; `public-base.css` y `src/styles/tecnico/` contienen las bases correspondientes. Cliente y operario mantienen sus hojas de página. Los selectores quedan limitados por `.public-scope`, `.admin-scope`, `.tecnico-scope`, `.cliente-scope` y `.operario-scope`. Los recursos e iconos locales permanecen en `public/` y `src/assets/`; no se modifica `node_modules` para personalizar la interfaz.

## Configuración y archivos auxiliares

| Archivo                                                           | Función                                                                                                                                                                                              |
| ----------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [vite.config.js](../vite.config.js)                               | Activa el plugin React y excluye `.qa` de la vigilancia de archivos para evitar bloqueos de los perfiles de navegador.                                                                               |
| [eslint.config.js](../eslint.config.js)                           | Documenta reglas JavaScript/React, exclusión de `dist` y variables globales de navegador frente a Node.                                                                                              |
| [package.json](../package.json)                                   | Manifiesto: dependencias y scripts `dev`, `build`, `preview`, `lint` y `test`. JSON no admite comentarios, por lo que su explicación se mantiene aquí y en el README.                                |
| [package-lock.json](../package-lock.json)                         | Resolución de versiones para instalaciones reproducibles con `npm ci`. Lo administra npm; no se añaden comentarios porque debe conservar su formato JSON.                                            |
| [.gitignore](../.gitignore)                                       | Excluye dependencias, compilación, archivos de editor y artefactos de QA del control de versiones.                                                                                                   |
| [tests/business.test.js](../tests/business.test.js)               | Explica la cotización esperada, proporcionalidad de peso/capa, tetraedro de volumen conocido, codificación STL y protección CSV. Se ejecuta con `npm test`.                                          |
| [tests/admin-pricing.test.js](../tests/admin-pricing.test.js) | Comprueba tasa de referencia, conversión USD/COP y normalización de materiales sin repetir conversiones ni alterar precios COP. |
| [tests/admin-labor.test.js](../tests/admin-labor.test.js) | Comprueba la estimación administrativa de trabajo activo por lote y la influencia de sus parámetros. |
| [tests/admin-currency.test.js](../tests/admin-currency.test.js) | Comprueba formato COP, normalización de ajustes, preservación de datos incompatibles y presentación del historial antiguo. |
| [tests/session.test.js](../tests/session.test.js)                 | Comprueba normalización de roles y contratos de sesión, datos inválidos y cierre que conserva registros de negocio.                                                                                  |
| [tests/persistence.test.js](../tests/persistence.test.js)         | Comprueba datos incompatibles y fallos de almacenamiento sin reemplazar el contenido recuperable.                                                                                                    |
| [tests/dependencies.test.js](../tests/dependencies.test.js)       | Comprueba las dependencias, importaciones e iconos según los contratos del proyecto.                                                                                                                 |
| [scripts/check-integration.mjs](../scripts/check-integration.mjs) | Comprueba imports relativos, casing exacto, colisiones, marcadores de conflicto, un BrowserRouter y un montaje.                                                                                      |
| [scripts/integration-smoke.mjs](../scripts/integration-smoke.mjs) | Recorrido real CDP: etapas `technical`, `master`, `client`, `operator`, `final`; login existente, navegación, persistencia, recursos y responsive. Requiere servidor local y perfil exclusivo de QA. |
| [scripts/browser-smoke.mjs](../scripts/browser-smoke.mjs)         | Recorrido administrativo histórico con CDP, formularios, descargas y capturas; no sustituye la comprobación de todos los roles.                                                                      |

`public/` contiene recursos servidos por ruta: logos, catálogo y favicon, entre otros. `src/assets/` conserva imágenes e iconos importados. Los artefactos de `dist/` y `.qa/` son resultados locales; no deben añadirse a commits.

La secuencia de comprobación es `npm ci`, `npm run build`, `npm run lint`, `npm test` y `node scripts/check-integration.mjs`, seguida del recorrido de navegador correspondiente a la etapa. Ejemplo: `node scripts/integration-smoke.mjs --stage=final --base=http://127.0.0.1:5173 --debug=http://127.0.0.1:9222`. El script exige perfil de prueba separado y escribe evidencias en `.qa/integration-<etapa>/`; no debe ejecutarse contra el perfil personal. Esta guía describe cómo verificar; los resultados realmente ejecutados figuran en el informe de integración.

## Documentos de apoyo

- [README.md](../README.md): instalación, ejecución, funciones, limitaciones y comandos.
- [ARQUITECTURA.md](ARQUITECTURA.md): relaciones entre módulos, fórmulas y reglas de negocio.
- [VERIFICACION.md](VERIFICACION.md): recorrido verificado y cómo repetir las pruebas.
- [INTEGRATION_REPORT.md](../INTEGRATION_REPORT.md): auditoría de ramas, cambios, commits y resultados reales de la integración, con sus pendientes.
- Este archivo: índice para localizar las explicaciones dentro del código.
