
import {
    ShoppingCart,
    X,
    Plus,
    Minus,
    Trash2
} from "lucide-react";

import { Link } from "react-router-dom";

import "./Carrito.css";

// ==========================================
// COMPONENTE DEL CARRITO DE COMPRAS
// ==========================================

function Carrito({
    abierto,
    cerrarCarrito,
    carrito = [],
    aumentarCantidad,
    disminuirCantidad,
    eliminarProducto
}) {

    // Calcula la cantidad total de unidades
    const cantidadTotal = carrito.reduce(
        (total, producto) => total + producto.cantidad,
        0
    );

    // Calcula el valor total de la compra
    const totalCompra = carrito.reduce(
        (total, producto) =>
            total + producto.precio * producto.cantidad,
        0
    );

    // Convierte los precios al formato colombiano
    const formatoPrecio = (precio) => {

        return "$" + precio.toLocaleString("es-CO");

    };

    // Si el carrito está cerrado, no se muestra
    if (!abierto) {

        return null;

    }

    return (

        // Fondo oscuro detrás del carrito
        <div
            className="fondo-carrito"
            onClick={cerrarCarrito}
        >

            {/* Panel lateral del carrito */}
            <aside
                className="panel-carrito"
                role="dialog"
                aria-modal="true"
                aria-label="Carrito de compras"
                onClick={(evento) => evento.stopPropagation()}
            >

                {/* ==================================
                    ENCABEZADO DEL CARRITO
                ================================== */}

                <div className="encabezado-carrito">

                    <div className="titulo-carrito">

                        <ShoppingCart size={26} />

                        <h2>Mi carrito</h2>

                    </div>

                    {/* Botón para cerrar */}
                    <button
                        type="button"
                        className="cerrar-carrito"
                        onClick={cerrarCarrito}
                        aria-label="Cerrar carrito"
                    >
                        <X size={25} />
                    </button>

                </div>

                {/* Cantidad de unidades agregadas */}
                <p className="cantidad-carrito">

                    {cantidadTotal} productos agregados

                </p>


                {/* ==================================
                    LISTA DE PRODUCTOS
                ================================== */}

                <div className="lista-carrito">

                    {/* Mensaje cuando el carrito está vacío */}
                    {carrito.length === 0 ? (

                        <div className="carrito-vacio">

                            <div className="icono-carrito-vacio">

                                <ShoppingCart size={55} />

                            </div>

                            <h3>Tu carrito está vacío</h3>

                            <p>
                                Explora nuestro catálogo y agrega
                                tus productos favoritos.
                            </p>

                            <Link
                                to="/#catalogo"
                                className="btn-explorar-carrito"
                                onClick={cerrarCarrito}
                            >
                                Explorar catálogo
                            </Link>

                        </div>

                    ) : (

                        // Recorre los productos agregados
                        carrito.map((producto) => (

                            <div
                                className="producto-carrito"
                                key={producto.id}
                            >

                                {/* Imagen del producto */}
                                <img
                                    src={producto.imagen || producto.imagenes?.[0]}
                                    alt={producto.nombre}
                                    className="imagen-producto-carrito"
                                />

                                {/* Información del producto */}
                                <div className="informacion-carrito">

                                    <h3>{producto.nombre}</h3>

                                    <p className="precio-carrito">

                                        {formatoPrecio(producto.precio)}

                                    </p>

                                    {/* Controles de cantidad */}
                                    <div className="controles-cantidad">

                                        <button
                                            type="button"
                                            onClick={() =>
                                                disminuirCantidad(producto.id)
                                            }
                                            aria-label="Disminuir cantidad"
                                        >
                                            <Minus size={15} />
                                        </button>

                                        <span>
                                            {producto.cantidad}
                                        </span>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                aumentarCantidad(producto.id)
                                            }
                                            aria-label="Aumentar cantidad"
                                        >
                                            <Plus size={15} />
                                        </button>

                                    </div>

                                    {/* Subtotal del producto */}
                                    <p className="subtotal-carrito">

                                        Subtotal:{" "}
                                        {formatoPrecio(
                                            producto.precio *
                                            producto.cantidad
                                        )}

                                    </p>

                                </div>

                                {/* Eliminar producto */}
                                <button
                                    type="button"
                                    className="eliminar-producto"
                                    onClick={() =>
                                        eliminarProducto(producto.id)
                                    }
                                    aria-label="Eliminar producto"
                                >

                                    <Trash2 size={20} />

                                </button>

                            </div>

                        ))

                    )}

                </div>


                {/* ==================================
                    RESUMEN DE LA COMPRA
                ================================== */}

                {carrito.length > 0 && (

                    <div className="resumen-carrito">

                        <div className="total-carrito">

                            <h3>Total</h3>

                            <span>
                                {formatoPrecio(totalCompra)}
                            </span>

                        </div>

                        {/* Acceso provisional para continuar */}
                        <Link
                            to="/login"
                            className="btn-continuar-compra"
                            onClick={cerrarCarrito}
                        >
                            Continuar compra
                        </Link>

                        {/* Regresa al catálogo */}
                        <Link
                            to="/#catalogo"
                            className="btn-seguir-comprando"
                            onClick={cerrarCarrito}
                        >
                            Seguir explorando
                        </Link>

                    </div>

                )}

            </aside>

        </div>

    );

}

// Exportamos el componente
export default Carrito;
