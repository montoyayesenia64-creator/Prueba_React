import "./Navbar.css";
import { Link } from "react-router-dom";
// ==========================================
// COMPONENTE DE NAVEGACIÓN DE PRINTSMART 3D
// ==========================================

function Navbar() {

    return (

        // Barra principal de navegación
        <nav className="navbar">

            {/* ==================================
                LOGO Y NOMBRE DE LA EMPRESA
            ================================== */}

            <div className="logo">

                {/* Imagen del logo */}
                <img
                    src="/Imagenes/logo.jpeg"
                    alt="Logo PrintSmart 3D"
                    className="imagen-logo"
                />

                {/* Nombre de la empresa */}
                <h2>
                    PrintSmart <span>3D</span>
                </h2>

            </div>


            {/* ==================================
                MENÚ DE NAVEGACIÓN
            ================================== */}

            <ul className="menu">

                {/* Enlace a la presentación */}
                <li>
                    <a href="#inicio">
                        Inicio
                    </a>
                </li>

                {/* Enlace al catálogo */}
                <li>
                    <a href="#catalogo">
                        Catálogo
                    </a>
                </li>

                {/* Enlace a información empresarial */}
                <li>
                    <a href="#nosotros">
                        Nosotros
                    </a>
                </li>

                {/* Enlace a contacto */}
                <li>
                    <a href="#contacto">
                        Contacto
                    </a>
                </li>

            </ul>


            {/* ==================================
                BOTONES DE ACCESO AL SISTEMA
            ================================== */}

            <div className="botones-navbar">

                {/* Botón para navegar a la página de Login */}
                <Link
                    to="/login"
                    className="btn-login"
                >
                    Iniciar sesión
                </Link>

                {/* Botón para registrarse */}
                <a
                    href="#registro"
                    className="btn-registro"
                >
                    Crear cuenta
                </a>

            </div>

        </nav>

    );

}

// Exportamos Navbar para utilizarlo en App.jsx
export default Navbar;
