
import React from "react";

// Importamos las herramientas de navegación
import { NavLink, Outlet } from "react-router-dom";

import "./Operario.css";

// Importamos los iconos
import {
    LayoutDashboard,
    Package,
    ClipboardList,
    Printer,
    Settings,
    LogOut,
    Bell,
    Search,
    ChevronLeft
} from "lucide-react";

function OperarioDashboard() {

    // Opciones del menú con sus respectivas rutas
    const modulos = [
        {
            nombre: "Inicio",
            icono: LayoutDashboard,
            ruta: "/operario"
        },
        {
            nombre: "Pedidos",
            icono: ClipboardList,
            ruta: "/operario/pedidos"
        },
        {
            nombre: "Impresiones",
            icono: Printer,
            ruta: "/operario/impresiones"
        },
        {
            nombre: "Materiales",
            icono: Package,
            ruta: "/operario/materiales"
        },
        {
            nombre: "Configuración",
            icono: Settings,
            ruta: "/operario/configuracion"
        }
    ];

    return (

        <div className="operario-layout">

            {/* MENÚ LATERAL */}
            <aside className="operario-sidebar">

                <div>

                    {/* Logo y nombre de la empresa */}
                    <div className="sidebar-header">

                        <div className="brand-logo">

                            <img
                                src="/Imagenes/logo.jpeg"
                                alt="Logo PrintSmart 3D"
                            />

                        </div>

                        <span className="brand-title">
                            PrintSmart 3D
                        </span>

                        <button
                            className="sidebar-collapse-btn"
                            aria-label="Contraer menú"
                        >

                            <ChevronLeft />

                        </button>

                    </div>

                    {/* Navegación entre los módulos */}
                    <nav className="sidebar-nav">

                        {modulos.map((modulo) => {

                            const Icono = modulo.icono;

                            return (

                                <NavLink
                                    key={modulo.nombre}
                                    to={modulo.ruta}
                                    end
                                    className={({ isActive }) =>
                                        isActive
                                            ? "nav-item active"
                                            : "nav-item"
                                    }
                                >

                                    <Icono />

                                    {modulo.nombre}

                                </NavLink>

                            );

                        })}

                    </nav>

                </div>

                {/* Botón cerrar sesión */}
                <div className="sidebar-footer">

                    <button className="logout-btn">

                        <LogOut />

                        Cerrar sesión

                    </button>

                </div>

            </aside>

            {/* CONTENEDOR PRINCIPAL */}
            <div className="operario-main-container">

                {/* Barra superior */}
                <header className="operario-navbar">

                    {/* Buscador */}
                    <div className="search-container">

                        <Search className="search-icon" />

                        <input
                            type="text"
                            placeholder="Buscar pedidos o materiales..."
                            className="search-input"
                        />

                    </div>

                    {/* Notificaciones e información del usuario */}
                    <div className="user-section">

                        <button
                            className="notification-btn"
                            aria-label="Notificaciones"
                        >

                            <Bell />

                            <span className="notification-dot"></span>

                        </button>

                        {/* Perfil provisional del operario */}
                        <div className="user-profile">

                            <div className="user-avatar">
                                O
                            </div>

                            <div className="user-info">

                                <p className="user-name">
                                    Usuario
                                </p>

                                <p className="user-role">
                                    OPERARIO
                                </p>

                            </div>

                        </div>

                    </div>

                </header>

                {/* Aquí se muestra el módulo seleccionado */}
                <main className="operario-content">

                    <Outlet />

                </main>

            </div>

        </div>

    );

}

export default OperarioDashboard;
