
import { useState } from "react";
import { getSession } from "../../utils/session.js";

import {
    User,
    Lock,
    Bell,
    Save
} from "lucide-react";

import "./Configuracion.css";

function leerNombreOperario() {
    const nombreSesion = getSession()?.name || "Usuario";
    try {
        return localStorage.getItem("printsmart_nombre_operario")?.trim() || nombreSesion;
    } catch {
        return nombreSesion;
    }
}

function Configuracion() {

    // Información provisional del operario
    const [nombre, setNombre] = useState(
        leerNombreOperario
    );

    const [correo, setCorreo] = useState(
        () => getSession()?.email || ""
    );

    const [telefono, setTelefono] = useState("");

    // Guardamos el nombre que aparece en el perfil
    const [nombrePerfil, setNombrePerfil] = useState(
        leerNombreOperario
    );

    // Preferencias de notificaciones
    const [notificacionesPedidos, setNotificacionesPedidos] =
        useState(true);

    const [notificacionesImpresiones, setNotificacionesImpresiones] =
        useState(true);

    const [notificacionesInventario, setNotificacionesInventario] =
        useState(true);

    // Guardamos los cambios de información personal
    const guardarPerfil = (e) => {

        e.preventDefault();

        if (
            nombre.trim() === "" ||
            correo.trim() === "" ||
            telefono.trim() === ""
        ) {

            alert("Completa todos los campos.");
            return;

        }

        if (!/^\d{10}$/.test(telefono)) {

            alert("El teléfono debe contener 10 números.");
            return;

        }

        // Actualizamos el nombre visible del perfil
        const nuevoNombre = nombre.trim();

        // Guardamos el nombre para conservarlo al actualizar la página
        try {
            localStorage.setItem("printsmart_nombre_operario", nuevoNombre);
        } catch {
            alert("No se pudo guardar el perfil. Comprueba los permisos de almacenamiento del navegador.");
            return;
        }
        setNombrePerfil(nuevoNombre);

        // Avisamos al encabezado que el nombre cambió
        window.dispatchEvent(new Event("printsmart_nombre_actualizado"));

        alert("Información personal actualizada correctamente.");

    };

    // Confirmamos las preferencias seleccionadas
    const guardarNotificaciones = () => {

        alert("Preferencias de notificaciones actualizadas.");

    };

    return (

        <div className="configuracion-contenedor">

            {/* Encabezado del módulo */}
            <div className="configuracion-encabezado">

                <h1 className="page-title">
                    Configuración
                </h1>

                <p className="page-subtitle">
                    Administra tu información personal y
                    preferencias de usuario.
                </p>

            </div>

            {/* INFORMACIÓN PERSONAL */}
            <section className="dashboard-card configuracion-card">

                <div className="card-header">

                    <div className="card-title-group">

                        <User />

                        <h2 className="card-title">
                            Información personal
                        </h2>

                    </div>

                </div>

                {/* Información del perfil */}
                <div className="configuracion-perfil">

                    <div className="configuracion-avatar">
                        {nombrePerfil.charAt(0).toUpperCase()}
                    </div>

                    <div>

                        <h3>{nombrePerfil}</h3>

                        <p>OPERARIO</p>

                    </div>

                </div>

                {/* Formulario de información personal */}
                <form onSubmit={guardarPerfil}>

                    <div className="configuracion-grid">

                        {/* Nombre del usuario */}
                        <div className="configuracion-campo">

                            <label htmlFor="nombre-operario">
                                Nombre completo
                            </label>

                            <input
                                id="nombre-operario"
                                type="text"
                                placeholder="Ingresa tu nombre"
                                value={nombre}
                                onChange={e => setNombre(e.target.value)}
                                required
                            />

                        </div>

                        {/* Correo electrónico */}
                        <div className="configuracion-campo">

                            <label htmlFor="correo-operario">
                                Correo electrónico
                            </label>

                            <input
                                id="correo-operario"
                                type="email"
                                placeholder="Ingresa tu correo"
                                value={correo}
                                onChange={e => setCorreo(e.target.value)}
                                required
                            />

                        </div>

                        {/* Número de teléfono */}
                        <div className="configuracion-campo">

                            <label htmlFor="telefono-operario">
                                Teléfono
                            </label>

                            <input
                                id="telefono-operario"
                                type="tel"
                                placeholder="Número de teléfono"
                                value={telefono}
                                maxLength={10}
                                onChange={e =>
                                    setTelefono(e.target.value)
                                }
                                required
                            />

                        </div>

                        {/* El rol no puede ser modificado */}
                        <div className="configuracion-campo">

                            <label>Rol</label>

                            <input
                                type="text"
                                value="Operario"
                                readOnly
                            />

                        </div>

                    </div>

                    {/* Botón para guardar la información */}
                    <div className="configuracion-botones">

                        <button
                            type="submit"
                            className="primary-btn configuracion-btn"
                        >

                            <Save />

                            Guardar cambios

                        </button>

                    </div>

                </form>

            </section>

            {/* SEGURIDAD */}
            <section className="dashboard-card configuracion-card">

                <div className="card-header">

                    <div className="card-title-group">

                        <Lock />

                        <h2 className="card-title">
                            Seguridad
                        </h2>

                    </div>

                </div>

                <p className="configuracion-descripcion">
                    Administra la contraseña de tu cuenta.
                </p>

                {/* Campo de contraseña actual */}
                <div className="configuracion-campo">

                    <label>Contraseña actual</label>

                    <input
                        type="password"
                        placeholder="Ingresa tu contraseña actual"
                        disabled
                    />

                </div>

                <div className="configuracion-grid">

                    {/* Nueva contraseña */}
                    <div className="configuracion-campo">

                        <label>Nueva contraseña</label>

                        <input
                            type="password"
                            placeholder="Ingresa una nueva contraseña"
                            disabled
                        />

                    </div>

                    {/* Confirmación de contraseña */}
                    <div className="configuracion-campo">

                        <label>Confirmar contraseña</label>

                        <input
                            type="password"
                            placeholder="Confirma tu contraseña"
                            disabled
                        />

                    </div>

                </div>

                {/* Mensaje provisional de seguridad */}
                <p className="configuracion-aviso">
                    El cambio de contraseña estará disponible
                    cuando se integre el inicio de sesión.
                </p>

                <div className="configuracion-botones">

                    <button
                        className="primary-btn configuracion-btn"
                        disabled
                    >

                        <Lock />

                        Cambiar contraseña

                    </button>

                </div>

            </section>

            {/* NOTIFICACIONES */}
            <section className="dashboard-card configuracion-card">

                <div className="card-header">

                    <div className="card-title-group">

                        <Bell />

                        <h2 className="card-title">
                            Preferencias de notificaciones
                        </h2>

                    </div>

                </div>

                <p className="configuracion-descripcion">
                    Selecciona las notificaciones que deseas recibir.
                </p>

                {/* Notificaciones de pedidos */}
                <div className="configuracion-notificacion">

                    <div>

                        <h3>Notificaciones de pedidos</h3>

                        <p>
                            Avisos sobre nuevos pedidos de impresión.
                        </p>

                    </div>

                    <label className="configuracion-switch">

                        <input
                            type="checkbox"
                            aria-label="Notificaciones de pedidos"
                            checked={notificacionesPedidos}
                            onChange={e =>
                                setNotificacionesPedidos(e.target.checked)
                            }
                        />

                        <span className="configuracion-switch-barra">
                        </span>

                    </label>

                </div>

                {/* Notificaciones de impresiones */}
                <div className="configuracion-notificacion">

                    <div>

                        <h3>Notificaciones de impresiones</h3>

                        <p>
                            Avisos sobre los trabajos de impresión.
                        </p>

                    </div>

                    <label className="configuracion-switch">

                        <input
                            type="checkbox"
                            aria-label="Notificaciones de impresiones"
                            checked={notificacionesImpresiones}
                            onChange={e =>
                                setNotificacionesImpresiones(e.target.checked)
                            }
                        />

                        <span className="configuracion-switch-barra">
                        </span>

                    </label>

                </div>

                {/* Alertas de inventario */}
                <div className="configuracion-notificacion">

                    <div>

                        <h3>Alertas de inventario</h3>

                        <p>
                            Avisos sobre materiales con stock bajo.
                        </p>

                    </div>

                    <label className="configuracion-switch">

                        <input
                            type="checkbox"
                            aria-label="Alertas de inventario"
                            checked={notificacionesInventario}
                            onChange={e =>
                                setNotificacionesInventario(e.target.checked)
                            }
                        />

                        <span className="configuracion-switch-barra">
                        </span>

                    </label>

                </div>

                {/* Guardamos las preferencias */}
                <div className="configuracion-botones">

                    <button
                        className="primary-btn configuracion-btn"
                        onClick={guardarNotificaciones}
                    >

                        <Save />

                        Guardar preferencias

                    </button>

                </div>

            </section>

        </div>

    );

}

export default Configuracion;
