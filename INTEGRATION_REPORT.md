# Informe de integración de PrintSmart3D

**Estado: EN CURSO.** Fecha de trabajo: 10 de diciembre de 2026 (America/Bogota).

Este documento registra evidencias de la integración local en `integrado`. Las pruebas y verificaciones pendientes se identifican expresamente; no constituye todavía una declaración de aceptación final.

## 1. Estado inicial del repositorio

- Repositorio local: `C:\Users\camil\Desktop\Prueba_React`.
- Remoto: `https://github.com/montoyayesenia64-creator/Prueba_React.git`.
- Rama activa: `integrado`.
- HEAD inicial: `f3adac437d109e7d64dad7879f43e74591c66721` (`Merge remote-tracking branch 'origin/Camilo' into integrado`).
- Existía un merge pendiente de `origin/Moises`.
- MERGE_HEAD inicial: `b80132f926a4304be765aeadc3af54836c2f7bc0`.
- Cinco archivos conservaban entradas sin resolver en el índice: `package.json`, `package-lock.json`, `src/App.jsx`, `src/index.css`, `src/main.jsx`.
- Los componentes, páginas, hojas CSS del técnico y `public/logo-smartprint.jpeg` figuraban como altas del merge.
- No había archivos nuevos sin seguimiento en el estado inicial.
- Se respetó el merge existente y el trabajo local. No se inició una aplicación nueva ni se abortó el merge.

La auditoría utiliza `git status`, `git branch -a`, `git remote -v`, historial, diferencias del árbol y del índice, archivos no resueltos, `git ls-files -u`, `git merge-base`, `git show` y árboles de las ramas. La evidencia definitiva del fetch y del historial completo se completará al cerrar la integración.

## 2. Protección y recuperación

- Referencia de respaldo: `backup/integrado-before-integration-20261210`.
- Commit respaldado: `f3adac437d109e7d64dad7879f43e74591c66721`.
- Copia local de recuperación: `C:\Users\camil\AppData\Local\Temp\PrintSmart3D-integration-pVbU6N`.
- Se copiaron 505 archivos, incluido el directorio `.git` completo y el estado necesario para recuperar el merge.
- Se verificaron los SHA-256 de los archivos de respaldo.
- El respaldo no debe agregarse a Git ni publicarse. Su ruta se registra únicamente para recuperación local.

La recuperación debe realizarse en una copia aparte, conservando el directorio de trabajo actual; no requiere `reset --hard`, limpieza destructiva ni reescritura de historia.

## 3. Ramas y commits analizados

| Rama | Commit objetivo auditado | Módulos principales | Estado inicial |
| --- | --- | --- | --- |
| `origin/Camilo` | `bdb4fb5ef9db9bb06b3b0ccaec4a87f39b3cc5f9` | Administrador, dashboard, usuarios, materiales, pedidos, reportes, configuración, calculadora, contexto, persistencia, iconos y exportación | Ya incorporada al historial; revisar conservación funcional |
| `origin/Eilin` | `7cbae927cb4f1433d33252463392acccc4c760f8` | Inicio público, catálogo, Navbar, carrito, login y registro | Ya incorporada al historial; revisar conservación funcional |
| `origin/Jade` | `175b9cf1c1dcb744b755889029291632c63f0172` | Portal cliente, catálogo, pedidos, cotización, carrito y configuración | Pendiente de integración de la punta actual |
| `origin/Moises` | `b80132f926a4304be765aeadc3af54836c2f7bc0` | Layout, Navbar, Sidebar, dashboard, impresoras, diagnósticos y mantenimientos | Merge pendiente al comenzar |
| `origin/Yesenia` | `6b2f8a071a24faa6502db93fe5e2815ddc555039` | Layout e inicio operario, pedidos, impresiones, materiales, configuración, cálculo de material y costos | Pendiente de integración de la punta actual |
| `origin/master` | `ab2495f53d383c7af07d50b708f131b65644f044` | Integración anterior de roles, recursos del catálogo/cliente y ajuste de diálogos admin | Pendiente; contiene implementaciones anteriores a varias puntas actuales |

No se debe confundir la presencia de una versión histórica de un módulo con la integración completa de su rama actual.

## 4. Ramas previamente integradas

El estado inicial ya incluía Camilo y Eilin. HEAD era el commit de integración de Camilo y su historial incluía el trabajo público/carrito de Eilin.

La comprobación final debe ejecutar `git merge-base --is-ancestor <commit-objetivo> integrado` para los seis commits de la tabla y registrar el resultado, además de probar sus funcionalidades.

## 5. Estrategia incremental

Orden previsto, sujeto a evidencias nuevas de dependencia:

1. Resolver y validar el merge ya abierto de Moises; finalizarlo mediante commit local.
2. Integrar `origin/master`, conservando sus ancestros y los ajustes útiles sin retroceder los módulos actuales.
3. Integrar la punta actual de Jade.
4. Integrar la punta actual de Yesenia.
5. Completar normalización, compatibilidad de rutas, pruebas funcionales y documentación final.

Master se integra antes de actualizar Jade y Yesenia porque contiene versiones anteriores de estos módulos. No se iniciará otro merge mientras continúe uno pendiente. No se modifica master ni las ramas de los compañeros; no se publica al remoto.

## 6. Conflictos iniciales y criterios de resolución

| Archivo | Conflicto identificado | Criterio de resolución |
| --- | --- | --- |
| `package.json` | Versiones y conjuntos de dependencias de las ramas | Conservar dependencias realmente importadas por todos los módulos; evitar actualizaciones generales |
| `package-lock.json` | Lockfiles divergentes | Regenerar mediante npm a partir del manifiesto válido; comprobar instalación reproducible |
| `src/main.jsx` | Puntos de entrada y estilos diferentes | Una sola raíz de React; preservar importaciones necesarias y aislar estilos por rol |
| `src/App.jsx` | Routers y rutas que se solapan | Un BrowserRouter principal, App único, rutas centralizadas y layouts por rol |
| `src/index.css` | Reglas globales de diseños independientes | Base común mínima y estilos limitados a contenedores de módulo |

Se revisan especialmente las versiones entrantes de `package.json`, `package-lock.json` y `src/main.jsx`, dado que el diagnóstico previo indicaba una selección temporal de `ours`. Esta selección no demuestra que las necesidades del técnico estén satisfechas.

La lista de conflictos resueltos y sus commits se completará tras cada etapa.

## 7. Inventario detallado del operario

Fuente: `origin/Yesenia`, commit `6b2f8a071a24faa6502db93fe5e2815ddc555039`.

La rama no era ancestro del HEAD inicial (`git merge-base --is-ancestor` devolvió 1); su base común era `bb196b2cd026fbcd56ade0b17af509d519846bb8`.

| Archivos originales | Funciones que deben conservarse |
| --- | --- |
| `src/Pages/Operario/Operario.jsx` y `.css` | Layout con Outlet, sidebar plegable, navegación, perfil y centro de notificaciones |
| `src/Pages/InicioOperario/InicioOperario.jsx` y `.css` | Indicadores, trabajos, alertas y solicitudes persistidas de reposición |
| `src/Pages/Pedidos/Pedidos.jsx` y `.css` | Búsqueda, filtros, indicadores, detalle y consumo estimado; acceso a impresiones |
| `src/Pages/Impresiones/Impresiones.jsx` y `.css` | Preparar, asignar equipo, comprobar ocupación, iniciar, monitorear y registrar resultados; calculadoras en modal |
| `src/Pages/Materiales/Materiales.jsx` y `.css` | Consulta de inventario, filtros y solicitudes de reposición |
| `src/Pages/Configuracion/Configuracion.jsx` y `.css` | Perfil, validación de teléfono, nombre en encabezado y preferencias de notificación |
| `src/Pages/Calculos/Calculos.jsx` y `.css` | Navegación entre dos calculadoras |
| `src/Pages/Calculos/CalcularCostos.jsx` y `.css` | Consumo total, costo y stock restante |
| `src/Pages/Calculos/CalculadoraCostos.jsx` y `.css` | Material, energía, mano de obra, gastos, ganancia y precio de venta |
| `src/Hooks/useLocalStorage.js` | Hook reutilizable de lectura/escritura JSON; no utilizado por las páginas en la rama fuente |
| `public/Imagenes/logo.jpeg` | Identidad visual del módulo |

Los archivos de Navbar en Yesenia están vacíos; no deben sustituir el Navbar comercial completo. El CSS de inicio operario depende del CSS de su layout. Se conservará esa dependencia o un equivalente explícito.

## 8. Auditoría especial de master

Master tiene dos bases comunes con el HEAD inicial: `ab5be4c41696d9df0bf5730dbe845fcfcb8ff9a9` y `bfcfab022aa04af25fa856b56485dcaa2d18de83`. Una comparación de tres puntos advierte de múltiples bases; se contrastaron también los árboles finales directamente.

- Sus módulos administrativos de negocio (`Calculator`, `Dashboard`, `Materials`, `Orders`, `Reports`, `Settings`, `Users`, contexto, datos, utilidades, hook y `native.css`) son idénticos a los del HEAD inicial.
- Su administrador es anterior al contrato `user/onLogout` de Camilo: reintroduce una sesión de demostración mediante `printsmart.signedout`. Se debe preservar el contrato actual, incluidos espera, errores y reintento de cierre.
- Su ajuste útil exclusivo de presentación añade `margin: auto` a `.app-dialog`.
- Sus cambios de `/dashboard` a `/administrador` requieren compatibilidad con la ruta final `/admin`.
- Su README, documentación y script de navegador retroceden la documentación posterior sobre eliminación de sesión simulada; se protege la información más reciente y se actualiza a la arquitectura final.
- Su test de dependencias marca una comprobación como TODO y excluye Cliente por Bootstrap. No se adoptará una omisión para ocultar dependencias sin resolver.
- Sus versiones del inicio, Navbar y operario son anteriores a las puntas actuales de Eilin y Yesenia.
- Contiene archivos vacíos de Login, Calculos, Configuracion, Materiales, Pedidos y Tecnico, además de un Navbar duplicado vacío; se preservan las implementaciones completas.
- Contiene recursos de cliente y variantes de imágenes del catálogo. Deben revisarse sin sobrescribir ni eliminar recursos distintos de otras ramas.
- Su `src/js/auth.js` devuelve siempre un cliente fijo y simula protección. Ese comportamiento no constituye autenticación válida y requiere unificación con los contratos existentes, sin inventar credenciales ni backend.

## 9. Archivos creados, modificados, renombrados o eliminados

Pendiente de inventario final con `git diff --name-status` y commits de cada etapa. Este informe es un archivo nuevo solicitado por el usuario.

La normalización debe conservar contenidos distintos ante colisiones `Components/components`, `Pages/pages` y `Hooks/hooks`, usando nombres intermedios si Windows lo requiere. No se eliminarán módulos para compilar. Toda eliminación o sustitución final requiere justificación explícita en este apartado.

## 10. Dependencias

Inventario de rangos de las ramas auditadas; no representa todavía el lockfile final:

| Dependencia | Evidencia |
| --- | --- |
| React / React DOM | `^19.3.1` en las ramas auditadas |
| React Router DOM | `^7.18.7` en Camilo, Eilin, Moises y Yesenia; master usa `^7.18.6` |
| Vite | `^8.3.6` |
| Lucide React | `^1.87.0` en Eilin/Moises; `^1.74.0` en Yesenia/master |
| Chart.js | `^4.6.1`, administrador |
| React Chart.js 2 | `^5.3.1`, administrador |
| jsPDF | `^4.2.1`, exportaciones del administrador |
| Bootstrap | `^5.3.9` en Jade; su impacto debe quedar limitado al portal que lo necesita |
| Bootstrap Icons | Se observaron importaciones en el portal Cliente de master; verificar provisión y aislamiento |

El administrador utiliza estilos propios e iconos SVG locales. No requiere reintroducir Bootstrap global. Las versiones instaladas exactas y `npm ls --depth=0` se registrarán al finalizar.

## 11. Arquitectura final prevista

Una aplicación React, un `main.jsx`, un `App` y un BrowserRouter principal. Cada rol dispone de layout propio y estilos aislados; los contextos compatibles se comparten sin combinar contratos de negocio distintos por coincidencia de nombre.

La arquitectura real de carpetas y los renombramientos se documentarán al terminar. Se prefiere minúscula para directorios y PascalCase para componentes, preservando nombres de rutas y recursos mediante compatibilidad cuando sea necesario.

## 12. Mapa de rutas

Mapa objetivo pendiente de validación completa:

| Ruta | Destino |
| --- | --- |
| `/` | Página pública y catálogo; navegación interna por hash conservada |
| `/login` | Inicio de sesión existente |
| `/registro` | Registro existente |
| `/admin` | Administrador |
| `/admin/materiales`, `/admin/pedidos`, `/admin/calculos`, `/admin/reportes`, `/admin/usuarios`, `/admin/configuracion` | Secciones administrativas; confirmar nombres definitivos |
| `/cliente` | Portal cliente con navegación de sus módulos |
| `/tecnico` | Dashboard técnico |
| `/tecnico/impresoras` | Gestión de impresoras |
| `/tecnico/diagnosticos` | Diagnósticos |
| `/tecnico/mantenimientos` | Mantenimientos |
| `/operario` | Inicio del operario dentro de su layout |
| `/operario/pedidos` | Pedidos |
| `/operario/impresiones` | Impresiones |
| `/operario/materiales` | Materiales |
| `/operario/calculos` | Calculadoras de material y costos |
| `/operario/configuracion` | Perfil y preferencias |

Se deben documentar los alias heredados, compatibilidad de hashes, la protección frontend de rutas y el tratamiento de direcciones inexistentes. El Navbar comercial y carrito deben limitarse al área pública.

## 13. Autenticación, datos y persistencia

Las ramas no incluyen un backend verificable de autenticación. La integración debe preservar los contratos existentes, unificar la sesión y distinguir navegación por rol de autorización real en servidor.

Hallazgos del operario:

- `printsmart_nombre_operario`: nombre en texto, comunicado mediante `printsmart_nombre_actualizado`, `storage` y `focus`.
- `solicitudes_reposicion`: arreglo JSON con `id`, `material`, `descripcion`, `fecha` y `estado`, guardado desde Inicio.
- Pedidos, materiales, impresoras y notificaciones originales contienen datos provisionales ya presentes en la rama fuente.
- El flujo de impresiones usa estado React local; se pierde al desmontar la página. Las solicitudes creadas desde Materiales son estado local separado de las guardadas en Inicio.
- Configuración persiste únicamente el nombre. Correo, teléfono y preferencias no persisten al recargar en la rama original.
- El cambio de contraseña aparece deshabilitado hasta conectar el inicio de sesión.

No se borrará localStorage ni se sustituirán operaciones por mocks. La eventual unificación de entidades requiere comprobar primero equivalencia de campos, unidades, identificadores y significado.

## 14. Validaciones técnicas ejecutadas

Primera etapa de resolución del técnico, antes de finalizar su commit de merge:

| Comprobación | Resultado observado |
| --- | --- |
| `npm ci` | PASS |
| `npm run build` | PASS |
| `npm run lint` | PASS |
| `npm test` | PASS: 9 pruebas |
| Navegador y responsive | PENDIENTE |
| `npm ls --depth=0` final | PENDIENTE |
| Verificación final de conflictos, whitespace, imports y casing | PENDIENTE |

Los resultados anteriores corresponden a la validación comunicada por el agente principal durante esa etapa. No implican que Jade, Yesenia o el estado final hayan sido validados todavía. No se considera suficiente una compilación correcta para declarar el comportamiento funcional.

## 15. Pruebas por módulo y funciones originales

| Módulo | Estado de conservación | Prueba funcional real |
| --- | --- | --- |
| Público y catálogo | Implementación de Eilin presente inicialmente; aislamiento en curso | Pendiente de recorrido en navegador |
| Carrito público | Implementación y persistencia presentes inicialmente | Pendiente de agregar, modificar, recargar y retirar productos |
| Login/registro | Implementaciones presentes; contrato de sesión en revisión | Pendiente de validaciones y navegación por rol |
| Administrador | Negocio y contexto presentes; conservar contrato de Camilo | Pruebas unitarias generales: 9 PASS; recorrido de módulos pendiente |
| Técnico | Merge en resolución; build/lint/pruebas iniciales PASS | Pendiente de navegación, formularios y responsive |
| Cliente | Punta actual pendiente de integración | Pendiente |
| Operario | Inventariado; punta actual pendiente de integración | Pendiente |

No se declaran aprobadas las comprobaciones de consola, solicitudes fallidas, imágenes, formularios, persistencia y diseño hasta ejecutarlas.

## 16. Problemas pendientes

- Finalizar el merge de Moises después de verificar la etapa.
- Integrar master, Jade y Yesenia de forma individual.
- Completar compatibilidad de rutas y autenticación sin sesiones inventadas.
- Resolver dependencias y aislamiento CSS del cliente.
- Normalizar casing y verificar importaciones exactas para Linux.
- Preservar variantes de recursos y comprobar que todos carguen.
- Ejecutar pruebas de navegador de todos los módulos y escenarios responsive.
- Completar inventario de cambios y justificar cualquier eliminación.
- Registrar versiones instaladas, commits y estado final de Git.

## 17. Limitaciones de las pruebas

El entorno auditado es Windows. Una compilación en Linux, un despliegue remoto y servicios externos no disponibles permanecen sin validar hasta que se indique evidencia concreta. La revisión de casing puede detectar riesgos de Linux, pero no equivale a ejecutar allí la aplicación.

Las funcionalidades de autenticación real, autorización de servidor, sincronización de inventario entre dispositivos, correo y otros servicios externos requieren sus sistemas correspondientes. Las limitaciones originales de datos provisionales y persistencia local deben seguir visibles en la documentación.

## 18. Commits y estado final de Git

No se ha completado todavía esta sección. Se registrarán los commits locales semánticos, sus padres y los resultados de ascendencia de cada objetivo.

El informe final debe mostrar ausencia de `MERGE_HEAD`, conflictos, marcadores e imports rotos, además del estado exacto del árbol de trabajo. No se hará push automático ni se reescribirá historia.

## 19. Ejecutar el proyecto

Desde la raíz, con una versión de Node compatible con las dependencias del proyecto:

```powershell
npm.cmd ci
npm.cmd run dev
```

Abrir la dirección que muestre Vite. En sistemas donde `npm` esté disponible directamente, se puede omitir `.cmd`.

```powershell
npm.cmd run build
npm.cmd run preview
npm.cmd run lint
npm.cmd test
npm.cmd ls --depth=0
```

Antes de iniciar otro servidor debe comprobarse si ya existe un Vite de este proyecto. No se finalizarán procesos ajenos.

## 20. Publicación posterior por el usuario

Estos comandos son únicamente una referencia para después de revisar y aceptar el resultado final. No se han ejecutado:

```powershell
git switch integrado
git status
git log --oneline --decorate -10
git push -u origin integrado
```

No se requiere ni se recomienda `--force`. La publicación continúa fuera de la autorización de esta sesión.

### Evidencia de etapa Moises

Merge técnico resuelto y validado antes de continuar. `npm ci`, `npm run build`, `npm run lint`, `npm test` (20/20) y `node scripts/check-integration.mjs` aprobados. Se añadió PostCSS 8.5.32 como dependencia explícita del script de encapsulación, conservando las otras versiones.

Recorrido real `node scripts/integration-smoke.mjs --stage=technical`: PASS. Evidencia local excluida de Git: `.qa/integration-technical/result.json` y capturas. Se comprobaron catálogo/hash/carrusel y carrito (alta, cantidades, mínimo, persistencia, baja), login incorrecto, registro provisional, siete rutas admin en escritorio y móvil, material/pedido/modal/calculadora, aliases y logout; cuatro rutas técnicas en escritorio y móvil, alta de impresora, finalización de diagnóstico y mantenimiento programar/iniciar/cerrar. También guardas de navegación, 404 y conservación de datos al salir. Cero errores JavaScript/consola, solicitudes fallidas, imágenes rotas o desbordamientos en las rutas comprobadas.

Los archivos de perfil `.qa` están excluidos tanto de Git como de ESLint; no son código del proyecto. El respaldo pasó `git fsck --full` sin objetos faltantes ni corruptos (solo árboles colgantes preexistentes).

### Evidencia de etapa master

`origin/master` se incorporó después de comparar sus dos bases comunes y sus versiones anteriores. Se conservaron el login/registro/carrito de Eilin, la arquitectura y contratos de Camilo y el técnico de Moises. Se conservaron los recursos iniciales que master eliminaba. Los módulos Cliente y Operario antiguos quedaron accesibles con la sesión común para validar esta etapa antes de actualizarlos desde sus ramas.

No se instaló Bootstrap: los controles del portal ya tenían estilos propios; se sustituyeron exclusivamente sus iconos por SVG locales con licencia MIT de Jade. Sus imágenes se resolvieron con `import.meta.glob` para que también funcionen al compilar. Se retiró el acceso forzado de demostración y el cierre global de sessionStorage.

Validaciones: npm ci, build, lint, 20 pruebas unitarias, nombres exactos de importaciones, git diff --check y recorrido --stage=master aprobados. La revisión visual descubrió un menú técnico móvil que tapaba el contenido y una precedencia incorrecta del CSS base administrativo: se corrigieron y se repitió el recorrido master con resultado PASS y capturas renovadas. El Operario antiguo mantiene limitaciones visuales que se revisarán con Yesenia actual. Evidencias: `.qa/integration-master/`.

### Evidencia de etapa Jade

Se resolvieron conflictos de manifiestos/lockfile, entrada, Cliente.jsx, Cliente.css e iconos por secciones, conservando los cambios nuevos de Jade y las correcciones ya validadas de master. No se agregó Bootstrap; los controles necesarios tienen CSS local. No se cambió el correo de identidad al editar correo de contacto, para conservar los namespaces de pedidos existentes. Los datos corruptos permanecen intactos y se bloquea su sobrescritura. El cambio de contraseña informa que depende de backend.

npm ci/build/lint, 20 pruebas y verificación de imports/dependencias/ciclos/capitalización aprobados. Navegador --stage=client PASS: seis secciones cliente, edición y recarga de perfil, catálogo con dos unidades, STL real, envío, efectivo contra entrega, confirmación persistida, detalle, avance local explícito, cancelación y recarga; logout conserva pedido y carrito. También se repitieron las pruebas públicas/administrativas/técnicas. Se probaron /#/cliente, 404 interno y hash malformado sin caída. Evidencia `.qa/integration-client/` sin errores de consola/JavaScript, recursos fallidos ni overflow en las rutas comprobadas.
