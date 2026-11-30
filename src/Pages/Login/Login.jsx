
import { useState } from "react";
import { Link } from "react-router-dom";
import "./Login.css";

// Componente de inicio de sesión
function Login() {

    // Guardamos el correo ingresado
    const [correo, setCorreo] = useState("");

    // Guardamos la contraseña ingresada
    const [contrasena, setContrasena] = useState("");

    // Controlamos si la contraseña es visible
    const [mostrarContrasena, setMostrarContrasena] =
        useState(false);

    // Guardamos los mensajes de validación
    const [mensaje, setMensaje] = useState("");

    // Identificamos si el mensaje es de éxito
    const [accesoCorrecto, setAccesoCorrecto] =
        useState(false);

    // Usuarios provisionales para realizar pruebas
    const usuarios = [
        {
            correo: "cliente@printsmart3d.com",
            contrasena: "12345",
            rol: "Cliente"
        },
        {
            correo: "administrador@printsmart3d.com",
            contrasena: "12345",
            rol: "Administrador"
        },
        {
            correo: "operario@printsmart3d.com",
            contrasena: "12345",
            rol: "Operario"
        },
        {
            correo: "tecnico@printsmart3d.com",
            contrasena: "12345",
            rol: "Técnico"
        }
    ];

    // Función para validar el inicio de sesión
    const iniciarSesion = (e) => {

        // Evitamos que la página se recargue
        e.preventDefault();

        setAccesoCorrecto(false);

        // Validamos que los campos estén completos
        if (
            correo.trim() === "" ||
            contrasena.trim() === ""
        ) {

            setMensaje("Todos los campos son obligatorios.");
            return;

        }

        // Buscamos un usuario que coincida con los datos
        const usuarioEncontrado = usuarios.find(
            usuario =>
                usuario.correo === correo.trim().toLowerCase() &&
                usuario.contrasena === contrasena
        );

        // Verificamos si encontramos al usuario
        if (usuarioEncontrado) {

            setAccesoCorrecto(true);

            setMensaje(
                "Inicio de sesión correcto. Rol: " +
                usuarioEncontrado.rol
            );

        } else {

            setMensaje("Correo o contraseña incorrectos.");

        }

    };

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

                        {/* Campo de correo */}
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

                        {/* Mensaje de validación */}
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

                        {/* Botón principal */}
                        <button
                            type="submit"
                            className="login-btn-ingresar"
                        >
                            Iniciar sesión
                        </button>

                    </form>

                    {/* Información de registro */}
                    <p className="login-registro">

                        ¿No tienes una cuenta?{" "}

                        <span>Regístrate próximamente</span>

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

export default Login;
