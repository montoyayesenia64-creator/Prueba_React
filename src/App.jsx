
import { useState, useEffect } from "react";
import {
    BrowserRouter,
    Routes,
    Route,
    useLocation
} from "react-router-dom";

// Importamos los componentes
import Navbar from "./Components/Navbar/Navbar";
import Carrito from "./Components/Carrito/Carrito";

// Importamos las páginas
import Inicio from "./Pages/Inicio/Inicio";
import Login from "./Pages/Login/Login";
import Registro from "./Pages/Registro/Registro";

import "./App.css";


// ==========================================
// NAVEGACIÓN ENTRE SECCIONES
// ==========================================

function NavegacionSecciones() {

    const { pathname, hash } = useLocation();

    useEffect(() => {

        // Verificamos si existe una sección en la URL
        if (hash) {

            const seccion = hash.substring(1);

            const elemento =
                document.getElementById(seccion);

            // Nos desplazamos hasta la sección
            if (elemento) {

                elemento.scrollIntoView({
                    behavior: "smooth"
                });

            }

        } else {

            // Al cambiar de página volvemos arriba
            window.scrollTo(0, 0);

        }

    }, [pathname, hash]);

    return null;

}


// ==========================================
// COMPONENTE PRINCIPAL
// ==========================================

function App() {

    // Controlamos si el carrito está abierto
    const [carritoAbierto, setCarritoAbierto] =
        useState(false);


    // ======================================
    // ALMACENAMIENTO DEL CARRITO
    // ======================================

    // Recuperamos los productos guardados
    const [carrito, setCarrito] = useState(() => {

        try {

            const carritoGuardado = JSON.parse(
                localStorage.getItem("carritoPrintSmart")
            );

            return Array.isArray(carritoGuardado)
                ? carritoGuardado
                : [];

        } catch {

            return [];

        }

    });


    // Guardamos el carrito cuando se modifica
    useEffect(() => {

        localStorage.setItem(
            "carritoPrintSmart",
            JSON.stringify(carrito)
        );

    }, [carrito]);


    // ======================================
    // ABRIR Y CERRAR EL CARRITO
    // ======================================

    const abrirCarrito = () => {

        setCarritoAbierto(true);

    };

    const cerrarCarrito = () => {

        setCarritoAbierto(false);

    };


    // ======================================
    // AGREGAR PRODUCTOS AL CARRITO
    // ======================================

    const agregarProducto = (producto) => {

        setCarrito((carritoAnterior) => {

            // Buscamos si el producto ya existe
            const productoExistente =
                carritoAnterior.find(
                    (item) => item.id === producto.id
                );

            // Si existe, aumentamos su cantidad
            if (productoExistente) {

                return carritoAnterior.map((item) =>

                    item.id === producto.id

                        ? {
                            ...item,
                            cantidad: item.cantidad + 1
                        }

                        : item

                );

            }

            // Si no existe, agregamos el producto
            return [

                ...carritoAnterior,

                {
                    id: producto.id,
                    nombre: producto.nombre,
                    precio: producto.precio,

                    imagen:
                        producto.imagen ||
                        producto.imagenes?.[0],

                    cantidad: 1
                }

            ];

        });

        // Abrimos el carrito automáticamente
        abrirCarrito();

    };


    // ======================================
    // AUMENTAR CANTIDAD
    // ======================================

    const aumentarCantidad = (id) => {

        setCarrito((carritoAnterior) =>

            carritoAnterior.map((producto) =>

                producto.id === id

                    ? {
                        ...producto,
                        cantidad: producto.cantidad + 1
                    }

                    : producto

            )

        );

    };


    // ======================================
    // DISMINUIR CANTIDAD
    // ======================================

    const disminuirCantidad = (id) => {

        setCarrito((carritoAnterior) =>

            carritoAnterior.map((producto) =>

                producto.id === id &&
                producto.cantidad > 1

                    ? {
                        ...producto,
                        cantidad: producto.cantidad - 1
                    }

                    : producto

            )

        );

    };


    // ======================================
    // ELIMINAR PRODUCTOS
    // ======================================

    const eliminarProducto = (id) => {

        setCarrito((carritoAnterior) =>

            carritoAnterior.filter(
                (producto) => producto.id !== id
            )

        );

    };


    // ======================================
    // CONTADOR DE PRODUCTOS
    // ======================================

    // Calculamos la cantidad total de productos
    const cantidadCarrito = carrito.reduce(

        (total, producto) =>
            total + producto.cantidad,

        0

    );


    // ======================================
    // RUTAS DE LA APLICACIÓN
    // ======================================

    return (

        <BrowserRouter>

            {/* Control de navegación entre secciones */}

            <NavegacionSecciones />


            {/* Barra de navegación */}

            <Navbar
                cantidadCarrito={cantidadCarrito}
                abrirCarrito={abrirCarrito}
            />


            {/* Páginas de la aplicación */}

            <Routes>

                {/* Página principal */}

                <Route
                    path="/"
                    element={
                        <Inicio
                            agregarProducto={agregarProducto}
                        />
                    }
                />


                {/* Página de inicio de sesión */}

                <Route
                    path="/login"
                    element={<Login />}
                />


                {/* Página de registro de clientes */}

                <Route
                    path="/registro"
                    element={<Registro />}
                />


                {/* Las rutas de los demás roles
                    se agregarán cuando se integren
                    las ramas del proyecto. */}

            </Routes>


            {/* Carrito lateral de compras */}

            <Carrito
                abierto={carritoAbierto}
                cerrarCarrito={cerrarCarrito}
                carrito={carrito}
                aumentarCantidad={aumentarCantidad}
                disminuirCantidad={disminuirCantidad}
                eliminarProducto={eliminarProducto}
            />

        </BrowserRouter>

    );

}

// Exportamos el componente principal
export default App;
