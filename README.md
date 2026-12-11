# PrintSmart 3D

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?logo=javascript&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22.13+-339933?logo=node.js&logoColor=white)
![Estado](https://img.shields.io/badge/Estado-En_desarrollo-orange)

## Descripción del proyecto

PrintSmart 3D es una aplicación web orientada a la gestión de
servicios de impresión 3D, desarrollada con React, JavaScript
(JSX) y Vite.

El proyecto integra una página pública y diferentes módulos
operativos, organizados según los roles de usuario, dentro de
una misma aplicación.

Su objetivo es centralizar los procesos administrativos,
comerciales, técnicos y operativos relacionados con los
servicios de impresión 3D.

## Módulos del sistema

| Módulo | Propósito |
|---|---|
| Página pública | Presentación de la empresa y sus servicios. |
| Administrador | Gestión y supervisión general del sistema. |
| Cliente | Consulta y gestión de solicitudes de servicios. |
| Técnico | Gestión de procesos técnicos de impresión 3D. |
| Operario | Gestión y seguimiento de actividades operativas. |

El módulo administrador utiliza exclusivamente pesos colombianos (COP),
con formato `es-CO` incluso al cambiar la preferencia regional.
La calculadora convierte sus referencias USD de máquina y electricidad a COP con una tasa fija
de **1 USD = 3.530,93 COP**, fechada el **11 de diciembre de 2026** y verificada
en la [Superintendencia Financiera](https://www.superfinanciera.gov.co/CargaDriver/).
También se convierten una sola vez los precios de materiales marcados USD
o reconocidos exactamente como semillas antiguas. Los precios ya en COP,
los pedidos anteriores y los otros perfiles no se reconvierten.
El formato está en `src/utils/adminCurrency.js`; la conversión y su tasa,
en `src/utils/adminPricing.js`. La tasa no se actualiza automáticamente.

La mano de obra administrativa se estima por lote según cantidad, peso por pieza,
material, capa y tiempo de máquina. Usa una tarifa inicial editable de
12.000 COP/h y separa preparación, acabado y supervisión activa.
El modelo está en `src/utils/adminLabor.js`: sus coeficientes son ilustrativos
y configurables; no representan tiempos medidos ni tarifas de mercado.

## Tecnologías utilizadas

| Tecnología | Versión principal | Propósito |
|---|---|---|
| React | 19 | Desarrollo de interfaces de usuario. |
| JavaScript | ES6+ | Lógica y comportamiento de la aplicación. |
| JSX | — | Estructura de componentes React. |
| HTML5 | — | Estructura semántica. |
| CSS3 | — | Diseño y estilos visuales. |
| Vite | 8 | Entorno de desarrollo y compilación. |
| React Router DOM | 7 | Navegación y gestión de rutas. |
| Chart.js | 4 | Visualización de datos y gráficos. |
| React Chart.js 2 | 5 | Integración de gráficos con React. |
| Lucide React | — | Iconografía de la interfaz. |
| jsPDF | 4 | Generación de documentos PDF. |
| ESLint | 10 | Análisis estático del código. |
| Git y GitHub | — | Control de versiones y trabajo colaborativo. |

## Requisitos previos

Antes de instalar y ejecutar el proyecto, asegúrese de
tener instaladas las siguientes herramientas:

- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/):
  versión 22.13.0 o superior dentro de la rama 22,
  o versión 24 LTS.
- npm.
- Un navegador web actualizado.
- Editor de código, preferiblemente Visual Studio Code.

Para verificar las herramientas instaladas:

```bash
git --version
node --version
npm --version
```

## Instalación y configuración

### 1. Clonar el repositorio

```bash
git clone https://github.com/montoyayesenia64-creator/Prueba_React.git
```

### 2. Acceder al directorio del proyecto

```bash
cd Prueba_React
```

### 3. Verificar el estado del repositorio

```bash
git fetch --prune
git status
git branch -a
```

### 4. Instalar las dependencias

```bash
npm ci
```

Se utiliza `npm ci` para garantizar una instalación
reproducible de las dependencias registradas en el archivo
`package-lock.json`.

## Validación del proyecto

Antes de integrar cambios o generar una compilación,
se deben ejecutar las siguientes verificaciones.

### Análisis estático del código

```bash
npm run lint
```

### Ejecución de pruebas automatizadas

```bash
npm test
```

### Compilación de producción

```bash
npm run build
```

Todas las verificaciones deben finalizar correctamente
antes de aprobar la integración de nuevos cambios.

## Ejecución en entorno de desarrollo

Para iniciar el servidor de desarrollo:

```bash
npm run dev
```

Por defecto, la aplicación estará disponible en:

http://localhost:5173/

Si el puerto está ocupado, consulte la dirección
proporcionada por Vite en la terminal.

Para detener el servidor:

```bash
Ctrl + C
```

## Compilación y previsualización

Para generar los archivos optimizados de distribución:

```bash
npm run build
```

Los archivos compilados se almacenarán en el directorio
`dist/`.

Para previsualizar localmente la compilación:

```bash
npm run preview
```

Dirección predeterminada:

http://localhost:5173/

La previsualización no sustituye un servidor de producción.

## Comandos disponibles

| Comando | Descripción |
|---|---|
| `npm ci` | Instala las dependencias según el archivo de bloqueo. |
| `npm run dev` | Inicia el servidor de desarrollo. |
| `npm run lint` | Analiza el código mediante ESLint. |
| `npm test` | Ejecuta las pruebas automatizadas. |
| `npm run build` | Genera la compilación de distribución. |
| `npm run preview` | Previsualiza la compilación localmente. |

## Flujo de trabajo colaborativo

Para mantener la estabilidad del proyecto, se recomienda
seguir las siguientes prácticas:

1. Actualizar el repositorio local antes de trabajar.
2. Crear una rama independiente para cada funcionalidad.
3. Implementar cambios sin afectar los módulos existentes.
4. Ejecutar las pruebas y verificaciones correspondientes.
5. Registrar los cambios mediante commits semánticos.
6. Crear un Pull Request para la revisión del código.
7. Integrar los cambios una vez aprobados.

### Convención de ramas

- `feature/`: nuevas funcionalidades.
- `fix/`: corrección de errores.
- `refactor/`: mejoras en la estructura del código.
- `docs/`: actualización de documentación.
- `test/`: implementación o actualización de pruebas.

### Convención de commits

El proyecto recomienda el uso de Conventional Commits.

Ejemplos:

```bash
feat(admin): implementar gestión de usuarios
fix(cliente): corregir navegación del módulo
refactor(ui): optimizar componentes reutilizables
test(auth): agregar pruebas de sesión
docs(readme): actualizar instrucciones de instalación
```

## Criterios de calidad

Antes de integrar cualquier modificación, se debe verificar:

- [ ] El proyecto instala sus dependencias correctamente.
- [ ] El análisis de ESLint finaliza sin errores.
- [ ] Las pruebas automatizadas son satisfactorias.
- [ ] La compilación finaliza correctamente.
- [ ] No existen errores en la consola del navegador.
- [ ] La navegación entre módulos funciona correctamente.
- [ ] Los cambios no afectan las funcionalidades existentes.
- [ ] No existen conflictos de integración pendientes.
- [ ] No se incluyen credenciales ni información sensible.

## Estado actual del proyecto

Actualmente, PrintSmart 3D se encuentra en una etapa de
desarrollo e integración de sus módulos frontend.

Los datos y las sesiones del prototipo se gestionan
localmente en el navegador.

El aplicativo todavía no cuenta con un backend conectado
ni con mecanismos de autenticación y autorización
validados del lado del servidor.

Por lo tanto, no debe utilizarse para almacenar información
sensible ni gestionar operaciones reales de producción.

## Próximas etapas de desarrollo

- [ ] Integración con una API REST.
- [ ] Conexión con una base de datos.
- [ ] Autenticación y autorización desde el servidor.
- [ ] Gestión centralizada de la información.
- [ ] Validación de datos desde el backend.
- [ ] Ampliación de las pruebas automatizadas.
- [ ] Implementación de integración y despliegue continuo.
- [ ] Despliegue en un entorno de producción.

##  Equipo de Desarrollo

<div align="center">

| Nombre | Rol |
|--------|-----|
|  **Yesenia Montoya Silva** | Desarrolladora |
|  **Eilin Jireth Martin Loaiza** | Desarrolladora |
|  **Jade Valentina Cupitra Largo** | Desarrolladora |
|  **Moises Agustin Stredel Berrocal** | Desarrollador |
|  **Camilo Andres Zambrano Vasquez** | Desarrollador |
