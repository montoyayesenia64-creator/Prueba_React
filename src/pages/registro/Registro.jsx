
import { useState } from "react";
import { Link } from "react-router-dom";
import "./Registro.css";

// Componente de registro de clientes
function Registro() {

    // Estados para guardar los datos del formulario
    const [nombre, setNombre] = useState("");
    const [correo, setCorreo] = useState("");
    const [telefono, setTelefono] = useState("");
    const [contrasena, setContrasena] = useState("");
    const [confirmarContrasena, setConfirmarContrasena] =
        useState("");

    // Controlamos la visibilidad de las contraseñas
    const [mostrarContrasena, setMostrarContrasena] =
        useState(false);

    // Estados para los mensajes de validación
    const [mensaje, setMensaje] = useState("");
    const [registroCorrecto, setRegistroCorrecto] =
        useState(false);


    // ==========================================
    // FUNCIÓN PARA REGISTRAR AL CLIENTE
    // ==========================================

    const registrarUsuario = (e) => {

        // Evitamos que la página se recargue
        e.preventDefault();

        // Reiniciamos los mensajes
        setMensaje("");
        setRegistroCorrecto(false);

        // Validamos que todos los campos estén completos
        if (
            nombre.trim() === "" ||
            correo.trim() === "" ||
            telefono.trim() === "" ||
            contrasena.trim() === "" ||
            confirmarContrasena.trim() === ""
        ) {

            setMensaje("Todos los campos son obligatorios.");
            return;

        }

        // Validamos que el teléfono tenga 10 números
        if (!/^[0-9]{10}$/.test(telefono.trim())) {

            setMensaje(
                "El teléfono debe contener 10 números."
            );

            return;

        }

        // Validamos la longitud de la contraseña
        if (contrasena.length < 8) {

            setMensaje(
                "La contraseña debe tener mínimo 8 caracteres."
            );

            return;

        }

        // Verificamos que las contraseñas coincidan
        if (contrasena !== confirmarContrasena) {

            setMensaje("Las contraseñas no coinciden.");
            return;

        }

        // Convertimos el correo a minúsculas
        const correoRegistro = correo.trim().toLowerCase();

        // Correos de los usuarios provisionales del Login
        const correosExistentes = [

            "cliente@printsmart3d.com",
            "administrador@printsmart3d.com",
            "operario@printsmart3d.com",
            "tecnico@printsmart3d.com"

        ];

        // Validamos que el correo no esté ocupado
        if (correosExistentes.includes(correoRegistro)) {

            setMensaje("Este correo ya está registrado.");
            return;

        }

        // Creamos los datos provisionales del cliente
        const nuevoUsuario = {

            nombre: nombre.trim(),
            correo: correoRegistro,
            telefono: telefono.trim(),

            // El registro público solo permite clientes
            rol: "Cliente"

        };

        // Por ahora simulamos el registro.
        // La creación real de la cuenta se realizará
        // cuando se conecte el backend.
        // No almacenamos contraseñas en localStorage.

        console.log(
            "Rol asignado:",
            nuevoUsuario.rol
        );

        // Mostramos el mensaje de éxito
        setRegistroCorrecto(true);

        setMensaje(
            "Validación correcta. No se creó una cuenta: el registro real requiere conectar el backend."
        );

        // Limpiamos los campos del formulario
        setNombre("");
        setCorreo("");
        setTelefono("");
        setContrasena("");
        setConfirmarContrasena("");

    };


    // ==========================================
    // DISEÑO DEL FORMULARIO DE REGISTRO
    // ==========================================

    return (

        <main className="registro-contenedor">

            <div className="registro-tarjeta">

                {/* Sección izquierda de presentación */}

                <div className="registro-presentacion">

                    <img
                        src="/Imagenes/logo.jpeg"
                        alt="Logo PrintSmart 3D"
                        className="registro-logo"
                    />

                    <h2>
                        PrintSmart <span>3D</span>
                    </h2>

                    <h3>
                        Tus ideas comienzan aquí
                    </h3>

                    <p>
                        Únete a nuestra comunidad y descubre
                        todas las posibilidades de la
                        impresión 3D.
                    </p>

                </div>


                {/* Sección derecha del formulario */}

                <div className="registro-formulario">

                    <h1>¡Crea tu cuenta!</h1>

                    <p className="registro-subtitulo">
                        Formulario provisional. Puedes validar tus datos;
                        la creación de cuentas requiere conectar el backend.
                    </p>

                    <form onSubmit={registrarUsuario}>

                        {/* Campo de nombre completo */}

                        <div className="registro-campo">

                            <label htmlFor="registro-nombre">
                                Nombre completo
                            </label>

                            <input
                                id="registro-nombre"
                                type="text"
                                placeholder="Ingresa tu nombre completo"
                                value={nombre}
                                onChange={(e) =>
                                    setNombre(e.target.value)
                                }
                                autoComplete="name"
                                required
                            />

                        </div>


                        {/* Campo de correo electrónico */}

                        <div className="registro-campo">

                            <label htmlFor="registro-correo">
                                Correo electrónico
                            </label>

                            <input
                                id="registro-correo"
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


                        {/* Campo de teléfono */}

                        <div className="registro-campo">

                            <label htmlFor="registro-telefono">
                                Teléfono
                            </label>

                            <input
                                id="registro-telefono"
                                type="tel"
                                placeholder="Ingresa tu número de teléfono"
                                value={telefono}
                                onChange={(e) =>
                                    setTelefono(e.target.value)
                                }
                                autoComplete="tel"
                                maxLength={10}
                                required
                            />

                        </div>


                        {/* Campo de contraseña */}

                        <div className="registro-campo">

                            <label htmlFor="registro-contrasena">
                                Contraseña
                            </label>

                            <div className="registro-contrasena">

                                <input
                                    id="registro-contrasena"
                                    type={
                                        mostrarContrasena
                                            ? "text"
                                            : "password"
                                    }
                                    placeholder="Mínimo 8 caracteres"
                                    value={contrasena}
                                    onChange={(e) =>
                                        setContrasena(e.target.value)
                                    }
                                    autoComplete="new-password"
                                    required
                                />

                                {/* Mostrar u ocultar contraseña */}

                                <button
                                    type="button"
                                    className="registro-mostrar"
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


                        {/* Confirmación de contraseña */}

                        <div className="registro-campo">

                            <label htmlFor="registro-confirmar">
                                Confirmar contraseña
                            </label>

                            <input
                                id="registro-confirmar"
                                type={
                                    mostrarContrasena
                                        ? "text"
                                        : "password"
                                }
                                placeholder="Repite tu contraseña"
                                value={confirmarContrasena}
                                onChange={(e) =>
                                    setConfirmarContrasena(
                                        e.target.value
                                    )
                                }
                                autoComplete="new-password"
                                required
                            />

                        </div>


                        {/* Mensajes de validación */}

                        {mensaje && (

                            <p
                                role="status"
                                className={
                                    registroCorrecto
                                        ? "registro-exito"
                                        : "registro-error"
                                }
                            >

                                {mensaje}

                            </p>

                        )}


                        {/* Botón para crear la cuenta */}

                        <button
                            type="submit"
                            className="registro-btn-crear"
                        >

                            Crear cuenta

                        </button>

                    </form>


                    {/* Enlace hacia el inicio de sesión */}

                    <p className="registro-login">

                        ¿Ya tienes una cuenta?{" "}

                        <Link to="/login">
                            Inicia sesión
                        </Link>

                    </p>


                    {/* Enlace hacia la página principal */}

                    <Link
                        to="/"
                        className="registro-volver"
                    >

                        ← Volver al inicio

                    </Link>

                </div>

            </div>

        </main>

    );

}

// Exportamos el componente Registro
export default Registro;
