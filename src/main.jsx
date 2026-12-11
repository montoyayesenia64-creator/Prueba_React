/* GUIA DE UBICACION
 * Módulo: Común: entrada de React.
 * Este archivo: Monta App en el root de index.html y carga las bases CSS por rol.
 * Cambiar aquí: Orden de estilos globales y composición inicial de la aplicación.
 * También: Para rutas o pantallas ir a App.jsx; para contenido ir a la página del perfil.
 * Revisar también: index.html; src/App.jsx; src/index.css; src/styles/.
 * Alcance: Existe un montaje principal; los módulos se conectan desde App.
 * Índice del proyecto: src/UBICACION_DEL_CODIGO.md.
 * FIN GUIA DE UBICACION
 */
/**
 * @file Punto de entrada que Vite carga desde index.html.
 * Los estilos son locales. StrictMode ayuda a detectar efectos sin limpieza
 * durante el desarrollo.
 */
import React from "react";
import ReactDOM from "react-dom/client";

import "./index.css";
import "./styles/native.css";
import "./styles/admin-base.css";
import "./styles/public-base.css";
import "./styles/tecnico/base.css";
import "./styles/operario-base.css";
import App from "./App.jsx";

// React administra el contenido del contenedor #root declarado en index.html.
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
