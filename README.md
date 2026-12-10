# PrintSmart 3D

Aplicación de impresión 3D construida con **React, JavaScript JSX y Vite**. Integra la página pública y los módulos de administrador, cliente, técnico y operario, conservando sus diseños, recursos y operaciones. Los datos y la sesión del prototipo funcionan localmente en el navegador; no hay un backend conectado.

## Ejecutar el proyecto

Requiere Node.js 22.12 o posterior. Se verificó con Node.js 24.

```bash
npm ci
npm run dev
```

Abre la dirección que indique Vite, normalmente `http://localhost:5173`. En PowerShell, si la política de ejecución bloquea `npm.ps1`, utiliza `npm.cmd ci` y `npm.cmd run dev`; no necesitas cambiar la política del equipo.

```bash
npm run build     # Compilación de producción en dist/
npm run preview   # Servir la compilación localmente
npm run lint      # JavaScript, JSX y reglas de hooks
npm test          # Pruebas de negocio, persistencia, sesión y dependencias
node scripts/check-integration.mjs  # Imports, casing, conflictos y router único
```

Instala las dependencias del manifiesto con `npm ci`; no hace falta añadir Bootstrap manualmente. El administrador usa `src/styles/native.css` e iconos SVG de `src/components/Icon.jsx`. El portal cliente conserva sus estilos y utiliza recursos de iconos locales. Los estilos se limitan a contenedores por módulo para mantener la identidad de cada integrante.

## Navegación de la aplicación

Un único `BrowserRouter`, declarado en `src/App.jsx`, coordina la navegación. `src/main.jsx` realiza el único montaje de React. Las rutas de los roles comprueban la sesión local y redirigen al login cuando falta, o al panel correspondiente cuando el rol no coincide.

| Área          | Rutas y navegación                                                                                                               |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Pública       | `/`, `/login`, `/registro`; catálogo, carrito persistido y secciones `#inicio`, `#catalogo`, `#nosotros`, `#contacto`            |
| Administrador | `/admin` redirige a `/admin/dashboard`; materiales, pedidos, cálculos, reportes, usuarios y configuración bajo `/admin/`         |
| Cliente       | `/cliente`; navegación interna por estado entre dashboard, catálogo, realizar pedido, pedidos, estado del pedido y configuración |
| Técnico       | `/tecnico`, `/tecnico/impresoras`, `/tecnico/diagnosticos`, `/tecnico/mantenimientos`                                            |
| Operario      | `/operario` y rutas anidadas `pedidos`, `impresiones`, `materiales`, `configuracion`, `calculos`                                 |

Se conservan los enlaces antiguos `/administrador` y `/administrador/...`, las rutas administrativas sin prefijo (`/dashboard`, `/materiales`, `/pedidos`, `/calculos`, `/reportes`, `/usuarios`, `/configuracion`) y sus hashes históricos como `/#/dashboard`, mediante redirecciones al área administrativa. Los hashes comerciales siguen desplazándose a secciones de la página pública. Las direcciones inexistentes muestran la página de ruta no encontrada.

Para alojar la aplicación con `BrowserRouter`, el servidor debe devolver `index.html` al abrir directamente una ruta de la SPA. Las rutas de recursos estáticos deben seguir sirviendo sus archivos. Vite proporciona el comportamiento necesario durante desarrollo y preview; la configuración del hosting debe comprobarse al desplegar.

## Pantallas y funciones

| Pantalla         | Ruta                   | Funciones                                                                                                                                                                                         |
| ---------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Panel de Control | `/admin/dashboard`     | Indicadores, gráfico con tooltips, periodos de 7/30/90 días, búsqueda de pedidos/materiales/actividad, historial y PDF.                                                                           |
| Materiales       | `/admin/materiales`    | Registrar y editar materiales, color, proveedor, stock, precio, unidad, re-pedido y caducidad; filtrar por estado/tipo, buscar y exportar CSV. Selecciona el nombre de un material para editarlo. |
| Pedidos          | `/admin/pedidos`       | Seleccionar detalle, filtrar, buscar, aprobar revisión técnica/financiera, iniciar impresión, completar o rechazar; exportar CSV.                                                                 |
| Cálculos         | `/admin/calculos`      | Cargar o arrastrar STL ASCII/binario, modelo de referencia, material, relleno, capa, horas de mano de obra, recargo, desglose, PDF y creación de pedido con la cotización.                        |
| Informes         | `/admin/reportes`      | Gráfico de ingresos/gastos, filtro por cliente/periodo, búsqueda, ROI de ejemplo, PDF y hoja Excel XML. Los totales y exportaciones respetan los filtros.                                         |
| Usuarios         | `/admin/usuarios`      | Añadir y editar usuarios, roles, estado, búsqueda, pestañas de operadores/clientes y preferencias de seguridad. El administrador principal conserva su rol y estado.                              |
| Configuración    | `/admin/configuracion` | Moneda/símbolo, formato regional, zona horaria, modo mantenimiento con vista de visitante y limpieza de cachés temporales de PrintSmart.                                                          |

La barra superior administrativa permite buscar dentro del módulo, consultar notificaciones, historial y perfil. El menú se puede contraer en escritorio y abrir como panel en móvil. El botón **Nuevo Trabajo de Impresión** abre un formulario desde cualquier pantalla del administrador. El técnico conserva sus formularios de impresoras, diagnósticos y mantenimientos. El operario conserva el flujo de preparación, asignación, seguimiento y resultado de impresiones, además de sus calculadoras de material y costos.

## Sesión del prototipo y contrato del administrador

El login conserva las cuatro cuentas provisionales que ya existían en la rama pública, una por rol. Sus datos de prueba están en `src/pages/login/Login.jsx`; la integración no crea cuentas adicionales. El registro conserva sus validaciones y comportamiento local, sin afirmar que crea usuarios en un servicio remoto.

`src/utils/session.js` normaliza nombres de rol y las sesiones originales. `src/js/auth.js` adapta el contrato del cliente a esa misma sesión. No se devuelve un usuario fijo cuando la sesión falta. Cerrar sesión elimina únicamente las claves de acceso y vuelve a `/login`, conservando inventario, pedidos y carrito.

`Administrador` mantiene las propiedades opcionales `user` y `onLogout`, ahora conectadas desde el layout central:

```jsx
<Administrador user={getSession()} onLogout={logout} />
```

`user` aporta `name`, `email` y `role` para la barra y el perfil. `logout` puede ser asíncrona: el panel muestra una confirmación, evita repetir la acción mientras espera y permite reintentar si falla. El callback conectado limpia la sesión local y gestiona la redirección. Cuando exista un backend, ese callback deberá cerrar también su sesión.

El indicador antiguo `printsmart.signedout` no controla el acceso. La comprobación de rutas y las cuentas locales permiten recorrer el prototipo; no sustituyen autenticación ni autorización de servidor. Todavía no hay tokens, endpoints ni validación remota de credenciales.

## Recorrido de uso

1. En **Materiales**, registra un suministro o selecciona uno existente para actualizarlo.
2. En **Cálculos**, utiliza el modelo inicial o carga un STL en milímetros. Ajusta los parámetros; el precio se recalcula inmediatamente.
3. Descarga la cotización PDF o pulsa **Crear pedido con esta cotización** y completa el cliente.
4. En **Pedidos**, selecciona el ID: **aprobar revisión técnica → aprobar e iniciar impresión → completar trabajo**.
5. Al iniciar la impresión se comprueba el stock y se descuenta el consumo estimado una sola vez. Si falta stock, repón el material y vuelve a aprobar. Para resina se usa una densidad estimada de 1.1 g/ml para convertir gramos a litros.
6. Revisa los cambios en el inventario y en el historial; recarga para comprobar la persistencia.

## Datos y alcance

- Se conservan las claves originales: `printsmart.*.v1` para registros administrativos, `carritoPrintSmart` para el carrito público y `usuarioPrintSmart` para la sesión local. El adaptador también admite las claves históricas `rolActual`, `clienteNombre`, `clienteEmail` de `sessionStorage`.
- El cliente conserva `ps3d_sidebar_oculto`; el operario conserva `printsmart_nombre_operario` y `solicitudes_reposicion`. Las entidades de módulos distintos no se fusionan automáticamente por compartir nombre. No se necesita configurar un `.env` para el prototipo.
- Un JSON o una estructura incompatible en almacenamiento se conserva para recuperación; se muestra un estado inicial en memoria sin sobrescribir silenciosamente el valor original. Los errores de almacenamiento no deben borrar datos.
- Los datos pertenecen a **ese navegador y origen**; `localhost` y `127.0.0.1`, o puertos diferentes, tienen almacenamientos distintos. No se sincronizan entre dispositivos ni pestañas abiertas.
- Las capturas contienen cifras agregadas e históricas. Se conservaron como datos de demostración cuando no dependen de los registros visibles: telemetría, variaciones porcentuales, ROI, eficiencia, consumo proyectado y capacidad del servidor. El inventario, las alertas, el estado de pedidos y los totales de informes sí se calculan desde sus registros. Los valores pueden diferir de las capturas para conservar coherencia con los datos.
- El dashboard parte de un agregado histórico de ingresos, 25 trabajos previos y stock base. Incorpora los pedidos completados y variaciones de inventario de esta demostración. El selector de días escala la serie de ejemplo proporcionalmente; no consulta una API histórica.
- **No hay backend ni autenticación real.** Usuarios, roles, 2FA y lista de IP son gestión y preferencias de demostración; no implementan autorización, MFA ni restricciones de red. El mantenimiento ofrece una vista previa para visitantes; no bloquea un servidor público.
- La moneda cambia denominación y símbolo, sin convertir los importes. El idioma regional cambia formatos numéricos y de fechas; la interfaz permanece en español. La zona horaria se usa en la fecha del pie; los PDF llevan fecha de Bogotá.
- Los medidores de almacenamiento en GB son ilustrativos. Optimizar revisa y elimina únicamente cachés cuyo nombre empiece por `printsmart-temp-`; no libera una base de datos remota ni elimina registros. El medidor temporal simula el resultado.

Los módulos conservan sus límites originales: varios pedidos, impresiones, notificaciones, perfiles y estados usan datos provisionales o estado en memoria. Los flujos de pago, correo, cámara y producción física requieren sus servicios y no se ejecutan por completar un formulario local. Para operar con usuarios reales se necesita añadir API, base de datos, autenticación y autorización en servidor. El descuento de stock y el cambio de estado deben ejecutarse juntos en una transacción del backend.

## Cotizaciones y archivos

La referencia inicial reproduce el desglose de la imagen: material **52.29**, máquina **18.50**, electricidad **3.12**, mano de obra **87.50**, recargo del 25% **40.35**, total **201.76** (con formato colombiano se muestra `201,76`). El porcentaje es un **recargo sobre costo**, no margen de utilidad sobre ventas.

El STL se analiza en el navegador; no se sube a ningún servicio. Debe estar expresado en **milímetros**, tener orientación consistente y ser una malla cerrada. El volumen se calcula por tetraedros con signo, con conversión de mm³ a cm³. Esto no comprueba por completo la integridad de la malla ni sustituye un laminador. El relleno considera 15% de paredes y 85% de volumen interior; tiempos, densidades y tarifas son estimaciones de demostración. El modelo de biblioteca es una referencia de cálculo, sin un archivo 3D descargable.

El límite aceptado es 500 MB; los archivos grandes pueden consumir mucha memoria y tardar en procesarse. Se recomienda usar mallas pequeñas para la demostración. El archivo original no se conserva al cambiar de módulo o recargar; los pedidos guardan sus valores de cotización.

Las descargas funcionan sin servidor:

- **PDF:** documentos generados con jsPDF, con salto de página para contenido extenso.
- **CSV:** UTF-8 con BOM y separador `;`, escapado de comillas y protección frente a fórmulas introducidas en campos de texto.
- **Excel:** SpreadsheetML 2003 **`.xml`**, un formato de hoja de cálculo que Excel puede abrir. No es un archivo `.xlsx` renombrado. Importes numéricos y texto se guardan con tipos separados.

## Código y verificación

Consulta [la guía del código por archivo](docs/CODIGO.md), [la arquitectura y reglas de negocio](docs/ARQUITECTURA.md) y [el registro de verificación y su reproducción](docs/VERIFICACION.md).

Los archivos de código incluyen comentarios en español y documentación JSDoc sobre componentes, parámetros, validaciones, unidades de cálculo y efectos de almacenamiento. Las hojas CSS están organizadas con comentarios por bloques; los manifiestos JSON se explican en la guía para conservar su formato válido.

Los directorios de código usan minúsculas (`src/components`, `src/pages`, `src/hooks`); los componentes conservan PascalCase. Los estilos administrativos están en `src/pages/administrador/Administrador.css` y `src/styles/admin-base.css`. Las áreas pública, técnica, cliente y operario mantienen sus hojas propias y contenedores de aislamiento. Las tablas pueden tener desplazamiento interno en pantallas pequeñas.

La verificación estática adicional se ejecuta con `node scripts/check-integration.mjs`. Para el recorrido real se usa `scripts/integration-smoke.mjs`, con etapas `technical`, `master`, `client`, `operator` y `final`:

```bash
node scripts/integration-smoke.mjs --stage=final --base=http://127.0.0.1:5173 --debug=http://127.0.0.1:9222
```

Ese script requiere Edge o Chrome con CDP y un perfil **exclusivo de QA** dentro de `.qa/`; comprueba el perfil antes de preparar los datos de prueba. Nunca debe apuntarse al perfil personal ni al almacenamiento de uso cotidiano. Los resultados y capturas se escriben en `.qa/integration-<etapa>/`. `scripts/browser-smoke.mjs` conserva el recorrido administrativo histórico; el script de integración verifica los roles y rutas unificados. Ejecutar estos comandos no implica que hayan aprobado: consulta [INTEGRATION_REPORT.md](INTEGRATION_REPORT.md) para el estado real y las limitaciones de las pruebas.
