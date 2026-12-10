
import "./Navbar.css";

import {
    Link,
    useLocation,
    useNavigate
} from "react-router-dom";

// Importamos el icono del carrito
import { ShoppingCart } from "lucide-react";


// ==========================================
// COMPONENTE DE NAVEGACIÓN
// ==========================================

function Navbar({
    cantidadCarrito = 0,
    abrirCarrito
}) {

    // Obtenemos la ubicación actual
    const location = useLocation();

    // Permite navegar entre páginas
    const navigate = useNavigate();


    // ======================================
    // NAVEGACIÓN ENTRE SECCIONES
    // ======================================

    const irASeccion = (seccion) => {

        // Verificamos si estamos en el inicio
        if (location.pathname === "/") {

            const elemento =
                document.getElementById(seccion);

            // Desplazamiento suave hacia la sección
            if (elemento) {

                elemento.scrollIntoView({
                    behavior: "smooth"
                });

            }

        } else {

            // Si estamos en otra página,
            // regresamos al inicio y a la sección
            navigate("/#" + seccion);

        }

    };


    // ======================================
    // DISEÑO DE LA BARRA DE NAVEGACIÓN
    // ======================================

    return (

        <nav className="navbar">

            {/* Logo y nombre de la empresa */}

            <Link
                to="/"
                className="logo"
            >

                <img
                    src="/Imagenes/logo.jpeg"
                    alt="Logo PrintSmart 3D"
                    className="imagen-logo"
                />

                <h2>
                    PrintSmart <span>3D</span>
                </h2>

            </Link>


            {/* Menú principal */}

            <ul className="menu">

                <li>

                    <button
                        type="button"
                        onClick={() =>
                            irASeccion("inicio")
                        }
                    >
                        Inicio
                    </button>

                </li>


                <li>

                    <button
                        type="button"
                        onClick={() =>
                            irASeccion("catalogo")
                        }
                    >
                        Catálogo
                    </button>

                </li>


                <li>

                    <button
                        type="button"
                        onClick={() =>
                            irASeccion("nosotros")
                        }
                    >
                        Nosotros
                    </button>

                </li>


                <li>

                    <button
                        type="button"
                        onClick={() =>
                            irASeccion("contacto")
                        }
                    >
                        Contacto
                    </button>

                </li>

            </ul>


            {/* Botones del lado derecho */}

            <div className="botones-navbar">

                {/* Botón del carrito de compras */}

                <button
                    type="button"
                    className="btn-carrito-navbar"
                    onClick={abrirCarrito}
                    aria-label="Carrito de compras"
                    title="Carrito de compras"
                >

                    <ShoppingCart size={22} />

                    {/* Contador de productos */}

                    <span className="contador-carrito">

                        {cantidadCarrito}

                    </span>

                </button>


                {/* Botón para iniciar sesión */}

                <Link
                    to="/login"
                    className="btn-login"
                >

                    Iniciar sesión

                </Link>


                {/* Botón para crear una cuenta */}

                <Link
                    to="/registro"
                    className="btn-registro"
                >

                    Crear cuenta

                </Link>

            </div>

        </nav>

    );

}

// Exportamos el componente Navbar
export default Navbar;
