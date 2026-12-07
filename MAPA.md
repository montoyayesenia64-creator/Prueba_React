# Mapa del proyecto

Generado con `npm run mapa`. No lo edites a mano: se vuelve a crear cada vez.

```mermaid
graph LR
  n0["App.jsx"]
  n1["components/ActivityList.jsx"]
  n2["components/BarChart.jsx"]
  n3["components/Icon.jsx"]
  n4["components/Navbar/Navbar.jsx"]
  n5["components/Navbar.jsx"]
  n6["components/NewJobForm.jsx"]
  n7["components/Sidebar.jsx"]
  n8["components/Topbar.jsx"]
  n9["components/UI.jsx"]
  n10["context/AppContext.js"]
  n11["context/AppProvider.jsx"]
  n12["context/usePersistentState.js"]
  n13["js/auth.js"]
  n14["js/calculator.js"]
  n15["js/export.js"]
  n16["js/initialData.js"]
  n17["main.jsx"]
  n18["Pages/Administrador/Administrador.jsx"]
  n19["Pages/Administrador/Calculadora.jsx"]
  n20["Pages/Administrador/Configuracion.jsx"]
  n21["Pages/Administrador/Informes.jsx"]
  n22["Pages/Administrador/Materiales.jsx"]
  n23["Pages/Administrador/Panel.jsx"]
  n24["Pages/Administrador/Pedidos.jsx"]
  n25["Pages/Administrador/Usuarios.jsx"]
  n26["Pages/Calculos/Calculos.jsx"]
  n27["Pages/Cliente/Cliente.jsx"]
  n28["Pages/Configuracion/Configuracion.jsx"]
  n29["Pages/Inicio/Inicio.jsx"]
  n30["Pages/Login/Login.jsx"]
  n31["Pages/Materiales/Materiales.jsx"]
  n32["Pages/Operario/Operario.jsx"]
  n33["Pages/Pedidos/Pedidos.jsx"]
  n34["Pages/Tecnico/Tecnico.jsx"]
  n0 --> n11
  n0 --> n4
  n0 --> n29
  n0 --> n32
  n0 --> n18
  n0 --> n27
  n1 --> n9
  n6 --> n10
  n6 --> n9
  n7 --> n9
  n8 --> n9
  n9 --> n3
  n11 --> n10
  n11 --> n3
  n11 --> n12
  n11 --> n16
  n17 --> n0
  n18 --> n7
  n18 --> n8
  n18 --> n9
  n18 --> n1
  n18 --> n6
  n18 --> n10
  n18 --> n23
  n18 --> n22
  n18 --> n24
  n18 --> n19
  n18 --> n21
  n18 --> n25
  n18 --> n20
  n19 --> n10
  n19 --> n9
  n19 --> n14
  n19 --> n15
  n19 --> n6
  n20 --> n10
  n20 --> n9
  n21 --> n10
  n21 --> n16
  n21 --> n9
  n21 --> n2
  n21 --> n15
  n22 --> n10
  n22 --> n9
  n22 --> n15
  n23 --> n10
  n23 --> n16
  n23 --> n9
  n23 --> n1
  n23 --> n2
  n23 --> n15
  n24 --> n10
  n24 --> n9
  n24 --> n15
  n25 --> n10
  n25 --> n9
  n27 --> n13
```

## Resumen por archivo

| Archivo | Importa a | Lo importan |
|---|---|---|
| App.jsx | 6 | 1 |
| components/ActivityList.jsx | 1 | 2 |
| components/BarChart.jsx | 0 | 2 |
| components/Icon.jsx | 0 | 2 |
| components/Navbar/Navbar.jsx | 0 | 1 |
| components/Navbar.jsx | 0 | 0 |
| components/NewJobForm.jsx | 2 | 2 |
| components/Sidebar.jsx | 1 | 1 |
| components/Topbar.jsx | 1 | 1 |
| components/UI.jsx | 1 | 12 |
| context/AppContext.js | 0 | 10 |
| context/AppProvider.jsx | 4 | 1 |
| context/usePersistentState.js | 0 | 1 |
| js/auth.js | 0 | 1 |
| js/calculator.js | 0 | 1 |
| js/export.js | 0 | 5 |
| js/initialData.js | 0 | 3 |
| main.jsx | 1 | 0 |
| Pages/Administrador/Administrador.jsx | 13 | 1 |
| Pages/Administrador/Calculadora.jsx | 5 | 1 |
| Pages/Administrador/Configuracion.jsx | 2 | 1 |
| Pages/Administrador/Informes.jsx | 5 | 1 |
| Pages/Administrador/Materiales.jsx | 3 | 1 |
| Pages/Administrador/Panel.jsx | 6 | 1 |
| Pages/Administrador/Pedidos.jsx | 3 | 1 |
| Pages/Administrador/Usuarios.jsx | 2 | 1 |
| Pages/Calculos/Calculos.jsx | 0 | 0 |
| Pages/Cliente/Cliente.jsx | 1 | 1 |
| Pages/Configuracion/Configuracion.jsx | 0 | 0 |
| Pages/Inicio/Inicio.jsx | 0 | 1 |
| Pages/Login/Login.jsx | 0 | 0 |
| Pages/Materiales/Materiales.jsx | 0 | 0 |
| Pages/Operario/Operario.jsx | 0 | 1 |
| Pages/Pedidos/Pedidos.jsx | 0 | 0 |
| Pages/Tecnico/Tecnico.jsx | 0 | 0 |

## Archivos que nadie importa

- components/Navbar.jsx
- Pages/Calculos/Calculos.jsx
- Pages/Configuracion/Configuracion.jsx
- Pages/Login/Login.jsx
- Pages/Materiales/Materiales.jsx
- Pages/Pedidos/Pedidos.jsx
- Pages/Tecnico/Tecnico.jsx

## Avisos de mayúsculas

- src/App.jsx importa "./Components/Navbar/Navbar", pero el archivo real es src/components/Navbar/Navbar.jsx
