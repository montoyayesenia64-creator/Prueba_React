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
