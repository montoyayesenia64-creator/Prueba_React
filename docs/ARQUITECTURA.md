# Arquitectura y reglas de negocio

Para recorrer cada archivo y sus funciones, consulta [la guía del código](CODIGO.md). Las explicaciones de implementación también están junto a las funciones y componentes mediante comentarios en español y JSDoc.

## Organización

```text
src/
  App.jsx                          BrowserRouter único, rutas, layouts y guard de rol
  main.jsx                         Único createRoot y StrictMode
  index.css                        Base global mínima
  components/
    Sidebar.jsx                    Navegación y menú adaptable
    Topbar.jsx                     Búsqueda, actividad y perfil
    UI.jsx                         Botones, tarjetas, estados, switches y diálogos
    BarChart.jsx                   Chart.js y tabla accesible equivalente
    ActivityList.jsx               Lista compartida de actividad
    NewJobForm.jsx                 Alta de pedidos desde menú/cotización
    navbar/                        Navbar comercial y secciones del inicio
    carrito/                       Carrito público
    tecnico/                       Layout, Navbar y Sidebar técnicos
  context/
    AppContext.js                  Contexto y hook de acceso
    AppProvider.jsx                Estado compartido, moneda, avisos e historial
  hooks/                           Hooks de persistencia; directorio en minúscula
    usePersistentState.js          Estado y protección de datos guardados
  data/initialData.js              Semillas y serie histórica
  utils/
    adminCurrency.js               Moneda COP fija, formato es-CO y normalización de ajustes
    adminPricing.js                Lista de precios COP/kg de materiales, tasa USD/COP y migración
    adminLabor.js                  Mano de obra activa por lote y tarifa COP/h configurable
    calculator.js                  Funciones puras de volumen y cotización
    export.js                      PDF, CSV y SpreadsheetML
    session.js                     Sesiones existentes, roles y cierre común
    persistence.js                 Lectura y escritura sin destruir JSON incompatible
  js/auth.js                       Adaptador del contrato original del cliente
  pages/
    administrador/
      Administrador.jsx            Layout, Outlet, usuario y diálogos globales
      Administrador.css            Sistema visual y puntos de adaptación
    Dashboard.jsx
    Materials.jsx
    Orders.jsx
    Calculator.jsx
    Reports.jsx
    Users.jsx
    Settings.jsx
    inicio/                        Página pública, catálogo y hash comercial
    login/                         Cuatro cuentas provisionales originales
    registro/                      Formulario y validaciones existentes
    cliente/                       Portal y seis secciones por estado React
    tecnico/                       Dashboard, impresoras, diagnósticos, mantenimientos
    operario/                      Layout con Outlet
    iniciooperario/                Indicadores, pedidos y alertas
    pedidos/                       Pedidos del operario
    impresiones/                   Preparación, asignación y seguimiento
    materiales/                    Inventario del operario
    configuracion/                 Perfil del operario
    calculos/                      Calculadoras de material y costos del operario
  styles/                          Bases y estilos limitados por módulo
tests/                             Negocio, dependencias, sesión y persistencia
scripts/check-integration.mjs      Imports exactos, casing y montaje único
scripts/integration-smoke.mjs      Recorrido CDP de los roles integrados
scripts/browser-smoke.mjs          Recorrido administrativo histórico
```

## Rutas, layouts y sesión

`main.jsx → App → BrowserRouter → layout de área → Outlet/página`. El router principal es único; los componentes de los compañeros no crean routers propios. El Navbar y el carrito comerciales se montan en el layout público. `AppProvider` suministra los datos administrativos dentro del layout de administrador, sin imponer sus entidades a otros módulos.

| Área          | Rutas                                                                                                                                                |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pública       | `/`, `/login`, `/registro`                                                                                                                           |
| Administrador | `/admin`, `/admin/dashboard`, `/admin/materiales`, `/admin/pedidos`, `/admin/calculos`, `/admin/reportes`, `/admin/usuarios`, `/admin/configuracion` |
| Técnico       | `/tecnico`, `/tecnico/impresoras`, `/tecnico/diagnosticos`, `/tecnico/mantenimientos`                                                                |
| Cliente       | `/cliente`; secciones internas `dashboard`, `catalogo`, `realizar`, `pedidos`, `estado`, `config` mediante estado React                              |
| Operario      | `/operario`, `/operario/pedidos`, `/operario/impresiones`, `/operario/materiales`, `/operario/configuracion`, `/operario/calculos`                   |

`/admin` abre su dashboard. `/administrador` y sus descendientes se redirigen al área administrativa, junto con `/dashboard`, `/materiales`, `/pedidos`, `/calculos`, `/reportes`, `/usuarios` y `/configuracion`. Los hashes administrativos históricos se compatibilizan; `#inicio`, `#catalogo`, `#nosotros` y `#contacto` mantienen el desplazamiento comercial. Las rutas inexistentes tienen una vista común, sin un comodín administrativo que capture todos los roles.

`BrowserRouter` requiere que el hosting devuelva `index.html` para las rutas de la SPA al recargar o abrir un enlace directo. El despliegue debe comprobar ese fallback; no se requiere otro router para resolverlo.

El login conserva cuatro cuentas provisionales preexistentes. El guard central consulta `getSession()`: sin sesión vuelve a `/login`; con otro rol vuelve al panel correspondiente. Esta comprobación local no autoriza operaciones en un backend. No hay autenticación remota conectada ni se generan tokens o usuarios fijos para permitir el acceso.

`Administrador` recibe `user` y `onLogout` desde el layout central. El usuario normalizado aporta `name`, `email`, `role`. El callback limpia las claves de sesión y navega a `/login`; el componente conserva confirmación, espera asíncrona y reintento ante errores. El adaptador `src/js/auth.js` permite al portal cliente usar su contrato original sobre la misma sesión. El indicador antiguo `printsmart.signedout` no controla el acceso.

## Flujo de estado y almacenamiento

`Formulario → validación → AppProvider → React + localStorage → tablas / indicadores / historial`.

Las páginas administrativas comparten materiales, pedidos, usuarios, configuración e historial mediante contexto. Búsquedas, pestañas y diálogos son estado de interfaz. Los filtros y búsquedas se aplican a los registros que también se exportan. Las entidades del cliente, técnico y operario conservan sus contratos originales; no se fusionan con las administrativas solo por compartir un nombre.

`usePersistentState` recupera datos serializados al iniciar. Si el JSON o su tipo principal son incompatibles, muestra la semilla en memoria y conserva intacto el valor guardado para recuperación; no lo reemplaza automáticamente. Comprueba también el valor almacenado antes de escribir. Los fallos de permisos o escritura generan avisos y no impiden montar la interfaz. No existe migración exhaustiva de esquemas ni validación de cada campo modificado manualmente en DevTools.

El hook admite un tercer argumento opcional `normalize` para ajustar el valor inicial recuperado. `AppProvider` usa `normalizeAdminSettings` para configuración y `normalizeAdminMaterials` para precios USD reconocidos del inventario administrativo. El carrito y las otras colecciones conservan su contrato sin normalizador. El setter administrativo `setSettings` normaliza además cada actualización posterior de ajustes, tanto si recibe un objeto como una función.

| Claves originales                                                                                                            | Uso                                                    |
| ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| `printsmart.materials.v1`, `printsmart.orders.v1`, `printsmart.users.v1`, `printsmart.settings.v1`, `printsmart.activity.v1` | Registros administrativos en localStorage              |
| `carritoPrintSmart`                                                                                                          | Productos y cantidades del carrito público             |
| `usuarioPrintSmart`                                                                                                          | Sesión provisional de la página pública                |
| `rolActual`, `clienteNombre`, `clienteEmail`                                                                                 | Compatibilidad de sesión del cliente en sessionStorage |
| `ps3d_sidebar_oculto`                                                                                                        | Preferencia de navegación del cliente                  |
| `printsmart_nombre_operario`                                                                                                 | Nombre del perfil del operario                         |
| `solicitudes_reposicion`                                                                                                     | Solicitudes guardadas desde el inicio del operario     |

El cierre de sesión elimina únicamente las claves de acceso. No vacía localStorage ni elimina pedidos, inventario o carrito. La aplicación tampoco borra datos como parte del arranque.

El historial conserva los 40 eventos más recientes; sus textos relativos iniciales son de ejemplo. Los eventos nuevos se etiquetan “Ahora mismo”. Los originales STL se mantienen únicamente en memoria mientras está montada la calculadora.

## Moneda del administrador

El administrador usa exclusivamente pesos colombianos (COP). [adminCurrency.js](../src/utils/adminCurrency.js) centraliza `ADMIN_CURRENCY`, `ADMIN_CURRENCY_SYMBOL`, `ADMIN_CURRENCY_LOCALE`, `formatCOP` y `normalizeAdminSettings`. El contexto expone `formatCOP` con el nombre `money` para que las páginas compartan la misma presentación.

El formato monetario permanece en `es-CO`, con COP explícito, aunque se cambie la preferencia regional. `Settings.jsx` muestra la moneda como dato de solo lectura y conserva los ajustes regionales para sus otros usos. Los documentos identifican COP; CSV y XML conservan importes numéricos para su procesamiento.

Al leer ajustes compatibles o actualizarlos, se fijan moneda COP y símbolo `$`, conservando los demás campos del objeto de configuración. Esta normalización de ajustes y el formato monetario no convierten cifras. La conversión efectiva de costos se realiza por separado en [adminPricing.js](../src/utils/adminPricing.js).

La tasa aplicada es **1 USD = 3.530,93 COP**, con fecha **11 de diciembre de 2026** y fuente verificada de la [Superintendencia Financiera](https://www.superfinanciera.gov.co/CargaDriver/). `USD_TO_COP_RATE`, `USD_TO_COP_RATE_DATE` y `USD_TO_COP_RATE_SOURCE` conservan esa referencia en código. Es una tasa fija; la aplicación no consulta ni actualiza una cotización en línea.

`convertUSDToCOP` multiplica por esa tasa y redondea a dos decimales. `normalizeAdminMaterials` convierte únicamente precios finitos con `currency: "USD"` o semillas sin marca que coincidan exactamente en ID, nombre, unidad y precio originales. Cada conversión conserva stock y demás campos, fija `currency: "COP"` y añade `priceConversion` con moneda original, precio original, tasa y fecha. `initialMaterials` y la lectura del inventario guardado usan el mismo normalizador.

Un material ya marcado COP no vuelve a convertirse; los precios personalizados sin un origen USD reconocido se conservan. `Materials.submit` recibe nuevos precios en COP, marca esa moneda y elimina `priceConversion` al confirmar una edición. Cambiar la tasa en código no reconvierte automáticamente materiales ya marcados COP. Los pedidos anteriores y las series históricas de ejemplo no se convierten; los otros perfiles permanecen intactos y los datos incompatibles conservan la protección del almacenamiento existente.

## Materiales

- Stock en kg o L; cantidades de re-pedido en la misma unidad.
- Precio unitario en COP por kg o L, según la unidad del material.
- `stock < re-pedido`: crítico.
- `re-pedido <= stock <= 2 × re-pedido`: suficiente.
- `stock > 2 × re-pedido`: óptimo.
- Valor del inventario: suma de `stock × precio por unidad`.
- Caducidad: lotes vencidos o con fecha dentro de los próximos 30 días.
- Nombres únicos sin distinguir mayúsculas. Renombrar actualiza la referencia textual del material en pedidos existentes.

## Pedidos

```text
Pendiente técnico → Pendiente finanzas → En producción → Completado
          ↘ Rechazado          ↘ Rechazado
```

El inicio de producción valida disponibilidad y descuenta gramos/1000 para materiales en kg; en resina usa gramos/1100 para obtener litros. Si el consumo supera el stock, conserva el estado y avisa. Solo se muestra el siguiente paso válido. Los pedidos en producción no se pueden rechazar con este flujo, por lo que no se requiere reponer material por una cancelación posterior. Rechazar antes de imprimir requiere confirmación y no toca el inventario.

La columna “Margen” conserva el nombre de la referencia; en pedidos originados en la calculadora representa el recargo sobre costo. Un pedido completado suma su importe al agregado de ingresos de demostración.

Los pedidos nuevos guardan `quantity` como entero de 1 a 1000. Los anteriores sin cantidad se presentan como una pieza. `weight` y `hours` son totales del lote; `advance` consume ese peso directamente, sin volver a multiplicarlo por `quantity`. Si procede de cotización, se conservan además peso/horas por pieza y `laborHours`, `laborRate` y `labor` para consultar sus bases económicas.

`NewJobForm` bloquea cantidad, material, peso, horas, importe y recargo cuando recibe una cotización; los cambios se realizan en Cálculos para regenerarla. El alta manual sigue editable y pide peso, tiempo e importe totales de todas las piezas. Los registros anteriores no se recalculan al cambiar los supuestos de mano de obra.

## Cálculos

Para un STL válido:

```text
volumen cm³ = abs(suma del volumen firmado de cada triángulo) / 1000
peso por pieza g = volumen cm³ × densidad g/cm³ × (0.15 + 0.85 × relleno/100)
horas por pieza = (peso por pieza / 124.5) × (14 + 22/60) × (0.1 / capa mm)
q = cantidad entera de piezas (1 a 1000)
peso total g = peso por pieza × q
horas totales de máquina = horas por pieza × q
R = 3530.93 COP/USD
COP(x USD) = redondear(x × R, 2 decimales)
material COP = redondear(peso total g / 1000 × precio por kg en COP, 2)
máquina COP = COP(horas totales × [18.50 USD / (14 + 22/60)])
electricidad COP = COP(horas totales × [3.12 USD / (14 + 22/60)])
mano de obra COP = redondear(horas activas estimadas × tarifa COP/h, 2)
subtotal COP = redondear(material COP + máquina COP + electricidad COP + mano de obra COP, 2)
recargo COP = redondear(subtotal COP × porcentaje / 100, 2)
total COP = redondear(subtotal COP + recargo COP, 2)
```

El parámetro `price` de `calculateQuote` ya debe estar en COP/kg y no vuelve a convertirse. Su valor por defecto es la referencia COP de Onyx (**COP 1.483.000/kg**, cotización industrial). Los precios de materiales salen de `MATERIAL_PRICE_LIST` en COP/kg (punto medio de cada rango), sin TRM. Los precios por litro se convierten a una tarifa equivalente por masa usando la densidad, conservando COP como moneda.

Sin STL se utiliza el modelo de referencia, calibrado a 124,5 g por pieza con Onyx al 45 %. Para una pieza, capa de 0,1 mm, tarifa manual de 12.000 COP/h y recargo del 25 %, los rubros son material **COP 184.632,33**, máquina **COP 65.322,21**, electricidad **COP 11.016,50** y mano de obra **COP 8.081,13**. El subtotal es **COP 269.052,17**, el recargo **COP 67.263,04** y el total **COP 336.315,21**.

### Mano de obra activa del lote

[adminLabor.js](../src/utils/adminLabor.js) estima minutos de atención humana, separados del tiempo de funcionamiento de la máquina. El peso por pieza aproxima el tamaño; no constituye una medición de sus dimensiones. La preparación se cobra una sola vez por lote; acabado y supervisión dependen del trabajo restante:

```text
factor de capa = limitar(raíz(0.2 / capa mm), mínimo 1, máximo 1.5)
preparación = 8 minutos por lote
acabado = q × (3 + 0.5 × raíz(peso por pieza g)) × factor de material × factor de capa
supervisión = horas por pieza × q × 60 × 0.02
minutos activos = preparación + acabado + supervisión
horas activas = minutos activos / 60
mano de obra COP = redondear(horas activas × tarifa COP/h, 2)
```

| Material | Factor de acabado |
| --- | --- |
| PLA | 1 |
| PETG | 1,1 |
| ABS | 1,2 |
| TPU | 1,3 |
| Resina | 1,5 |
| Onyx | 1,25 |
| Nylon | 1,2 |
| Desconocido | 1 |

La tarifa inicial `DEFAULT_LABOR_RATE_COP` es **12.000 COP/h**; la pantalla admite valores finitos entre 0 y 1.000.000 COP/h. `estimateLabor` exige una tarifa finita y no negativa, sin imponer ese máximo de interfaz. La referencia anterior equivale a unos **40,41 minutos activos**, aproximadamente **0,6734 horas**, frente a 14 horas y 22 minutos de máquina.

Tanto la tarifa inicial como los coeficientes de tiempo son **supuestos ilustrativos y configurables**. No representan precios de mercado ni tiempos medidos; deben ajustarse con los trabajos reales del negocio. La mano de obra se calcula directamente en COP, mientras máquina y energía conservan la conversión USD/COP ya documentada. La cantidad, el peso y la tarifa del formulario son estado de la cotización actual; este cambio no modifica las calculadoras de otros perfiles.

No incluye soportes, desperdicio, impuestos ni envío. Densidades, tarifas y tiempo son supuestos editables en el código; no proceden de una impresora. Un STL abierto o mal orientado puede producir un volumen erróneo aunque pase las comprobaciones básicas.

## Límites de los módulos integrados

El cliente conserva sus seis secciones por estado React; cambiar de sección no crea otro router. Sus formularios, carrito, cotización y pasos de pedido mantienen los comportamientos del prototipo. Pagos, correo y producción real requieren servicios externos.

El técnico conserva sus rutas independientes y el estado local de impresoras, diagnósticos y mantenimientos. El operario conserva las transiciones de preparación, asignación, inicio, monitoreo y resultado de impresiones; las calculadoras de consumo y costos permanecen separadas de la cotización administrativa porque sus contratos y fórmulas son distintos. Los datos provisionales originales se mantienen y se documenta qué operaciones viven solo en memoria.

Los estilos se limitan con contenedores como `.public-scope`, `.admin-scope`, `.tecnico-scope`, `.cliente-scope` y `.operario-scope`. Las bases de cada área y las hojas de componentes mantienen sus diseños; los selectores de un rol no deben modificar los controles de otro. Los directorios del código usan minúsculas y las importaciones deben coincidir exactamente, también en Linux.

## Accesibilidad y componentes

Los diálogos administrativos usan `<dialog>` y `showModal()`, contienen el foco, cierran con Escape y devuelven el foco al control de origen. Sus gráficos incluyen una tabla equivalente para lectores de pantalla; sus switches y barras de progreso exponen el estado. Los demás módulos conservan sus formularios, diálogos y navegación originales. La revisión de accesibilidad y responsive debe comprobar cada módulo sin asumir que comparte todas las garantías del administrador.

## Verificación de la integración

`npm ci`, `npm run build`, `npm run lint` y `npm test` verifican instalación, compilación, reglas estáticas y contratos cubiertos por las pruebas. `node scripts/check-integration.mjs` comprueba imports, nombres exactos, conflictos y unicidad del router y del montaje. No sustituye una compilación real en Linux.

`scripts/integration-smoke.mjs` recorre la aplicación en navegador mediante CDP con etapas `technical`, `master`, `client`, `operator` y `final`. Requiere perfil exclusivo de QA; comprueba esa condición antes de preparar el almacenamiento de prueba. Capturas y resultados quedan en `.qa/integration-<etapa>/`, fuera del código publicado. Los resultados ejecutados y sus límites se registran en [INTEGRATION_REPORT.md](../INTEGRATION_REPORT.md); esta descripción de arquitectura no certifica pruebas aún pendientes.

## Integración futura

Para sustituir la demostración por datos reales, conserva los componentes y reemplaza las lecturas/escrituras del proveedor por una capa de servicios. Mueve al servidor la validación de roles, MFA, IP, transiciones y transacciones de stock. Añade identificadores relacionales de material, auditoría con fechas reales y separación por organización/cliente. Los agregados de dashboard e informes deben provenir de consultas sobre el periodo solicitado. Los medidores y la optimización deben conectarse al almacenamiento real.
