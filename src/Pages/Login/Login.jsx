
import { useState } from "react";
import { Link } from "react-router-dom";
import "./Login.css";


// ==========================================
// COMPONENTE DE INICIO DE SESIÓN
// ==========================================

function Login() {

    // Guardamos el correo ingresado
    const [correo, setCorreo] = useState("");

    // Guardamos la contraseña ingresada
    const [contrasena, setContrasena] =
        useState("");

    // Controlamos la visibilidad de la contraseña
    const [mostrarContrasena, setMostrarContrasena] =
        useState(false);

    // Guardamos los mensajes de validación
    const [mensaje, setMensaje] = useState("");

    // Identificamos si el acceso fue correcto
    const [accesoCorrecto, setAccesoCorrecto] =
        useState(false);


    // ======================================
    // USUARIOS PROVISIONALES
    // ======================================

    // Usuarios utilizados para realizar pruebas
    // antes de conectar la base de datos

    const usuarios = [

        {
            id: 1,
            correo: "cliente@printsmart3d.com",
            contrasena: "12345",
            rol: "Cliente"
        },

        {
            id: 2,
            correo: "administrador@printsmart3d.com",
            contrasena: "12345",
            rol: "Administrador"
        },

        {
            id: 3,
            correo: "operario@printsmart3d.com",
            contrasena: "12345",
            rol: "Operario"
        },

        {
            id: 4,
            correo: "tecnico@printsmart3d.com",
            contrasena: "12345",
            rol: "Técnico"
        }

    ];


    // ======================================
    // RUTAS PROVISIONALES SEGÚN EL ROL
    // ======================================

    // Estas rutas se confirmarán cuando se
    // integren las ramas de los compañeros

    const rutasPorRol = {

        Cliente: "/cliente",

        Administrador: "/administrador",

        Operario: "/operario",

        Técnico: "/tecnico"

    };


    // ======================================
    // VALIDACIÓN DEL INICIO DE SESIÓN
    // ======================================

    const iniciarSesion = (e) => {

        // Evitamos que la página se recargue
        e.preventDefault();

        // Reiniciamos los mensajes
        setAccesoCorrecto(false);
        setMensaje("");


        // Validamos los campos obligatorios

        if (
            correo.trim() === "" ||
            contrasena.trim() === ""
        ) {

            setMensaje(
                "Todos los campos son obligatorios."
            );

            return;

        }


        // Buscamos un usuario que coincida
        // con el correo y la contraseña

        const usuarioEncontrado = usuarios.find(

            (usuario) =>

                usuario.correo ===
                    correo.trim().toLowerCase() &&

                usuario.contrasena === contrasena

        );


        // ==================================
        // CREDENCIALES INCORRECTAS
        // ==================================

        if (!usuarioEncontrado) {

            setMensaje(
                "Correo o contraseña incorrectos."
            );

            return;

        }


        // ==================================
        // CREDENCIALES CORRECTAS
        // ==================================

        // Obtenemos la ruta correspondiente al rol

        const rutaDestino =
            rutasPorRol[usuarioEncontrado.rol];


        // Creamos los datos de la sesión
        // No almacenamos la contraseña

        const usuarioSesion = {

            id: usuarioEncontrado.id,

            correo: usuarioEncontrado.correo,

            rol: usuarioEncontrado.rol,

            ruta: rutaDestino

        };


        // Guardamos provisionalmente la sesión

        localStorage.setItem(

            "usuarioPrintSmart",

            JSON.stringify(usuarioSesion)

        );


        // Mostramos el mensaje de éxito

        setAccesoCorrecto(true);

        setMensaje(

            "Inicio de sesión correcto. Rol: " +
            usuarioEncontrado.rol

        );


        // Limpiamos la contraseña ingresada

        setContrasena("");


        // ==================================
        // REDIRECCIÓN PENDIENTE
        // ==================================

        // Mostramos el rol y la ruta en la consola

        console.log(
            "Rol identificado:",
            usuarioEncontrado.rol
        );

        console.log(
            "Ruta de destino:",
            rutaDestino
        );


        // La redirección se realizará cuando
        // se integren las ramas del proyecto.

    };


    // ======================================
    // DISEÑO DEL INICIO DE SESIÓN
    // ======================================

    return (

        <main className="login-contenedor">

            <div className="login-tarjeta">

                {/* Sección izquierda de presentación */}

                <div className="login-presentacion">

                    <img
                        src="/Imagenes/logo.jpeg"
                        alt="Logo PrintSmart 3D"
                        className="login-logo"
                    />

                    <h2>
                        PrintSmart <span>3D</span>
                    </h2>

                    <h3>
                        Transformamos tus ideas en realidad
                    </h3>

                    <p>
                        Tecnología, creatividad e innovación
                        en cada impresión.
                    </p>

                </div>


                {/* Sección derecha del formulario */}

                <div className="login-formulario">

                    <h1>¡Bienvenido!</h1>

                    <p className="login-subtitulo">

                        Inicia sesión en tu cuenta.

                    </p>


                    {/* Formulario de inicio de sesión */}

                    <form onSubmit={iniciarSesion}>

                        {/* Campo de correo electrónico */}

                        <div className="login-campo">

                            <label htmlFor="correo">

                                Correo electrónico

                            </label>

                            <input
                                id="correo"
                                type="email"
                                placeholder="correo@ejemplo.com"
                                value={correo}
                                onChange={(e) =>
                                    setCorreo(e.target.value)
                                }
                                autoComplete="email"
                                required
                            />

                        </div>


                        {/* Campo de contraseña */}

                        <div className="login-campo">

                            <label htmlFor="contrasena">

                                Contraseña

                            </label>

                            <div className="login-contrasena">

                                <input
                                    id="contrasena"
                                    type={
                                        mostrarContrasena
                                            ? "text"
                                            : "password"
                                    }
                                    placeholder="Ingresa tu contraseña"
                                    value={contrasena}
                                    onChange={(e) =>
                                        setContrasena(e.target.value)
                                    }
                                    autoComplete="current-password"
                                    required
                                />


                                {/* Mostrar u ocultar contraseña */}

                                <button
                                    type="button"
                                    className="login-mostrar"
                                    onClick={() =>
                                        setMostrarContrasena(
                                            !mostrarContrasena
                                        )
                                    }
                                >

                                    {mostrarContrasena
                                        ? "Ocultar"
                                        : "Mostrar"}

                                </button>

                            </div>

                        </div>


                        {/* Mensajes de validación */}

                        {mensaje && (

                            <p
                                role="status"
                                className={
                                    accesoCorrecto
                                        ? "login-exito"
                                        : "login-error"
                                }
                            >

                                {mensaje}

                            </p>

                        )}


                        {/* Botón de inicio de sesión */}

                        <button
                            type="submit"
                            className="login-btn-ingresar"
                        >

                            Iniciar sesión

                        </button>

                    </form>


                    {/* Enlace para crear una cuenta */}

                    <p className="login-registro">

                        ¿No tienes una cuenta?{" "}

                        <Link
                            to="/registro"
                            className="login-enlace-registro"
                        >

                            Regístrate

                        </Link>

                    </p>


                    {/* Regresar a la página principal */}

                    <Link
                        to="/"
                        className="login-volver"
                    >

                        ← Volver al inicio

                    </Link>

                </div>

            </div>

        </main>

    );

}

// Exportamos el componente Login
export default Login;
