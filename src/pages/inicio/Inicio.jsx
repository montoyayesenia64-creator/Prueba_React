
import { useState } from "react";
import { Link } from "react-router-dom";

// Iconos utilizados en la página principal
import {
    Box,
    Layers,
    Target,
    PackageCheck,
    ShoppingCart,
    ChevronLeft,
    ChevronRight,
    MessageCircle,
    ArrowRight
} from "lucide-react";

import "./Inicio.css";


// ==========================================
// CATÁLOGO DE PRODUCTOS
// ==========================================

const productos = [

    {
        id: 1,
        nombre: "Caricatura coleccionable",
        descripcion: "Figuras decorativas de diferentes personajes impresas en 3D.",
        precio: 35000,
        imagenes: [
            "/Imagenes/Caricatura Coleccionable.jpeg",
            "/Imagenes/Caricatura Coleccionable 2.jpeg",
            "/Imagenes/Caricatura Coleccionable 3.jpeg",
            "/Imagenes/Caricatura Coleccionable 4.jpeg",
            "/Imagenes/Caricatura Coleccionable 5.jpeg",
            "/Imagenes/Caricatura Coleccionable 6.jpeg",
            "/Imagenes/Caricatura Coleccionable 7.jpeg",
            "/Imagenes/Caricatura Coleccionable 8.jpeg",
            "/Imagenes/Caricatura Coleccionable 9.jpeg",
            "/Imagenes/Caricatura Coleccionable 10.jpeg",
            "/Imagenes/Caricatura Coleccionable 11.jpeg",
            "/Imagenes/Caricatura Coleccionable 12.jpeg",
            "/Imagenes/Caricatura Coleccionable 13.jpeg",
            "/Imagenes/Caricatura Coleccionable 14.jpeg"
        ]
    },

    {
        id: 2,
        nombre: "Miniaturas de animales",
        descripcion: "Figuras de animales elaboradas mediante impresión 3D.",
        precio: 18000,
        imagenes: [
            "/Imagenes/Figuras miniaturas de animales.jpeg",
            "/Imagenes/Figura miniatura animales 2.jpeg",
            "/Imagenes/Figura miniatura animales 3.jpeg",
            "/Imagenes/Figura miniatura animales 4.jpeg",
            "/Imagenes/Figura miniatura animales 5.jpeg",
            "/Imagenes/Figura miniatura animales 6.jpeg",
            "/Imagenes/Figura Animal.jpeg"
        ]
    },

    {
        id: 3,
        nombre: "Llaveros caricatura",
        descripcion: "Llaveros decorativos con diferentes diseños de caricaturas.",
        precio: 8000,
        imagenes: [
            "/Imagenes/Llavero caricatura.jpeg",
            "/Imagenes/Llavero Caricatura 2.jpeg",
            "/Imagenes/Llavero Caricatura 3.jpeg",
            "/Imagenes/Llavero Caricatura 4.jpeg",
            "/Imagenes/Llavero Caricatura 5.jpeg"
        ]
    },

    {
        id: 4,
        nombre: "Piezas mecánicas",
        descripcion: "Piezas y componentes realizados mediante impresión 3D.",
        precio: 25000,
        imagenes: [
            "/Imagenes/Pieza mecanica.jpeg",
            "/Imagenes/Pieza mecanica 2.jpeg",
            "/Imagenes/Pieza mecanica 2.1.jpeg",
            "/Imagenes/Pieza Mecanica 3.jpeg"
        ]
    },

    {
        id: 5,
        nombre: "Soporte para control",
        descripcion: "Soportes con diseños creativos para controles de videojuegos.",
        precio: 40000,
        imagenes: [
            "/Imagenes/Soporte Control game.jpeg",
            "/Imagenes/Soporte Contro game frente.jpeg",
            "/Imagenes/Soporte Control garras.jpeg",
            "/Imagenes/Soporte Control garras frente.jpeg"
        ]
    },

    {
        id: 6,
        nombre: "Lámparas decorativas",
        descripcion: "Lámparas creativas para decorar e iluminar tus espacios.",
        precio: 55000,
        imagenes: [
            "/Imagenes/Lampara de Minnie.jpeg",
            "/Imagenes/Lampara Hello kitty.jpeg",
            "/Imagenes/Animal Luminoso.jpeg"
        ]
    },

    {
        id: 7,
        nombre: "Figuras articuladas",
        descripcion: "Figuras y modelos con partes articuladas impresas en 3D.",
        precio: 30000,
        imagenes: [
            "/Imagenes/Reptil Articulado.jpeg",
            "/Imagenes/Dragon Espinozo.jpeg",
            "/Imagenes/Lagarto articulado.jpeg"
        ]
    },

    {
        id: 8,
        nombre: "Llaveros articulados",
        descripcion: "Llaveros en miniatura con diseños articulados y divertidos.",
        precio: 12000,
        imagenes: [
            "/Imagenes/Llavero miniatura articulado.jpeg",
            "/Imagenes/Llaveros miniatura articulados.jpeg"
        ]
    },

    {
        id: 9,
        nombre: "Casas decorativas",
        descripcion: "Casas en miniatura con opciones para armar y decorar.",
        precio: 45000,
        imagenes: [
            "/Imagenes/Casa para armar.jpeg",
            "/Imagenes/casa armada.jpeg",
            "/Imagenes/casa con luz.jpeg"
        ]
    },

    {
        id: 10,
        nombre: "Decoraciones navideñas",
        descripcion: "Figuras y lámparas para decorar en la temporada navideña.",
        precio: 30000,
        imagenes: [
            "/Imagenes/Decoración navideña.jpeg",
            "/Imagenes/Figura navideña con luz.jpeg",
            "/Imagenes/Lampara navideña.jpeg"
        ]
    },

    {
        id: 11,
        nombre: "Pesebres navideños",
        descripcion: "Pesebres impresos en 3D, con opciones con luz y sin luz.",
        precio: 60000,
        imagenes: [
            "/Imagenes/pesebre con luz.jpeg",
            "/Imagenes/Pesebre sin luz.jpeg"
        ]
    },

    {
        id: 12,
        nombre: "Personalización de mascotas",
        descripcion: "Figuras personalizadas inspiradas en tus mascotas.",
        precio: 40000,
        imagenes: [
            "/Imagenes/Personalización de mascotas.jpeg",
            "/Imagenes/Personalización de mascotas 2.jpeg"
        ]
    },

    {
        id: 13,
        nombre: "Diseños para parejas",
        descripcion: "Figuras y llaveros para compartir momentos especiales.",
        precio: 25000,
        imagenes: [
            "/Imagenes/Figura en Parejas.jpeg",
            "/Imagenes/Llavero en pareja.jpeg"
        ]
    },

    {
        id: 14,
        nombre: "Llaveros de equipos",
        descripcion: "Llaveros con diseños de tus equipos favoritos.",
        precio: 10000,
        imagenes: [
            "/Imagenes/Llavero de equipos.jpeg"
        ]
    }

];


// ==========================================
// COMPONENTE DE TARJETAS DEL CATÁLOGO
// ==========================================

// Recibe el producto y la función para agregarlo al carrito
function TarjetaProducto({ producto, agregarProducto }) {

    // Guarda la posición de la imagen actual
    const [imagenActual, setImagenActual] = useState(0);


    // ======================================
    // SIGUIENTE IMAGEN
    // ======================================

    const siguienteImagen = () => {

        // Si está en la última imagen, regresa a la primera
        if (imagenActual === producto.imagenes.length - 1) {

            setImagenActual(0);

        } else {

            setImagenActual(imagenActual + 1);

        }

    };


    // ======================================
    // IMAGEN ANTERIOR
    // ======================================

    const anteriorImagen = () => {

        // Si está en la primera imagen, pasa a la última
        if (imagenActual === 0) {

            setImagenActual(producto.imagenes.length - 1);

        } else {

            setImagenActual(imagenActual - 1);

        }

    };


    // ======================================
    // AGREGAR PRODUCTO AL CARRITO
    // ======================================

    const agregarCarrito = () => {

        // Envía los datos del producto a App.jsx
        agregarProducto({

            // Conserva toda la información del producto
            ...producto,

            // Guarda la fotografía que está viendo el cliente
            imagen: producto.imagenes[imagenActual]

        });

    };


    // ======================================
    // DISEÑO DE LA TARJETA
    // ======================================

    return (

        <div className="tarjeta-producto">

            {/* Carrusel de fotografías */}
            <div className="carrusel-producto">

                <img
                    src={producto.imagenes[imagenActual]}
                    alt={producto.nombre}
                    loading="lazy"
                />

                {/* Controles para cambiar las fotografías */}
                <div className="controles-carrusel">

                    {producto.imagenes.length > 1 && (

                        <>

                            {/* Botón de imagen anterior */}
                            <button
                                type="button"
                                onClick={anteriorImagen}
                                aria-label="Imagen anterior"
                            >
                                <ChevronLeft size={18} />
                            </button>

                            {/* Contador de fotografías */}
                            <span>
                                {imagenActual + 1} / {producto.imagenes.length}
                            </span>

                            {/* Botón de siguiente imagen */}
                            <button
                                type="button"
                                onClick={siguienteImagen}
                                aria-label="Imagen siguiente"
                            >
                                <ChevronRight size={18} />
                            </button>

                        </>

                    )}

                </div>

            </div>


            {/* Información del producto */}
            <div className="informacion-producto">

                <h3>{producto.nombre}</h3>

                <p>{producto.descripcion}</p>

                {/* Formato colombiano del precio */}
                <h4>
                    ${producto.precio.toLocaleString("es-CO")}
                </h4>


                {/* Botones de compra */}
                <div className="botones-producto">

                    {/* Agrega el producto al carrito */}
                    <button
                        type="button"
                        className="btn-carrito"
                        onClick={agregarCarrito}
                    >
                        <ShoppingCart size={15} />
                        Agregar
                    </button>

                    {/* Dirige al inicio de sesión */}
                    <Link
                        to="/login"
                        className="btn-comprar"
                    >
                        Comprar ahora
                    </Link>

                </div>

            </div>

        </div>

    );

}


// ==========================================
// COMPONENTE PRINCIPAL DE INICIO
// ==========================================

// Recibe la función del carrito desde App.jsx
function Inicio({ agregarProducto }) {

    return (

        <div className="pagina-inicio">

            {/* ==================================
                PRESENTACIÓN PRINCIPAL
            ================================== */}

            <section id="inicio" className="presentacion">

                {/* Elementos decorativos del fondo */}
                <div className="circulo-decorativo circulo-uno"></div>

                <div className="circulo-decorativo circulo-dos"></div>

                {/* Información principal */}
                <div className="informacion-inicio">

                    <div className="etiqueta-inicio">

                        <span className="punto-morado"></span>

                        PRINTSMART 3D

                    </div>

                    <h1>

                        Impresiones 3D

                        <span>Ideas que se construyen</span>

                    </h1>

                    <p>

                        Exploramos el diseño y la impresión 3D
                        para transformar ideas en objetos
                        funcionales, personalizados y de calidad.
                        Tecnología, creatividad e innovación
                        en cada capa.

                    </p>

                    <div className="botones-inicio">

                        <a
                            href="#catalogo"
                            className="btn-catalogo"
                        >
                            Ver catálogo
                        </a>

                        <Link
                            to="/login"
                            className="btn-cotizar"
                        >
                            Cotizar ahora
                        </Link>

                    </div>

                </div>

                {/* Imagen principal */}
                <div className="imagen-presentacion">

                    <img
                        src="/Imagenes/imagen-inicio.png"
                        alt="Tecnología de impresión 3D"
                    />

                </div>

            </section>


            {/* ==================================
                FRANJA INFORMATIVA
            ================================== */}

            <section className="franja-informativa">

                <div className="dato-informativo">

                    <h3>Impresión 3D</h3>

                    <p>Tecnología e innovación</p>

                </div>

                <div className="dato-informativo">

                    <h3>{productos.length} categorías</h3>

                    <p>Variedad de productos</p>

                </div>

                <div className="dato-informativo">

                    <h3>A medida</h3>

                    <p>Diseños personalizados</p>

                </div>

                <div className="dato-informativo">

                    <h3>3 materiales</h3>

                    <p>Diversidad de acabados</p>

                </div>

            </section>


            {/* ==================================
                CATÁLOGO DE PRODUCTOS
            ================================== */}

            <section id="catalogo" className="catalogo">

                <span className="etiqueta-seccion">
                    NUESTRAS CREACIONES
                </span>

                <h2>
                    Explora nuestro <span>catálogo</span>
                </h2>

                <p>

                    Descubre nuestros productos y diseños
                    realizados mediante impresión 3D.

                </p>

                {/* Recorre los productos y genera las tarjetas */}
                <div className="productos">

                    {productos.map((producto) => (

                        // Envía los datos y la función del carrito
                        // a cada tarjeta del catálogo
                        <TarjetaProducto
                            key={producto.id}
                            producto={producto}
                            agregarProducto={agregarProducto}
                        />

                    ))}

                </div>

            </section>


            {/* ==================================
                ¿POR QUÉ ELEGIRNOS?
            ================================== */}

            <section
                id="beneficios"
                className="beneficios-inicio"
            >

                <span className="etiqueta-seccion">
                    ¿POR QUÉ ELEGIRNOS?
                </span>

                <h2>
                    Calidad que se <span>toca y se siente</span>
                </h2>

                <p className="descripcion-beneficios">

                    Combinamos tecnología, creatividad y precisión
                    para transformar tus ideas en realidad.

                </p>

                <div className="lista-beneficios">

                    {/* Diseño a medida - Morado */}
                    <div className="tarjeta-beneficio beneficio-morado">

                        <div className="icono-beneficio">

                            <Box size={28} strokeWidth={1.7} />

                        </div>

                        <h3>Diseño a medida</h3>

                        <p>

                            Creamos productos personalizados
                            que se adaptan a tus ideas
                            y necesidades.

                        </p>

                    </div>

                    {/* Materiales variados - Verde */}
                    <div className="tarjeta-beneficio beneficio-verde">

                        <div className="icono-beneficio">

                            <Layers size={28} strokeWidth={1.7} />

                        </div>

                        <h3>Materiales variados</h3>

                        <p>

                            Contamos con diferentes materiales
                            y acabados para cada tipo
                            de proyecto.

                        </p>

                    </div>

                    {/* Impresión precisa - Azul */}
                    <div className="tarjeta-beneficio beneficio-azul">

                        <div className="icono-beneficio">

                            <Target size={28} strokeWidth={1.7} />

                        </div>

                        <h3>Impresión precisa</h3>

                        <p>

                            Cuidamos cada detalle durante
                            el proceso de impresión 3D
                            de nuestros productos.

                        </p>

                    </div>

                    {/* Entrega de pedidos - Dorado */}
                    <div className="tarjeta-beneficio beneficio-dorado">

                        <div className="icono-beneficio">

                            <PackageCheck size={28} strokeWidth={1.7} />

                        </div>

                        <h3>Entrega de pedidos</h3>

                        <p>

                            Realizamos el seguimiento de tus
                            productos desde su elaboración
                            hasta la entrega.

                        </p>

                    </div>

                </div>

            </section>


            {/* ==================================
                ¿CÓMO FUNCIONA?
            ================================== */}

            <section
                id="como-funciona"
                className="como-funciona"
            >

                <span className="etiqueta-seccion">
                    NUESTRO PROCESO
                </span>

                <h2>
                    ¿Cómo <span>funciona?</span>
                </h2>

                <p className="descripcion-proceso">

                    De una idea a un producto real
                    en cuatro simples pasos.

                </p>

                {/* Pasos conectados mediante una línea */}
                <div className="pasos-proceso">

                    <div className="tarjeta-paso">

                        <span className="numero-paso">01</span>

                        <h3>Elige tu diseño</h3>

                        <p>

                            Explora nuestro catálogo y selecciona
                            el producto que deseas.

                        </p>

                    </div>

                    <div className="tarjeta-paso">

                        <span className="numero-paso">02</span>

                        <h3>Personaliza tu pedido</h3>

                        <p>

                            Define las características de tu
                            producto y solicita una cotización.

                        </p>

                    </div>

                    <div className="tarjeta-paso">

                        <span className="numero-paso">03</span>

                        <h3>Imprimimos tu diseño</h3>

                        <p>

                            Elaboramos tu producto mediante
                            tecnología de impresión 3D.

                        </p>

                    </div>

                    <div className="tarjeta-paso">

                        <span className="numero-paso">04</span>

                        <h3>Recibe tu producto</h3>

                        <p>

                            Disfruta de tu diseño convertido
                            en un objeto real.

                        </p>

                    </div>

                </div>

            </section>


            {/* ==================================
                NUESTROS MATERIALES
            ================================== */}

            <section
                id="materiales"
                className="materiales-inicio"
            >

                {/* Información ubicada a la izquierda */}
                <div className="informacion-materiales">

                    <span className="etiqueta-seccion">
                        TECNOLOGÍA Y CALIDAD
                    </span>

                    <h2>

                        Los mejores <span>materiales</span>

                    </h2>

                    <p>

                        Cada proyecto necesita un material adecuado.
                        Conoce las diferentes opciones que utilizamos
                        para crear productos funcionales, decorativos
                        y personalizados.

                    </p>

                    <a
                        href="#contacto"
                        className="btn-cotizar"
                    >

                        <MessageCircle size={18} />

                        Solicitar asesoría

                    </a>

                </div>

                {/* Materiales ubicados a la derecha */}
                <div className="lista-materiales">

                    {/* PLA clásico */}
                    <div className="tarjeta-material">

                        <div className="punto-material material-amarillo"></div>

                        <div>

                            <h3>PLA clásico</h3>

                            <p>

                                Ideal para figuras decorativas,
                                miniaturas y modelos personalizados.

                            </p>

                        </div>

                    </div>

                    {/* PETG */}
                    <div className="tarjeta-material">

                        <div className="punto-material material-azul"></div>

                        <div>

                            <h3>PETG</h3>

                            <p>

                                Material resistente, adecuado
                                para piezas funcionales.

                            </p>

                        </div>

                    </div>

                    {/* PLA duprint camaleón */}
                    <div className="tarjeta-material">

                        <div className="punto-material material-camaleon"></div>

                        <div>

                            <h3>PLA duprint camaleón</h3>

                            <p>

                                Material con efectos de color
                                para diseños decorativos y creativos.

                            </p>

                        </div>

                    </div>

                </div>

            </section>


            {/* ==================================
                NOSOTROS
            ================================== */}

            <section id="nosotros" className="nosotros">

                {/* Imagen ubicada a la izquierda */}
                <div className="imagen-nosotros">

                    <img
                        src="/Imagenes/imagen-nosotros.png"
                        alt="Diseño y tecnología de PrintSmart 3D"
                        loading="lazy"
                    />

                </div>

                {/* Información ubicada a la derecha */}
                <div className="informacion-nosotros">

                    <span className="etiqueta-seccion">
                        CONÓCENOS
                    </span>

                    <h2>

                        Creatividad que <span>toma forma</span>

                    </h2>

                    <p>

                        PrintSmart 3D es un proyecto dedicado
                        a ofrecer soluciones de impresión 3D,
                        combinando tecnología, creatividad
                        e innovación para transformar ideas
                        en productos personalizados.

                    </p>

                    <p>

                        Buscamos ofrecer diseños decorativos,
                        figuras coleccionables, piezas funcionales
                        y productos adaptados a las necesidades
                        de nuestros clientes.

                    </p>

                    <a
                        href="#catalogo"
                        className="enlace-nosotros"
                    >

                        Conoce nuestras creaciones

                        <ArrowRight size={18} />

                    </a>

                </div>

            </section>


            {/* ==================================
                CONTACTO
            ================================== */}

            <section id="contacto" className="contacto">

                <span className="etiqueta-seccion">
                    HABLEMOS
                </span>

                <h2>

                    ¿Tienes una <span>idea en mente?</span>

                </h2>

                <p>

                    Estamos aquí para ayudarte a convertir
                    tus ideas en realidad. Descubre todas las
                    posibilidades de la impresión 3D y comienza
                    a construir tu próximo proyecto.

                </p>

                {/* Acceso provisional para solicitar una cotización */}
                <Link
                    to="/login"
                    className="btn-catalogo"
                >

                    <MessageCircle size={19} />

                    Solicitar cotización

                </Link>

            </section>


            {/* ==================================
                PIE DE PÁGINA
            ================================== */}

            <footer className="footer-inicio">

                <div className="contenido-footer">

                    {/* Logo e información de la empresa */}
                    <div className="empresa-footer">

                        <div className="logo-footer">

                            <img
                                src="/Imagenes/logo.jpeg"
                                alt="Logo PrintSmart 3D"
                            />

                            <h3>
                                PrintSmart <span>3D</span>
                            </h3>

                        </div>

                        <p>

                            Tecnología, creatividad e innovación
                            en cada capa.

                        </p>

                    </div>

                    {/* Enlaces del catálogo */}
                    <div className="columna-footer">

                        <h4>Catálogo</h4>

                        <a href="#catalogo">Nuestros productos</a>

                        <a href="#materiales">Materiales</a>

                        <a href="#beneficios">Nuestros beneficios</a>

                    </div>

                    {/* Información empresarial */}
                    <div className="columna-footer">

                        <h4>Empresa</h4>

                        <a href="#nosotros">Sobre nosotros</a>

                        <a href="#como-funciona">¿Cómo funciona?</a>

                        <a href="#contacto">Contacto</a>

                    </div>

                    {/* Acceso al sistema */}
                    <div className="columna-footer">

                        <h4>Acceso</h4>

                        <Link to="/login">
                            Iniciar sesión
                        </Link>

                        <a href="#inicio">
                            Volver al inicio
                        </a>

                    </div>

                </div>

                {/* Información inferior */}
                <div className="footer-inferior">

                    <p>
                        © {new Date().getFullYear()} PrintSmart 3D.
                        Todos los derechos reservados.
                    </p>

                    <p>
                        Diseño e impresión 3D
                    </p>

                </div>

            </footer>

        </div>

    );

}

// Exportamos el componente principal
export default Inicio;
