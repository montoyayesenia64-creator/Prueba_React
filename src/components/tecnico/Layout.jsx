/* GUIA DE UBICACION
 * Módulo: Técnico; estructura y títulos.
 * Este archivo: Combina menú, cabecera y Outlet para las pantallas técnicas.
 * Se abre desde: src/App.jsx lo importa como TechnicalLayout para /tecnico.
 * Cambiar aquí: titulos; Layout; location.pathname; Outlet.
 * Revisar también: src/components/tecnico/Sidebar.jsx; src/components/tecnico/Navbar.jsx; src/styles/tecnico/Layout.css.
 * Datos e impacto: Agregar una pantalla exige ruta en App.jsx, entrada de menú y título; no almacena registros.
 * Índice: src/UBICACION_DEL_CODIGO.md.
 * Alcance de esta guía: orientación; preservar la lógica y el aislamiento del módulo.
 * FIN GUIA DE UBICACION */
import { Outlet, useLocation } from "react-router-dom";

import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

import "../../styles/tecnico/Layout.css";

const titulos = {
  "/tecnico": "Panel principal",
  "/tecnico/impresoras": "Impresoras",
  "/tecnico/diagnosticos": "Diagnósticos",
  "/tecnico/mantenimientos": "Mantenimientos",
};

function Layout() {
  const location = useLocation();

  const titulo = titulos[location.pathname] || "Módulo Técnico";

  return (
    <div className="layout-tecnico">
      <Sidebar />

      <main className="layout-tecnico__main">
        <Navbar titulo={titulo} />

        <section className="layout-tecnico__content">
          <Outlet />
        </section>
      </main>
    </div>
  );
}

export default Layout;
