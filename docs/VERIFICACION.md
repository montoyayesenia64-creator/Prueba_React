# Verificación de PrintSmart 3D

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

| Comprobación                          | Resultado                                                                                                                                                      
| Compilación Vite de producción        | Correcta, genera `dist/`.                                                                                                                                                  |
| Pruebas de negocio con Node           | 6 pruebas correctas: cotización de referencia, efecto de peso/capa, volumen STL ASCII y binario, archivo inválido y escapado CSV.                                          |
| Siete rutas en escritorio, 1348 × 700 | Renderizan sin desbordamiento horizontal.                                                                                                                                  |
| Siete rutas en móvil, 390 × 844       | Renderizan sin desbordamiento de página; menú lateral abre.                                                                                                                |
| Materiales                            | Registro, búsqueda, filtro de críticos, persistencia local y renombrado con actualización de pedidos asociados.                                                            |
| Pedidos                               | Alta desde el menú, selección, aprobación técnica/financiera, impresión, descuento de stock y finalización; conversión de resina a litros y bloqueo de stock insuficiente. |
| Usuarios                              | Alta y filtro por pestañas.                                                                                                                                                |
| Calculadora                           | Cotización inicial 201,76, variación al cambiar de capa, rechazo de extensión incorrecta y posterior carga real de un STL.                                                 |
| Descargas                             | CSV de pedidos, cotización PDF, informe PDF y Excel XML; se comprobó el encabezado `%PDF` del archivo de cotización.                                                       |
| Informes                              | Cambiar cliente modifica el agregado y la exportación.                                                                                                                     |
| Configuración                         | Guardado de símbolo, mantenimiento y su vista de visitante, retorno al administrador, optimización.                                                                        |
| Acceso y almacenamiento               | Entrada directa incluso con el indicador antiguo; los registros sobreviven a recarga. El cierre espera la conexión al login. |
| Consola del navegador                 | Sin excepciones JavaScript ni errores de consola durante el recorrido.                                                                                                     |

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
