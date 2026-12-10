# PrintSmart 3D: análisis y presentación para el cliente

**Rama analizada:** `Integrado`  
**Versión revisada:** `6c0fb50ab6b0ea58d7e284910b3a235ec65df4d2`  
**Fecha del análisis:** 10 de diciembre de 2026  
**Propósito:** explicar el proyecto en lenguaje de negocio, preparar su demostración y responder preguntas del cliente con base en el alcance implementado.

Este documento se basa exclusivamente en el código presente en `Integrado`. Las propuestas de evolución se identifican como trabajo futuro. La revisión no modifica la lógica de la aplicación.

## 1. Cómo presentaría el proyecto en una reunión

> PrintSmart 3D es una aplicación web pensada para organizar la atención de clientes y el trabajo de un negocio de impresión 3D. Reúne una vitrina de productos y espacios para cuatro perfiles: cliente, administrador, operario y técnico.
>
> El cliente puede explorar productos y probar el registro de un pedido personalizado. El administrador puede gestionar materiales, estimar costos, crear pedidos y controlar sus aprobaciones. El operario puede recorrer la preparación y el seguimiento de una impresión. El técnico puede registrar equipos, diagnosticar fallas y organizar mantenimientos.
>
> La entrega actual es un prototipo funcional que permite revisar pantallas, formularios y varias reglas del proceso. Los datos se guardan principalmente en el navegador y algunas operaciones solo duran mientras la pantalla está abierta. Las áreas ya conviven en una misma aplicación, pero aún hace falta conectar sus datos para que un pedido recorra automáticamente todo el negocio.
>
> Esta versión sirve para validar cómo debería trabajar la empresa antes de completar los servicios centrales, las cuentas reales, los pagos y las conexiones que se acuerden para la operación.

**Mensaje principal para la reunión:** el proyecto permite demostrar y validar una propuesta de gestión de impresión 3D. Su estado actual corresponde a una demostración local con integración parcial de datos.

## 2. Qué necesidad del negocio busca atender

El proyecto aborda tareas que habitualmente se reparten entre conversaciones, archivos y registros separados: recibir solicitudes, estimar precios, revisar materiales, organizar trabajos y atender fallas de los equipos.

| Necesidad | Qué aporta el proyecto | Beneficio esperado al completar su operación |
| --- | --- | --- |
| Mostrar productos y servicios | Página pública con imágenes, catálogo y carrito. | Facilitar que una persona conozca la oferta y prepare su solicitud. |
| Organizar solicitudes | Formularios y pantallas para consultar pedidos y sus estados. | Reducir consultas dispersas y aclarar el estado de cada trabajo. |
| Estimar costos | Calculadoras de materiales y precio, con cotización administrativa descargable. | Dar una base explícita para revisar el precio de fabricación. |
| Revisar insumos | Inventario administrativo con existencias, precios, reposición y caducidad. | Detectar faltantes antes de comprometer un trabajo. |
| Ordenar producción | Pantallas de preparación, asignación, avance y resultado. | Hacer visibles las responsabilidades y etapas del trabajo. |
| Cuidar los equipos | Registro de impresoras, diagnósticos y mantenimientos. | Conservar antecedentes y organizar las intervenciones técnicas. |

Estos son beneficios previstos del diseño. No se midieron reducciones de costos, tiempos, fallas ni incrementos de ventas durante este análisis.

## 3. Qué puede hacer cada perfil

### Visitante: conocer la oferta

Puede recorrer las secciones de presentación, catálogo, empresa y contacto; ver fotografías y precios; agregar productos al carrito; modificar cantidades y eliminar productos. El carrito se conserva en ese navegador.

**Límite actual:** “Continuar compra” y “Solicitar cotización” conducen al inicio de sesión. El carrito público no se transfiere automáticamente al formulario de pedidos del portal cliente. La sección de contacto no envía una solicitud por correo ni abre un servicio de atención conectado.

### Cliente: preparar y consultar un pedido

Dispone de inicio, catálogo con búsqueda y filtros, formulario de pedido, historial, seguimiento y configuración del perfil. Puede escoger material, color, cantidad y relleno, añadir notas, seleccionar una referencia PNG, JPG o STL, completar datos de entrega y elegir un método de pago. Al confirmar, se genera un identificador y se registra el pedido localmente.

Puede consultar el detalle, simular el avance de sus pedidos abiertos y cancelarlos conservándolos en el historial.

**Límites actuales:** el pedido no se envía al administrador ni al operario; la selección de pago no cobra dinero; el seguimiento no recibe avances de producción. Del archivo de referencia se guarda el nombre, sin conservar su contenido ni subirlo a un servidor. Algunas tarjetas, notificaciones e historiales muestran datos de ejemplo.

### Administrador: controlar materiales y trabajos

Puede registrar y editar materiales, precios, proveedores, existencias, unidades y caducidad; consultar alertas; cotizar desde un STL; crear pedidos; aprobar revisiones; iniciar producción y completar trabajos. También dispone de registros locales de usuarios, historial, ajustes y descargas de documentos.

**Conexión que sí existe:** sus pantallas comparten materiales, pedidos y otros registros administrativos. Al iniciar la producción de un pedido, se comprueban las existencias y se descuenta el consumo estimado dentro de ese módulo.

**Límites actuales:** aprobar una revisión técnica desde administración no crea un diagnóstico en el área del técnico. Iniciar producción cambia registros locales y no acciona una impresora. Los informes financieros utilizan una serie de demostración; no consolidan automáticamente todas las operaciones de la aplicación.

### Operario: recorrer la ejecución de una impresión

Puede consultar pedidos y materiales de ejemplo, preparar un trabajo, asignar una impresora, iniciar el proceso en pantalla, actualizar manualmente su porcentaje y registrar el resultado. La asignación comprueba si el equipo ya está ocupado dentro de su propia lista de trabajos. Para finalizar, exige llegar al 100 % e indicar un resultado.

Incluye calculadoras de consumo de material y de precio de venta, y formularios para solicitar reposición.

**Límites actuales:** sus pedidos, materiales e impresoras son listas independientes de las otras áreas. El avance de impresiones es temporal y se pierde al salir de la pantalla o recargar. Las solicitudes de reposición creadas desde Inicio se conservan localmente; las creadas desde Materiales son temporales y no forman una lista común con las anteriores. Las calculadoras no descuentan inventario.

### Técnico: administrar equipos y mantenimientos

Puede registrar, editar y dar de baja impresoras; registrar fallas y diagnósticos; programar mantenimientos preventivos y correctivos; iniciar intervenciones; documentar actividades y cerrar con una prueba de funcionamiento. Cuenta con búsquedas, filtros, historial e indicadores de sus registros técnicos.

**Conexión que sí existe:** impresoras, diagnósticos y mantenimientos comparten sus registros locales. Un diagnóstico puede dejar una impresora fuera de servicio. Al cerrar un mantenimiento con una prueba aprobada, el equipo puede volver a estar disponible si no queda otra falla correctiva pendiente.

**Límites actuales:** esa disponibilidad no está conectada a la lista de impresoras del operario. Los registros permanecen en el navegador y no representan lecturas automáticas de equipos físicos.

## 4. Cómo funciona el proceso que se puede demostrar

### Recorrido administrativo implementado

1. Registrar o revisar un material, su precio y sus existencias.
2. Abrir la calculadora y cargar un STL válido o utilizar el modelo de referencia.
3. Ajustar material, relleno, altura de capa, mano de obra y recargo.
4. Descargar la cotización en PDF o crear un pedido con esos valores.
5. Completar los datos del cliente y pasar el pedido por sus revisiones.
6. Aprobar el inicio de producción: el sistema comprueba el material y descuenta el consumo estimado. Si no alcanza, impide ese inicio y muestra un aviso.
7. Completar el trabajo y consultar los cambios en pedidos, materiales e historial.

Los estados administrativos siguen este orden:

```text
Pendiente técnico → Pendiente finanzas → En producción → Completado
```

Los pedidos pendientes pueden rechazarse antes de entrar en producción. El flujo administrativo no ofrece un rechazo posterior al inicio de producción.

### Recorridos independientes de cliente, operario y técnico

El cliente confirma un pedido local y puede probar sus etapas de recibido, imprimiendo, listo y entregado. El operario recorre su propia lista de trabajos. El técnico vincula diagnósticos y mantenimientos con sus equipos registrados.

Estos recorridos permiten mostrar las funciones de cada área, pero actualmente no constituyen un único pedido compartido de principio a fin.

### Proceso completo propuesto para una siguiente etapa

El objetivo a implementar sería que una solicitud del cliente llegue a administración, reciba aprobación y cotización, se asigne a producción y actualice el seguimiento del cliente. Ese proceso también debería consultar la disponibilidad técnica de la impresora y el inventario común. Es trabajo futuro que requiere acordar reglas y conectar datos.

## 5. Dónde se guardan los datos y qué significa “integrado”

En esta rama, “integrado” significa que los módulos están reunidos en una sola aplicación, con navegación y sesión comunes y acceso a pantallas según el rol. El grado de conexión de datos es distinto en cada área:

| Área o información | Comportamiento actual |
| --- | --- |
| Carrito público | Se conserva en el almacenamiento del navegador; es independiente del pedido del portal cliente. |
| Administración | Materiales, pedidos, usuarios, configuración e historial comparten estado y almacenamiento local dentro del módulo. |
| Portal cliente | Perfil y pedidos se guardan localmente bajo una clave asociada al correo de la sesión de prueba. Esto no equivale a aislamiento seguro en un servidor. |
| Área técnica | Impresoras, diagnósticos y mantenimientos comparten almacenamiento local propio. |
| Impresiones del operario | Cambios temporales mientras permanece abierta la pantalla. |
| Reposición del operario | Persistencia local desde Inicio; estado temporal separado desde Materiales. |
| Archivos STL y referencias | Se utilizan en memoria durante su selección o análisis. No existe un repositorio permanente de archivos. |

No existe un servidor de aplicación conectado ni una base de datos central compartida entre dispositivos. Cambiar de navegador, computador, dirección del sitio o puerto puede mostrar otro conjunto de datos. Borrar los datos del sitio puede eliminar los registros locales; actualmente no hay un respaldo central ni una restauración completa implementados.

Cerrar sesión conserva el carrito y los registros guardados. Este comportamiento facilita la demostración, pero guardar información en el navegador no sustituye los permisos y la protección de una aplicación en producción. Algunas vistas técnicas vuelven a leer los datos locales al recuperar el foco o recibir eventos de almacenamiento; eso no proporciona sincronización empresarial ni control de cambios simultáneos.

## 6. Cómo explicar los precios, reportes y documentos

### Los precios son estimaciones y hoy existen reglas distintas

| Área | Base del cálculo | Alcance y limitación |
| --- | --- | --- |
| Cliente | Precio de catálogo o tarifa de referencia según material, relleno y cantidad; añade un 19 % identificado como IVA. | No analiza la geometría del STL. Ese porcentaje es una regla fija del prototipo, cuya aplicación comercial debe confirmarse. |
| Administrador | Volumen del STL, densidad estimada, relleno, capa, tiempo estimado y costos de material, máquina, electricidad y mano de obra, más un recargo. | No incluye impuestos, soportes, desperdicio ni envío; utiliza tarifas y supuestos de referencia. |
| Operario | Valores ingresados para estimar consumo, costo de material o precio con energía, trabajo y otros gastos. | Son herramientas separadas; no generan una cotización común ni modifican el inventario. |

En el portal cliente, al cambiar material, relleno o cantidad de un producto seleccionado del catálogo, se descarta el precio fijo y se aplica la fórmula de referencia. No se conserva necesariamente el precio unitario del producto. Este comportamiento debe revisarse al unificar las reglas comerciales.

La cotización administrativa sigue esta estructura:

```text
Costo base = material + uso de máquina + electricidad + mano de obra
Precio estimado = costo base + recargo sobre ese costo
```

El porcentaje llamado “margen” en algunas pantallas representa un recargo sobre el costo. Por ejemplo, con un costo de 100 y un recargo del 25 %, el precio sería 125; no representa un margen del 25 % sobre la venta.

La lectura administrativa admite STL ASCII y binario y supone coordenadas en milímetros y una malla cerrada con caras bien orientadas. No sustituye la revisión en un programa de preparación de impresión o laminador. Antes de fabricar se deben validar el modelo, los tiempos y las tarifas reales.

**Decisión pendiente de negocio:** unificar las fórmulas y definir cuándo una cifra es orientativa, quién aprueba el precio final y cómo se aplican impuestos, envíos, desperdicios y anticipos. Hoy no se puede prometer que todos los módulos calculen el mismo precio.

### Los indicadores combinan cálculos locales y ejemplos

El inventario y sus alertas se calculan a partir de registros locales. El panel administrativo combina bases históricas de ejemplo con cambios realizados en la demostración. Sus selectores de días no consultan un historial real de transacciones.

Los informes financieros trabajan con una serie fija de julio a octubre de 2023; sus filtros, sumas y exportaciones sí utilizan esas filas, pero no se alimentan automáticamente de los nuevos pedidos. ROI, eficiencia, telemetría y varios medidores son ilustrativos. No deben presentarse como resultados actuales de la empresa.

### Documentos que sí pueden descargarse

- Cotizaciones y consultas administrativas en PDF.
- Materiales y pedidos administrativos en CSV.
- Informes en XML compatible con Excel. No se genera un archivo `.xlsx`.

Estas descargas no constituyen por sí mismas una factura electrónica ni un sistema contable.

## 7. Preguntas que podría hacer el cliente y respuestas sugeridas

### 1. ¿Qué es exactamente lo que me están entregando?

“Una aplicación web de demostración con vitrina comercial y áreas para cliente, administrador, operario y técnico. Permite validar pantallas y varias reglas del negocio. Todavía falta conectar los servicios y datos necesarios para una operación real compartida.”

### 2. ¿Qué significa que el proyecto ya esté integrado?

“Los perfiles conviven en una sola aplicación y comparten el mecanismo local de acceso. Administración comparte sus propios registros y el área técnica conecta sus equipos con diagnósticos y mantenimientos. El intercambio de pedidos e inventario entre todas las áreas sigue pendiente.”

### 3. ¿Ya puedo recibir ventas y cobrar dinero?

“Podemos demostrar la selección de productos y el registro local de un pedido. La pantalla permite elegir un método de pago, pero no cobra, verifica transferencias ni registra una transacción bancaria real.”

### 4. ¿El carrito público se convierte en un pedido al iniciar sesión?

“Actualmente el carrito conserva sus productos y lleva al acceso. El portal cliente tiene su propio catálogo y formulario; la transferencia automática del carrito a ese pedido debe implementarse.”

### 5. ¿El pedido del cliente aparece automáticamente al administrador y al operario?

“Todavía no. Cada área conserva sus propios registros. La siguiente etapa debe crear un pedido común para que todos los participantes consulten y actualicen el mismo trabajo.”

### 6. ¿Puedo adjuntar mi diseño y recuperarlo después?

“En el portal cliente puedes seleccionar PNG, JPG o STL como referencia. La pantalla valida la extensión y admite hasta 500 MB, pero del archivo solo conserva el nombre en el pedido. Guardarlo y recuperarlo después requiere almacenamiento permanente. Ese límite de tamaño tampoco garantiza el rendimiento con archivos grandes.”

### 7. ¿El precio que muestra la aplicación es definitivo?

“Es orientativo. El cliente utiliza tarifas de ejemplo y el administrador dispone de una estimación más técnica desde STL. Antes de comprometer un precio debemos unificar esas reglas y validarlas con los costos y condiciones reales del negocio.”

### 8. ¿La cotización incluye impuestos y transporte?

"El resumen del cliente añade un 19 % identificado como IVA y muestra ‘Envío Gratis’ como texto fijo, sin calcular transporte ni conectarse a logística. La calculadora administrativa no incluye impuestos ni transporte. Debemos acordar una regla comercial común antes de utilizar esos valores para ventas reales."

### 9. ¿El inventario se descuenta automáticamente?

“Sí, dentro del módulo administrativo, al aprobar el inicio de producción. Se comprueba el stock y se descuenta el consumo estimado. Ese movimiento aún no actualiza el inventario independiente del operario ni se coordina desde un servidor.”

### 10. ¿Qué sucede cuando no hay material suficiente?

“El inicio administrativo de producción queda bloqueado y se informa el faltante. Hay que ajustar o reponer el material antes de volver a intentarlo. Esto no genera por sí solo una compra al proveedor.”

### 11. ¿La aplicación pone a imprimir una máquina?

“Actualmente los botones registran cambios de estado en pantalla. El envío del archivo, el código de fabricación y las órdenes al equipo requieren una conexión adicional con las impresoras o con su software de control.”

### 12. ¿Puedo ver el avance o una cámara en tiempo real?

“El seguimiento actual es de demostración: el cliente simula etapas y el operario actualiza manualmente el porcentaje. No hay telemetría ni cámara conectadas, aunque la interfaz muestre elementos que representan esas posibilidades.”

### 13. ¿Puedo cancelar un pedido?

“En el portal cliente se puede cancelar un pedido abierto y conservarlo en el historial. En administración se pueden rechazar pedidos antes de producir. Las reglas de cancelación en fabricación, anticipos y devoluciones deben definirse e implementarse; no hay un proceso de reembolso conectado.”

### 14. ¿Se evita asignar una impresora ocupada o averiada?

“El operario comprueba ocupación dentro de su propia lista de trabajos. Las fallas y los mantenimientos se registran en el área técnica con otra lista de equipos. Falta conectar esas dos fuentes para controlar una disponibilidad común.”

### 15. ¿Qué ocurre cuando una impresora necesita reparación?

“El técnico puede registrar la falla y finalizar el diagnóstico indicando que necesita mantenimiento. Eso puede dejar el equipo fuera de servicio y permitir programar un correctivo. El estado se conserva en los registros locales del área técnica.”

### 16. ¿Después de una reparación vuelve a estar disponible?

“El mantenimiento se cierra documentando actividades y una prueba. Si la prueba se aprueba y no quedan otras fallas correctivas pendientes, el equipo vuelve a disponible en el área técnica. Si falla, permanece fuera de servicio.”

### 17. ¿Dar de baja una impresora elimina sus antecedentes?

“La baja conserva el registro y marca el equipo como inactivo. Se impide si tiene un mantenimiento abierto. Esa información sigue dependiendo del almacenamiento local de este prototipo.”

### 18. ¿Solicitar material avisa al administrador o crea una compra?

“Actualmente registra una solicitud dentro del módulo del operario. Desde Inicio se guarda localmente; desde Materiales solo dura mientras está abierta esa pantalla. No se envía una notificación externa ni se crea una orden de compra.”

### 19. ¿Mis datos estarán disponibles desde otro computador?

“Todavía no. Los registros se guardan en el navegador donde se usa la demostración. Para consultarlos desde varios equipos se necesita un servicio central con base de datos y control de acceso.”

### 20. ¿Qué se conserva cuando cierro sesión o recargo?

“Cerrar sesión conserva el carrito y los registros guardados de administración, cliente y técnico. Al recargar se pueden recuperar en el mismo navegador y dirección. Los avances de impresión del operario y otras preferencias temporales pueden perderse; aún no todo tiene la misma persistencia.”

### 21. ¿Qué pasa si se borra el navegador o falla el computador?

“Actualmente no hay una copia central de los registros. Las descargas permiten conservar ciertos documentos y listas, pero no equivalen a una copia completa que pueda restaurarse dentro del sistema. El respaldo y la recuperación son parte del trabajo pendiente.”

### 22. ¿Registrar un cliente o crear un usuario le da acceso real?

“El registro público valida los campos, pero no crea una cuenta utilizable. Administración guarda registros locales de usuarios. El acceso actual utiliza cuatro cuentas provisionales; crear cuentas, recuperar contraseñas y administrar permisos reales requiere un servicio de autenticación.”

### 23. ¿Los roles, la verificación en dos pasos y la lista de IP ya protegen la operación?

“Los roles orientan la navegación de esta demostración. Las opciones de segundo factor y lista de IP son preferencias de interfaz; no aplican esos controles. La protección real de los datos y operaciones debe implementarse en el servidor.”

### 24. ¿Se envían confirmaciones por correo o WhatsApp?

“Actualmente hay avisos dentro de las pantallas y notificaciones de ejemplo. No hay un servicio conectado para enviar correos o mensajes de WhatsApp. Podemos definir qué eventos deben avisarse y por qué canal.”

### 25. ¿Los reportes ya muestran la rentabilidad de mi empresa?

“Muestran cálculos sobre datos locales y una serie histórica de demostración. Todavía no consolidan ventas, gastos y producción reales. Para tomar decisiones con ellos debemos conectar las operaciones y acordar cómo se calcula cada indicador.”

### 26. ¿Puedo descargar información y facturar?

“Puedes descargar PDF, CSV e informes XML que Excel puede abrir. No hay un sistema de facturación electrónica implementado. Si se requiere, debemos definir e integrar ese proceso por separado.”

### 27. ¿Cambiar la moneda convierte los precios? ¿Cambiar el idioma traduce las pantallas?

“La moneda cambia la denominación y el símbolo, sin aplicar un tipo de cambio. La preferencia regional modifica formatos de números y fechas; los textos continúan en español.”

### 28. ¿Funciona en celular y cuántas personas pueden usarlo al tiempo?

“Existen estilos para adaptar las pantallas a distintos tamaños, pero en esta revisión no se repitió una prueba visual por dispositivo. Tampoco hay una capacidad de usuarios simultáneos medida. El uso empresarial desde varios equipos requiere completar los servicios compartidos y sus pruebas.”

### 29. ¿Puede publicarse para empezar a operar inmediatamente?

“La aplicación compila para su publicación como sitio web. Publicarla permitiría mostrar la demostración, pero la operación con pedidos reales requiere completar cuentas, datos compartidos, permisos, archivos y reglas del proceso. También debe verificarse la configuración del alojamiento para abrir directamente sus distintas rutas.”

### 30. ¿Cuánto costaría y cuánto tardaría completar el sistema?

“El repositorio no permite dar una cifra responsable sin definir el alcance. Primero debemos acordar qué se necesita para la primera operación real, qué servicios se integrarán y cómo se aceptará cada entrega. Con esas decisiones se puede preparar una estimación de esfuerzo, plazo y costos de operación.”

## 8. Propuesta para continuar y preguntas que deben resolverse

Las siguientes son recomendaciones del análisis, no funciones incluidas en esta entrega ni compromisos de plazo.

| Prioridad propuesta | Trabajo | Resultado que debería poder comprobar el cliente |
| --- | --- | --- |
| 1 | Acordar reglas comunes de pedido, cotización, estados, cancelación, unidades e inventario. | El mismo trabajo tiene un identificador y reglas coherentes en todas las áreas. |
| 2 | Implementar cuentas reales, permisos en servidor, base de datos central y almacenamiento de archivos. | Cada usuario accede a sus datos autorizados desde otro equipo y recupera los archivos de sus pedidos. |
| 3 | Conectar cliente, administración, operario y técnico; coordinar stock y disponibilidad de equipos. | Un pedido real atraviesa las áreas sin volver a digitarlo; los cambios simultáneos no duplican consumos ni asignaciones. |
| 4 | Integrar, según alcance aprobado, pagos o verificación de abonos, avisos y entrega. | Se registran confirmaciones reales y se informa al cliente por los canales acordados. |
| 5 | Implementar respaldo, recuperación, historial verificable e indicadores con datos reales. | Puede recuperarse información y comprobar de dónde sale cada cifra. |
| 6 | Verificar el proceso completo, accesibilidad, móviles, rendimiento y capacidad antes del lanzamiento. | La entrega supera criterios de aceptación acordados sobre el entorno donde operará. |

La conexión directa a impresoras y cámaras puede evaluarse según los equipos disponibles; no es necesaria si el alcance acordado consiste en registrar avances manuales por parte del operario.

Antes de cotizar esa evolución conviene resolver con el cliente:

- ¿Qué tipos de trabajo se venderán primero: catálogo, personalizados o ambos?
- ¿Quién revisa el modelo, quién aprueba el precio y quién autoriza producir?
- ¿Qué fórmula y tarifas se consideran oficiales? ¿Qué conceptos incluye el precio?
- ¿En qué momento se reserva y descuenta material? ¿Cómo se registran fallos y desperdicios?
- ¿Qué anticipos, cancelaciones y devoluciones admite el negocio?
- ¿El avance lo registrará una persona o se necesita obtenerlo de las máquinas?
- ¿Qué equipos, sedes y cantidad de usuarios deben compartir los datos?
- ¿Qué pagos, avisos y entregas son indispensables para la primera puesta en operación?

## 9. Recorrido sugerido para presentar la demostración

1. **Presentar el propósito:** explicar el negocio que se quiere organizar y aclarar que se mostrará un prototipo local.
2. **Mostrar la vitrina:** recorrer catálogo y carrito; indicar que el paso automático del carrito al pedido está pendiente.
3. **Mostrar al cliente:** registrar un pedido de prueba, consultar su detalle y señalar explícitamente el pago y avance simulados.
4. **Mostrar administración con otro registro de prueba:** cotizar, crear el pedido, aprobar revisiones y comprobar el descuento de material. Aclarar que este pedido no llegó desde el portal cliente.
5. **Mostrar al operario:** preparar y asignar un trabajo de su lista, actualizar el avance y explicar el carácter temporal de los cambios.
6. **Mostrar al técnico:** registrar una falla, programar el mantenimiento y explicar la prueba de cierre y el estado del equipo.
7. **Revisar el alcance siguiente:** recoger las decisiones de negocio y acordar qué tendría que ocurrir en un proceso compartido para considerar aceptada la siguiente entrega.

Durante la presentación, conviene acompañar cada promesa con una acción comprobable en pantalla e identificar los ejemplos. Los ahorros, el rendimiento y la capacidad de operación deberán medirse cuando exista un proceso conectado y representativo del negocio.

## 10. Evidencia y alcance de esta revisión

Se revisaron el código de rutas y sesión, la zona pública, los cuatro perfiles, la persistencia, las reglas de cotización y los documentos existentes. No se consultaron otras ramas para describir el producto. Las afirmaciones de este documento corresponden a la versión indicada al inicio.

### Comprobaciones ejecutadas el 10 de diciembre de 2026

| Comprobación | Resultado observado |
| --- | --- |
| `npm.cmd test` | 20 pruebas aprobadas: cálculos y STL, exportación CSV, dependencias, persistencia y sesión. |
| `npm.cmd run lint` | Finalizó sin errores. |
| `node scripts/check-integration.mjs` | Aprobado: 125 importaciones y 64 recursos con nombres exactos; dependencias declaradas, sin ciclos, colisiones ni conflictos; un router y una entrada. |
| `npm.cmd run build` | Compilación correcta. Emitió una advertencia por archivos JavaScript generados de más de 500 kB. Conviene evaluar su carga y optimización antes del lanzamiento. |

Estas comprobaciones respaldan aspectos del código y su compilación. Durante este análisis no se ejecutó un recorrido nuevo en navegador, un despliegue, pruebas de carga, una auditoría de seguridad ni operaciones con pagos o impresoras reales. Los registros de verificación anteriores del repositorio son antecedentes y no se presentan como pruebas nuevas de esta revisión.

### Fuentes dentro de la rama

| Tema | Archivos consultados |
| --- | --- |
| Rutas, áreas y alcance del estado administrativo | [App.jsx](../src/App.jsx), [AppProvider.jsx](../src/context/AppProvider.jsx). |
| Acceso provisional y registro | [Login.jsx](../src/pages/login/Login.jsx), [Registro.jsx](../src/pages/registro/Registro.jsx), [session.js](../src/utils/session.js). |
| Página pública y continuidad del carrito | [Inicio.jsx](../src/pages/inicio/Inicio.jsx), [Carrito.jsx](../src/components/carrito/Carrito.jsx). |
| Pedido cliente, cálculo, archivos, pago y seguimiento | [Cliente.jsx](../src/pages/cliente/Cliente.jsx), especialmente `usePedidoForm`, `avanzarEstado` y `cancelarPedido`. |
| Inventario, aprobaciones y consumo administrativo | [Materials.jsx](../src/pages/Materials.jsx), [Orders.jsx](../src/pages/Orders.jsx), [NewJobForm.jsx](../src/components/NewJobForm.jsx). |
| STL y estimación administrativa | [Calculator.jsx](../src/pages/Calculator.jsx), [calculator.js](../src/utils/calculator.js). |
| Indicadores y exportaciones | [Dashboard.jsx](../src/pages/Dashboard.jsx), [Reports.jsx](../src/pages/Reports.jsx), [initialData.js](../src/data/initialData.js), [export.js](../src/utils/export.js). |
| Usuarios y preferencias | [Users.jsx](../src/pages/Users.jsx), [Settings.jsx](../src/pages/Settings.jsx). |
| Operación y reposición | [Impresiones.jsx](../src/pages/impresiones/Impresiones.jsx), [Pedidos.jsx](../src/pages/pedidos/Pedidos.jsx), [Materiales.jsx](../src/pages/materiales/Materiales.jsx), [InicioOperario.jsx](../src/pages/iniciooperario/InicioOperario.jsx). |
| Calculadoras y perfil del operario | [CalcularCostos.jsx](../src/pages/calculos/CalcularCostos.jsx), [CalculadoraCostos.jsx](../src/pages/calculos/CalculadoraCostos.jsx), [Configuracion.jsx](../src/pages/configuracion/Configuracion.jsx). |
| Reglas técnicas de equipos e intervenciones | [Impresoras.jsx](../src/pages/tecnico/Impresoras.jsx), [Diagnosticos.jsx](../src/pages/tecnico/Diagnosticos.jsx), [Mantenimientos.jsx](../src/pages/tecnico/Mantenimientos.jsx), [Dashboard técnico](../src/pages/tecnico/Dashboard.jsx). |
| Persistencia local | [usePersistentState.js](../src/hooks/usePersistentState.js), [persistence.js](../src/utils/persistence.js). |
| Contexto y documentación complementaria | [README](../README.md), [Arquitectura](ARQUITECTURA.md), [Guía del código](CODIGO.md), [Verificación histórica](VERIFICACION.md), [Informe de integración](../INTEGRATION_REPORT.md). |
