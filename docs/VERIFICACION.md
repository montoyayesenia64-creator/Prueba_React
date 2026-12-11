# Verificación de PrintSmart 3D

## Mano de obra variable por lote — 11 de diciembre de 2026

El cotizador administrativo estima trabajo manual mediante `src/utils/adminLabor.js`: preparación compartida de 8 minutos, acabado por pieza ajustado según peso/tamaño aproximado, material y capa, y supervisión equivalente al 2 % del tiempo total de impresión. La tarifa inicial editable es **COP 12.000/h**. Los coeficientes son supuestos ilustrativos para cotizar; no representan mediciones automáticas ni precios de mercado.

La referencia de una pieza Onyx de 124,5 g y capa de 0,1 mm ahora estima **40,41 minutos de trabajo activo**, **COP 8.081,13 de mano de obra** y **COP 336.315,21 de total** con recargo del 25 %. Se sustituyeron las antiguas 2,5 horas manuales a 35 USD/h.

- `npm.cmd test`: **44/44 aprobadas**. Incluye mano de obra variable, preparación compartida, factores, tarifas cero, validaciones, cotización por lote, suma de rubros y geometría STL.
- `npm.cmd run lint` y `npm.cmd run build`: correctos. Permanece el aviso de tamaño de algunos archivos JavaScript generados.
- `node scripts/check-integration.mjs`: **137 importaciones y 64 recursos**, un router y una entrada.
- Edge, perfil exclusivo `.qa/admin-labor-profile`: siete comprobaciones aprobadas, sin errores de consola. Se verificaron cambios de cantidad, material, capa y tarifa, entrada inválida sin caída de pantalla, PDF, creación de pedido, CSV, compatibilidad con pedidos históricos y móvil sin desbordamiento horizontal.
- Un lote de 10 piezas de 124,5 g guarda cantidad **10**, peso total **1245 g**, horas totales, importe total y los metadatos de mano de obra. Al iniciar producción, el inventario pasó de **20 kg a 18,755 kg**; completar el trabajo no volvió a descontarlo.
- Los valores derivados de una cotización quedan de solo lectura en el formulario de pedido; se modifican en Cálculos para evitar precios desactualizados. El alta manual permite introducir cantidad, peso, tiempo y precio totales.
- Los pedidos antiguos sin cantidad muestran **1 pieza**. Los otros perfiles no tienen cambios en el diff.

Evidencias locales excluidas de Git: `.qa/admin-labor-verification/result.json`, `calculos-lote10.png`, `calculos-movil.png`, PDF y CSV descargados. Recorrido ejecutado: `.qa/verify-admin-labor.mjs`. Las referencias de precio de las secciones siguientes son verificaciones históricas anteriores a este modelo de mano de obra.

## Conversión efectiva de Cálculos del administrador — 11 de diciembre de 2026

Se convirtió el valor numérico de las tarifas USD del cotizador administrativo mediante la tasa fija **1 USD = 3.530,93 COP**, con vigencia del **11/12/2026**, verificada en la [Superintendencia Financiera](https://www.superfinanciera.gov.co/CargaDriver/). La tasa, fecha y fuente se conservan en `src/utils/adminPricing.js` y se identifican en pantalla y PDF; no existe actualización automática diaria.

La cotización de referencia ahora suma **COP 712.409,28**. Cada rubro y el recargo se redondean a centavos para que su suma coincida con el total. Los precios USD declarados y las semillas antiguas reconocidas de materiales se convierten una sola vez y se marcan COP, conservando existencias y datos adicionales. Los precios ya marcados COP y los pedidos anteriores permanecen intactos.

- `npm.cmd test`: **33/33 aprobadas**, con conversión, redondeo, migración de los seis materiales, ausencia de doble conversión y conservación de registros propios.
- `npm.cmd run lint` y `npm.cmd run build`: correctos. La compilación conserva su aviso por tamaño de algunos archivos JavaScript generados.
- `node scripts/check-integration.mjs`: **134 importaciones y 64 recursos** comprobados; un router y una entrada.
- Navegador Edge con perfil exclusivo `.qa/cop-calculos-profile`: cotización completa, tasa visible, persistencia tras recarga sin segunda conversión, PDF con total/tasa y creación real de un pedido local por **712409.28 COP**. El pedido histórico de prueba conservó su importe anterior.
- La edición del material Onyx convertido por **COP 1.482.990,60/kg** sigue siendo válida tras ampliar el máximo admitido del campo. Se comprobaron precios propios en COP, stock y proveedor conservados, además de una clave de datos del cliente intacta.
- Cero errores de consola durante el recorrido. `git diff` confirma que las calculadoras del operario no tienen cambios.

Evidencias locales excluidas de Git: `.qa/cop-calculos-admin-fx/result.json`, `calculos-cop.png` y `cotizacion-printsmart.pdf`. Recorrido ejecutado: `.qa/verify-calculators-cop.mjs`. Las comprobaciones siguientes describen etapas anteriores; la sección de formato por sí sola no implicaba esta conversión numérica.

## Moneda administrativa fija en COP — 11 de diciembre de 2026

El administrador utiliza `formatCOP` de `src/utils/adminCurrency.js`: moneda COP explícita y formato colombiano `es-CO`, independiente de la preferencia regional. La configuración monetaria es de solo lectura. Los ajustes compatibles de versiones anteriores se normalizan al iniciar y al guardar, conservando los demás campos y los importes numéricos; no se aplica un tipo de cambio. Los importes reconocibles de descripciones históricas también se presentan en COP sin modificar su texto almacenado.

- `npm.cmd test`: **26/26 pruebas aprobadas**, incluidas seis regresiones de formato, ajustes anteriores, protección de datos y presentación histórica.
- `npm.cmd run lint`: correcto. `npm.cmd run build`: correcto; permanece el aviso por tamaño de algunos archivos JavaScript generados.
- `node scripts/check-integration.mjs`: **129 importaciones y 64 recursos** comprobados; un router y una entrada.
- Edge con perfil exclusivo `.qa/cop-admin-profile`: nueve comprobaciones del flujo monetario aprobadas, sin errores de consola. Se verificaron ajustes anteriores USD → COP, conservación de región y preferencias, dashboard, ejes y tooltips del gráfico, tabla accesible, materiales y pedidos, cotizador y formulario de alta, informes, configuración de solo lectura y acceso a usuarios.
- Descargas reales: PDF de dashboard, cotización e informes con COP; CSV de inventario/pedidos y XML de informes con encabezados COP y valores numéricos conservados.
- Cambiar la región y recargar mantuvo COP; los precios y totales de prueba permanecieron intactos. Los ajustes con JSON corrupto se conservaron sin sobrescritura y la interfaz de respaldo continuó mostrando COP.

Evidencias locales excluidas de Git: `.qa/cop-admin-verification/result.json`, `configuracion-cop.png` y descargas en esa carpeta. Se ejecutó `.qa/verify-admin-cop.mjs` sobre el perfil exclusivo de prueba. El script administrativo histórico también se adaptó a la moneda de solo lectura. No se verificaron tipos de cambio ni servicios externos porque esta modificación fija la moneda de presentación del prototipo.

## Entrada directa y preparación del login — 2 de diciembre de 2026

Se retiraron la pantalla «Entrar a la demostración» y el control de sesión ficticia basado en `printsmart.signedout`. El panel recibe opcionalmente `user` y `onLogout`; el cierre queda deshabilitado hasta conectar el login.

- `npm test`: **9/9 aprobadas**; `npm run build`: compilación correcta.
- Edge con perfil aislado: el dashboard abre incluso con el indicador antiguo de sesión cerrada; no se pierde el inventario guardado ni aparece la entrada de demostración.
- Con un usuario y callback externos de prueba: se actualizan barra/perfil, cancelar no llama al callback, un error permite reintentar, el estado de espera deshabilita el cierre y el éxito permite que la capa externa muestre su login.
- **Cero errores de consola** en ese recorrido. Evidencias locales: `.qa/login-removed.png` y `.qa/login-result.json`.

La prueba del callback usa un adaptador aislado de QA; todavía no existe una autenticación real conectada al panel. Los resultados históricos de cierre/reentrada de demostración quedaron sustituidos por esta verificación.

## Retirada de Bootstrap — 26 de noviembre de 2026

Se eliminaron `bootstrap` y `bootstrap-icons` de `package.json`, del lockfile y de `node_modules`. Los controles usan CSS local en `src/styles/native.css`; los 54 iconos se dibujan con SVG en `src/components/Icon.jsx`. No se cargan fuentes ni recursos de esas bibliotecas.

- `npm test`: **9/9 aprobadas**. Las tres regresiones de dependencias/importaciones/iconos fallaban antes de retirar los paquetes y pasan después; se conservan las seis pruebas de negocio.
- `npm run lint` y `npm run build`: salida correcta. El CSS compilado pasó de 336,56 KB a 30,26 KB; desaparecieron las dos fuentes de iconos.
- `npm run dev`: arranque nuevo de Vite en **769 ms**, con ambos paquetes ya desinstalados, en `http://localhost:5173/`.
- Edge automatizado: **14 vistas** (siete rutas a 1440 × 900 y a 390 × 900), sin desbordamiento de página; iconos SVG visibles; **cero errores de consola**. Se verificaron también diálogo/Escape, columnas y botón morado, interruptor, progreso, guardado/cierre del aviso y menú móvil a 390 × 844.

Al reemplazar la base CSS se corrigió el contenedor de las tablas: `position: relative` mantiene las etiquetas accesibles dentro de su scroll. El resultado y las capturas de esta comprobación se conservan en `.qa/sin-bootstrap/`. Este recorrido verifica la retirada de dependencias y los controles afectados; el recorrido funcional anterior se describe a continuación.

La historia verificada es: un administrador registra un material, crea o cotiza un trabajo, aprueba sus revisiones, inicia impresión con descuento de stock y completa el pedido; los cambios se reflejan en las pantallas y sobreviven a una recarga.

## Verificación realizada

| Comprobación | Resultado  
| Compilación Vite de producción | Correcta, genera `dist/`. |
| Pruebas de negocio con Node | 6 pruebas correctas: cotización de referencia, efecto de peso/capa, volumen STL ASCII y binario, archivo inválido y escapado CSV. |
| Siete rutas en escritorio, 1348 × 700 | Renderizan sin desbordamiento horizontal. |
| Siete rutas en móvil, 390 × 844 | Renderizan sin desbordamiento de página; menú lateral abre. |
| Materiales | Registro, búsqueda, filtro de críticos, persistencia local y renombrado con actualización de pedidos asociados. |
| Pedidos | Alta desde el menú, selección, aprobación técnica/financiera, impresión, descuento de stock y finalización; conversión de resina a litros y bloqueo de stock insuficiente. |
| Usuarios | Alta y filtro por pestañas. |
| Calculadora | Cotización inicial 201,76, variación al cambiar de capa, rechazo de extensión incorrecta y posterior carga real de un STL. |
| Descargas | CSV de pedidos, cotización PDF, informe PDF y Excel XML; se comprobó el encabezado `%PDF` del archivo de cotización. |
| Informes | Cambiar cliente modifica el agregado y la exportación. |
| Configuración | Guardado de símbolo, mantenimiento y su vista de visitante, retorno al administrador, optimización. |
| Acceso y almacenamiento | Entrada directa incluso con el indicador antiguo; los registros sobreviven a recarga. El cierre espera la conexión al login. |
| Consola del navegador | Sin excepciones JavaScript ni errores de consola durante el recorrido. |

Las capturas y el resultado JSON de la ejecución se guardan en `.qa/`, excluido de Git. Se utilizó Microsoft Edge sin interfaz, con un perfil de prueba independiente. La verificación es local; no se realizó despliegue ni pruebas contra un backend, porque el proyecto no incluye uno. Las capturas se inspeccionaron visualmente; no se afirma equivalencia píxel a píxel con las imágenes de referencia.

## Repetir las pruebas

```bash
npm test
npm run build
```

Para las pruebas de navegador, inicia Vite en una terminal:

```bash
npm run dev -- --host 127.0.0.1
```

En otra terminal inicia Edge o Chrome con **un perfil exclusivo de prueba** y depuración remota en el puerto 9222. Ejemplo en PowerShell para Edge:

```powershell
$qaProfile = Join-Path (Get-Location) '.qa\edge-profile'
Start-Process -FilePath 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe' -WindowStyle Hidden -ArgumentList @('--headless=new', '--disable-gpu', '--no-first-run', '--remote-debugging-port=9222', "--user-data-dir=$qaProfile", 'about:blank')
node scripts/browser-smoke.mjs
```

En este entorno de ejecución aislado fue necesario iniciar el navegador con `--disable-software-rasterizer` y `--no-sandbox` por un fallo del proceso GPU de Edge. Esos parámetros no son requisitos de la aplicación.

El script requiere Node.js 22 o posterior y un navegador que exponga CDP. Se pueden pasar las direcciones de Vite y del depurador como argumentos. **El script restablece las claves `printsmart.*` del origen de prueba** y crea registros QA; no debe ejecutarse usando datos personales. No afecta el perfil normal del navegador.

```bash
node scripts/browser-smoke.mjs http://127.0.0.1:5173 http://127.0.0.1:9222
```

## Comprobaciones manuales adicionales

- Editar y renombrar un material; comprobar que sus pedidos siguen apuntando al nombre actualizado.
- Agotar un material y comprobar que el inicio de impresión queda bloqueado sin alterar el pedido.
- Intentar registrar correos o nombres de material repetidos; comprobar el aviso.
- Cargar un archivo incorrecto o sin volumen; comprobar el error y seleccionar después uno válido.
- Guardar moneda y preferencias regionales, cambiar de sección y recargar.
- Abrir/cerrar diálogos con teclado, Escape y recorrido de foco.

Los gráficos de telemetría, ROI y almacenamiento no representan servicios externos y no se verificaron como tales. Los PDF y hojas de cálculo se verificaron como archivos descargables; no se automatizó Microsoft Excel ni un lector PDF externo.
