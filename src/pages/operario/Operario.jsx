/* GUIA DE UBICACION
 * Módulo: Operario; estructura del área.
 * Este archivo: Menú, cabecera, notificaciones, perfil y espacio Outlet de páginas hijas.
 * Se abre desde: Ruta padre /operario y sus rutas hijas en src/App.jsx.
 * Cambiar aquí: modulos; sidebarCollapsed; notificaciones; leerNombreOperario; marcarComoLeida.
 * Revisar también: src/pages/operario/Operario.css; src/pages/configuracion/Configuracion.jsx; src/utils/session.js.
 * Datos e impacto: Lee printsmart_nombre_operario y el evento printsmart_nombre_actualizado; notificaciones de ejemplo en memoria.
 * Índice: src/UBICACION_DEL_CODIGO.md.
 * Alcance de esta guía: orientación; preservar la lógica y el aislamiento del módulo.
 * FIN GUIA DE UBICACION */
import { useState, useEffect } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { clearSession, getSession } from "../../utils/session.js";
import {
  LayoutDashboard,
  ClipboardList,
  Printer,
  Package,
  Calculator,
  Settings,
  LogOut,
  Bell,
  ChevronLeft,
  ChevronRight,
  X,
  CheckCheck,
  AlertTriangle,
  PackageCheck,
  Clock,
  Eye,
  ArrowLeft,
} from "lucide-react";

import "./Operario.css";

function leerNombreOperario() {
  const nombreSesion = getSession()?.name || "Usuario";
  try {
    return (
      localStorage.getItem("printsmart_nombre_operario")?.trim() || nombreSesion
    );
  } catch {
    return nombreSesion;
  }
}

function Operario() {
  const navigate = useNavigate();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mostrarNotificaciones, setMostrarNotificaciones] = useState(false);
  const [notificacionSeleccionada, setNotificacionSeleccionada] =
    useState(null);

  // Nombre del operario guardado
  const [nombreOperario, setNombreOperario] = useState(leerNombreOperario);

  // Actualizar el nombre del perfil superior
  useEffect(() => {
    const actualizarNombre = () => {
      setNombreOperario(leerNombreOperario());
    };

    // Escuchar cambios realizados desde Configuración
    window.addEventListener("printsmart_nombre_actualizado", actualizarNombre);

    // Escuchar cambios de almacenamiento
    window.addEventListener("storage", actualizarNombre);

    // Comprobar el nombre al regresar a la pestaña
    window.addEventListener("focus", actualizarNombre);

    return () => {
      window.removeEventListener(
        "printsmart_nombre_actualizado",
        actualizarNombre,
      );

      window.removeEventListener("storage", actualizarNombre);
      window.removeEventListener("focus", actualizarNombre);
    };
  }, []);

  const [notificaciones, setNotificaciones] = useState([
    {
      id: 1,
      titulo: "Stock bajo de material",
      mensaje: "El material PLA Premium - Jet Black tiene pocas existencias.",
      detalle:
        "El inventario de PLA Premium - Jet Black se encuentra por debajo de la cantidad mínima establecida. Actualmente hay 80 gramos disponibles y se recomienda realizar una reposición para evitar inconvenientes en los próximos trabajos de impresión.",
      tiempo: "Hace 5 minutos",
      tipo: "alerta",
      leida: false,
    },
    {
      id: 2,
      titulo: "Reposición de material",
      mensaje: "Recuerda revisar el inventario de PETG azul.",
      detalle:
        "El material PETG azul necesita una revisión de inventario. Se recomienda verificar la cantidad disponible y programar una reposición antes de iniciar nuevos trabajos que requieran este material.",
      tiempo: "Hace 20 minutos",
      tipo: "reposicion",
      leida: false,
    },
    {
      id: 3,
      titulo: "Nuevo pedido pendiente",
      mensaje: "Hay un pedido pendiente de revisión.",
      detalle:
        "Se ha registrado un nuevo pedido que requiere revisión por parte del operario. Ingresa al apartado Pedidos para consultar sus características y verificar la información antes de continuar con el proceso.",
      tiempo: "Hace 1 hora",
      tipo: "pedido",
      leida: false,
    },
  ]);

  const cantidadNoLeidas = notificaciones.filter(
    (notificacion) => !notificacion.leida,
  ).length;

  const modulos = [
    {
      nombre: "Inicio",
      ruta: "/operario",
      icono: <LayoutDashboard size={20} />,
    },
    {
      nombre: "Pedidos",
      ruta: "/operario/pedidos",
      icono: <ClipboardList size={20} />,
    },
    {
      nombre: "Impresiones",
      ruta: "/operario/impresiones",
      icono: <Printer size={20} />,
    },
    {
      nombre: "Materiales",
      ruta: "/operario/materiales",
      icono: <Package size={20} />,
    },
    {
      nombre: "Cálculos",
      ruta: "/operario/calculos",
      icono: <Calculator size={20} />,
    },
    {
      nombre: "Configuración",
      ruta: "/operario/configuracion",
      icono: <Settings size={20} />,
    },
  ];

  const marcarComoLeida = (id) => {
    setNotificaciones((anteriores) =>
      anteriores.map((notificacion) =>
        notificacion.id === id
          ? { ...notificacion, leida: true }
          : notificacion,
      ),
    );
  };

  const marcarTodasComoLeidas = () => {
    setNotificaciones((anteriores) =>
      anteriores.map((notificacion) => ({
        ...notificacion,
        leida: true,
      })),
    );

    if (notificacionSeleccionada) {
      setNotificacionSeleccionada({
        ...notificacionSeleccionada,
        leida: true,
      });
    }
  };

  const abrirNotificacion = (notificacion) => {
    setNotificacionSeleccionada({ ...notificacion, leida: true });
    marcarComoLeida(notificacion.id);
  };

  const cerrarNotificaciones = () => {
    setMostrarNotificaciones(false);
    setNotificacionSeleccionada(null);
  };

  const obtenerIcono = (tipo, tamanio = 21) => {
    if (tipo === "alerta") {
      return <AlertTriangle size={tamanio} />;
    }

    if (tipo === "reposicion") {
      return <PackageCheck size={tamanio} />;
    }

    return <ClipboardList size={tamanio} />;
  };

  return (
    <div
      className={`operario-layout ${sidebarCollapsed ? "sidebar-collapsed" : ""}`}
    >
      {/* MENÚ LATERAL */}
      <aside className="operario-sidebar">
        <div className="sidebar-logo">
          <img src="/Imagenes/logo.jpeg" alt="PrintSmart3D" />
          {!sidebarCollapsed && <span>PrintSmart3D</span>}
        </div>

        <nav className="sidebar-menu" aria-label="Módulos del operario">
          {modulos.map((modulo) => (
            <NavLink
              key={modulo.nombre}
              to={modulo.ruta}
              aria-label={modulo.nombre}
              end={modulo.nombre === "Inicio"}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
              title={sidebarCollapsed ? modulo.nombre : ""}
            >
              {modulo.icono}
              {!sidebarCollapsed && <span>{modulo.nombre}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button
            type="button"
            className="sidebar-link logout-btn"
            onClick={() => {
              clearSession();
              navigate("/login", { replace: true });
            }}
            aria-label="Cerrar sesión"
          >
            <LogOut size={20} />
            {!sidebarCollapsed && <span>Cerrar sesión</span>}
          </button>

          <button
            type="button"
            className="sidebar-collapse-btn"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            aria-label={sidebarCollapsed ? "Expandir menú" : "Contraer menú"}
            aria-expanded={!sidebarCollapsed}
          >
            {sidebarCollapsed ? (
              <ChevronRight size={20} />
            ) : (
              <ChevronLeft size={20} />
            )}
          </button>
        </div>
      </aside>

      {/* ÁREA PRINCIPAL */}
      <div className="operario-main">
        {/* BARRA SUPERIOR */}
        <header className="operario-header">
          <div className="header-left">
            <h2>Panel del operario</h2>
          </div>

          <div className="header-right">
            {/* NOTIFICACIONES */}
            <div className="notificaciones-container">
              <button
                type="button"
                className="notification-btn"
                aria-label="Mostrar notificaciones"
                aria-expanded={mostrarNotificaciones}
                onClick={() => {
                  setMostrarNotificaciones(!mostrarNotificaciones);
                  setNotificacionSeleccionada(null);
                }}
              >
                <Bell size={21} />

                {cantidadNoLeidas > 0 && (
                  <span className="notification-count">{cantidadNoLeidas}</span>
                )}
              </button>

              {mostrarNotificaciones && (
                <div className="notificaciones-panel">
                  <div className="notificaciones-header">
                    <div>
                      <h3>Centro de notificaciones</h3>
                      <p>Tienes {cantidadNoLeidas} avisos pendientes</p>
                    </div>

                    <button
                      type="button"
                      className="cerrar-notificaciones"
                      onClick={cerrarNotificaciones}
                      aria-label="Cerrar notificaciones"
                    >
                      <X size={19} />
                    </button>
                  </div>

                  <div className="notificaciones-acciones">
                    <button
                      type="button"
                      onClick={marcarTodasComoLeidas}
                      disabled={cantidadNoLeidas === 0}
                    >
                      <CheckCheck size={15} />
                      Marcar todas como leídas
                    </button>
                  </div>

                  <div className="notificaciones-lista">
                    {notificacionSeleccionada ? (
                      <div className="notificacion-detalle">
                        <button
                          type="button"
                          className="volver-notificaciones"
                          onClick={() => setNotificacionSeleccionada(null)}
                        >
                          <ArrowLeft size={17} />
                          Volver a notificaciones
                        </button>

                        <div
                          className={`detalle-icono detalle-${notificacionSeleccionada.tipo}`}
                        >
                          {obtenerIcono(notificacionSeleccionada.tipo, 30)}
                        </div>

                        <span className="detalle-etiqueta">
                          {notificacionSeleccionada.tipo === "alerta"
                            ? "ALERTA DE INVENTARIO"
                            : notificacionSeleccionada.tipo === "reposicion"
                              ? "REPOSICIÓN DE MATERIAL"
                              : "INFORMACIÓN DE PEDIDOS"}
                        </span>

                        <h3>{notificacionSeleccionada.titulo}</h3>

                        <p className="detalle-descripcion">
                          {notificacionSeleccionada.detalle}
                        </p>

                        <div className="detalle-informacion">
                          <div>
                            <Clock size={17} />
                            <span>{notificacionSeleccionada.tiempo}</span>
                          </div>

                          <div>
                            <Eye size={17} />
                            <span>
                              {notificacionSeleccionada.leida
                                ? "Notificación leída"
                                : "Pendiente de lectura"}
                            </span>
                          </div>
                        </div>

                        {!notificacionSeleccionada.leida && (
                          <button
                            type="button"
                            className="detalle-marcar-leida"
                            onClick={() => {
                              marcarComoLeida(notificacionSeleccionada.id);
                              setNotificacionSeleccionada({
                                ...notificacionSeleccionada,
                                leida: true,
                              });
                            }}
                          >
                            <CheckCheck size={17} />
                            Marcar como leída
                          </button>
                        )}
                      </div>
                    ) : (
                      <>
                        {notificaciones.length === 0 ? (
                          <p className="sin-notificaciones">
                            No tienes notificaciones.
                          </p>
                        ) : (
                          notificaciones.map((notificacion) => (
                            <button
                              type="button"
                              key={notificacion.id}
                              className={`notificacion-tarjeta ${
                                !notificacion.leida ? "tarjeta-no-leida" : ""
                              }`}
                              onClick={() => abrirNotificacion(notificacion)}
                            >
                              <div
                                className={`tarjeta-icono tarjeta-icono-${notificacion.tipo}`}
                              >
                                {obtenerIcono(notificacion.tipo)}
                              </div>

                              <div className="tarjeta-contenido">
                                <div className="tarjeta-titulo">
                                  <strong>{notificacion.titulo}</strong>

                                  {!notificacion.leida && (
                                    <span className="tarjeta-punto"></span>
                                  )}
                                </div>

                                <p>{notificacion.mensaje}</p>

                                <span className="tarjeta-tiempo">
                                  <Clock size={12} />
                                  {notificacion.tiempo}
                                </span>
                              </div>

                              <span className="tarjeta-flecha">›</span>
                            </button>
                          ))
                        )}
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* PERFIL DEL OPERARIO */}
            <button
              type="button"
              className="operario-profile"
              onClick={() => navigate("/operario/configuracion")}
              title="Ir a configuración del perfil"
            >
              <div className="profile-avatar">
                {nombreOperario.charAt(0).toUpperCase()}
              </div>

              <div className="profile-info">
                <strong>{nombreOperario}</strong>
                <span>OPERARIO</span>
              </div>
            </button>
          </div>
        </header>

        {/* CONTENIDO DE CADA PÁGINA */}
        <main className="operario-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default Operario;
