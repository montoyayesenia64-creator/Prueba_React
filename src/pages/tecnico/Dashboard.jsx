/* GUIA DE UBICACION
 * Módulo: Técnico; panel principal.
 * Este archivo: Indicadores y actividad de impresoras, diagnósticos y mantenimientos.
 * Se abre desde: Ruta /tecnico, dentro del Layout técnico.
 * Cambiar aquí: cargarInformacion; impresorasActivas; mantenimientosPendientes; actividad; mostrarActividad.
 * Revisar también: src/components/tecnico/Layout.jsx; src/styles/tecnico/Dashboard.css.
 * Datos e impacto: Lee las claves locales impresoras, diagnosticos y mantenimientos; no consulta equipos físicos.
 * Índice: src/UBICACION_DEL_CODIGO.md.
 * Alcance de esta guía: orientación; preservar la lógica y el aislamiento del módulo.
 * FIN GUIA DE UBICACION */
import { useEffect, useState } from "react";
import {
  CalendarDays,
  Printer,
  Wrench,
  Stethoscope,
  ClipboardCheck,
  ClipboardList,
  Activity,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";

import "../../styles/tecnico/Dashboard.css";

function leerDatos(clave) {
  try {
    const datos = JSON.parse(localStorage.getItem(clave) || "[]");
    return Array.isArray(datos) ? datos : [];
  } catch {
    return [];
  }
}

function obtenerOrden(item) {
  const id = Number(item.id);

  if (Number.isFinite(id) && id > 0) return id;

  const fecha = new Date(
    item.fechaRegistro || item.fechaInicio || item.fechaFinalizacion || 0,
  ).getTime();

  return Number.isFinite(fecha) ? fecha : 0;
}

function fechaActual() {
  return new Date().toLocaleDateString("es-CO", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function Dashboard() {
  const [impresoras, setImpresoras] = useState(() => leerDatos("impresoras"));
  const [diagnosticos, setDiagnosticos] = useState(() =>
    leerDatos("diagnosticos"),
  );
  const [mantenimientos, setMantenimientos] = useState(() =>
    leerDatos("mantenimientos"),
  );
  const [fecha, setFecha] = useState(fechaActual);

  const [modalActividadAbierto, setModalActividadAbierto] = useState(false);

  useEffect(() => {
    function cargarInformacion() {
      setImpresoras(leerDatos("impresoras"));
      setDiagnosticos(leerDatos("diagnosticos"));
      setMantenimientos(leerDatos("mantenimientos"));
      setFecha(fechaActual());
    }

    function actualizarAlVolver() {
      if (document.visibilityState === "visible") {
        cargarInformacion();
      }
    }

    window.addEventListener("focus", cargarInformacion);
    window.addEventListener("storage", cargarInformacion);
    document.addEventListener("visibilitychange", actualizarAlVolver);

    return () => {
      window.removeEventListener("focus", cargarInformacion);
      window.removeEventListener("storage", cargarInformacion);
      document.removeEventListener("visibilitychange", actualizarAlVolver);
    };
  }, []);

  const impresorasActivas = impresoras.filter((item) => item.activa !== false);

  const mantenimientosPendientes = mantenimientos.filter(
    (item) => item.estado === "Programado" || item.estado === "En proceso",
  );

  const diagnosticosPendientes = diagnosticos.filter(
    (item) => item.estado === "Pendiente",
  );

  const pruebasPendientes = mantenimientos.filter(
    (item) =>
      item.resultadoPrueba === "Pendiente" && item.estado !== "Finalizado",
  );

  const actividad = [
    ...diagnosticos.map((item) => ({
      id: `diagnostico-${item.id}`,
      orden: obtenerOrden(item),
      codigo: item.codigo,
      equipo: item.impresora || "Impresora sin identificar",
      descripcion: item.falla || "Diagnóstico registrado",
      tipo: "Diagnóstico",
      estado: item.estado || "Sin estado",
      fecha: item.fechaRegistro || "Sin fecha",
    })),

    ...mantenimientos.map((item) => ({
      id: `mantenimiento-${item.id}`,
      orden: obtenerOrden(item),
      codigo: item.codigo,
      equipo: item.impresora || "Impresora sin identificar",
      descripcion:
        item.descripcion || `${item.tipo || "Mantenimiento"} registrado`,
      tipo: "Mantenimiento",
      estado: item.estado || "Sin estado",
      fecha: item.fechaRegistro || "Sin fecha",
    })),
  ]
    .sort((a, b) => b.orden - a.orden)
    .slice(0, 10000);

  function cerrarModalActividad() {
    setModalActividadAbierto(false);
  }

  function obtenerClaseEstado(estado) {
    return estado.toLowerCase().replaceAll(" ", "-").replace("ó", "o");
  }

  function mostrarActividad(item) {
    return (
      <tr key={item.id}>
        <td>
          <strong className="dashboard-codigo">
            {item.codigo || "Sin código"}
          </strong>
        </td>

        <td>
          <div className="dashboard-tipo-actividad">
            <span
              className={
                item.tipo === "Diagnóstico"
                  ? "dashboard-tipo-icono diagnostico"
                  : "dashboard-tipo-icono mantenimiento"
              }
            >
              {item.tipo === "Diagnóstico" ? (
                <ClipboardList size={17} />
              ) : (
                <Wrench size={17} />
              )}
            </span>

            <div>
              <strong>{item.tipo}</strong>
              <small>{item.descripcion}</small>
            </div>
          </div>
        </td>

        <td>{item.equipo}</td>

        <td>
          <span
            className={`dashboard-estado estado-${obtenerClaseEstado(item.estado)}`}
          >
            {item.estado}
          </span>
        </td>

        <td className="dashboard-fecha-tabla">{item.fecha}</td>
      </tr>
    );
  }

  return (
    <div className="dashboard-tecnico">
      {/* Encabezado principal */}

      <section className="dashboard-hero">
        <div className="dashboard-hero-contenido">
          <span className="dashboard-hero-etiqueta">
            <Activity size={14} />
            CENTRO DE CONTROL TÉCNICO
          </span>

          <h1>Todo bajo control.</h1>

          <p>
            Gestiona tus impresoras, supervisa los diagnósticos y mantén al día
            las intervenciones técnicas.
          </p>

          <div className="dashboard-hero-fecha">
            <CalendarDays size={16} />
            <span>{fecha}</span>
          </div>

          <Link to="/tecnico/impresoras" className="dashboard-hero-boton">
            Explorar impresoras
            <ArrowUpRight size={17} />
          </Link>
        </div>

        <div className="dashboard-hero-resumen">
          <div className="dashboard-hero-circulo">
            <Printer size={35} />
          </div>

          <span>Equipos activos</span>

          <strong>{impresorasActivas.length}</strong>

          <div className="dashboard-hero-linea" />

          <div className="dashboard-hero-dato">
            <CheckCircle2 size={16} />
            <span>Inventario operativo</span>
          </div>

          <div className="dashboard-hero-dato">
            <Clock3 size={16} />
            <span>
              {mantenimientosPendientes.length} intervenciones abiertas
            </span>
          </div>
        </div>

        <div className="dashboard-hero-decoracion" />
      </section>

      {/* Indicadores */}

      <section className="dashboard-seccion">
        <div className="dashboard-seccion-encabezado">
          <div>
            <span className="dashboard-seccion-etiqueta">VISTA GENERAL</span>

            <h2>Resumen del área técnica</h2>
          </div>

          <span className="dashboard-datos-actualizados">
            <span />
            Datos del sistema
          </span>
        </div>

        <div className="dashboard-indicadores">
          <Link
            to="/tecnico/impresoras"
            className="dashboard-tarjeta tarjeta-impresoras"
          >
            <div className="dashboard-tarjeta-arriba">
              <div className="dashboard-tarjeta-icono">
                <Printer size={23} />
              </div>

              <ArrowUpRight size={19} className="dashboard-flecha" />
            </div>

            <span className="dashboard-tarjeta-titulo">Impresoras activas</span>

            <strong>{impresorasActivas.length}</strong>

            <small>Equipos registrados y activos</small>
          </Link>

          <Link
            to="/tecnico/mantenimientos"
            className="dashboard-tarjeta tarjeta-mantenimientos"
          >
            <div className="dashboard-tarjeta-arriba">
              <div className="dashboard-tarjeta-icono">
                <Wrench size={23} />
              </div>

              <ArrowUpRight size={19} className="dashboard-flecha" />
            </div>

            <span className="dashboard-tarjeta-titulo">
              Mantenimientos pendientes
            </span>

            <strong>{mantenimientosPendientes.length}</strong>

            <small>Programados o en proceso</small>
          </Link>

          <Link
            to="/tecnico/diagnosticos"
            className="dashboard-tarjeta tarjeta-diagnosticos"
          >
            <div className="dashboard-tarjeta-arriba">
              <div className="dashboard-tarjeta-icono">
                <Stethoscope size={23} />
              </div>

              <ArrowUpRight size={19} className="dashboard-flecha" />
            </div>

            <span className="dashboard-tarjeta-titulo">
              Diagnósticos pendientes
            </span>

            <strong>{diagnosticosPendientes.length}</strong>

            <small>Reportes por revisar</small>
          </Link>

          <Link
            to="/tecnico/mantenimientos"
            className="dashboard-tarjeta tarjeta-pruebas"
          >
            <div className="dashboard-tarjeta-arriba">
              <div className="dashboard-tarjeta-icono">
                <ClipboardCheck size={23} />
              </div>

              <ArrowUpRight size={19} className="dashboard-flecha" />
            </div>

            <span className="dashboard-tarjeta-titulo">Pruebas pendientes</span>

            <strong>{pruebasPendientes.length}</strong>

            <small>Intervenciones sin prueba final</small>
          </Link>
        </div>
      </section>

      {/* Accesos rápidos */}

      <section className="dashboard-accesos">
        <div className="dashboard-accesos-texto">
          <span className="dashboard-seccion-etiqueta">ACCESOS DIRECTOS</span>

          <h2>¿Qué necesitas hacer?</h2>

          <p>Entra directamente al módulo que necesitas.</p>
        </div>

        <div className="dashboard-accesos-lista">
          <Link to="/tecnico/impresoras" className="dashboard-acceso">
            <span className="dashboard-acceso-icono morado">
              <Printer size={20} />
            </span>

            <span>
              <strong>Impresoras</strong>
              <small>Administrar equipos</small>
            </span>

            <ArrowUpRight size={17} />
          </Link>

          <Link to="/tecnico/diagnosticos" className="dashboard-acceso">
            <span className="dashboard-acceso-icono azul">
              <Stethoscope size={20} />
            </span>

            <span>
              <strong>Diagnósticos</strong>
              <small>Revisar fallas</small>
            </span>

            <ArrowUpRight size={17} />
          </Link>

          <Link to="/tecnico/mantenimientos" className="dashboard-acceso">
            <span className="dashboard-acceso-icono naranja">
              <Wrench size={20} />
            </span>

            <span>
              <strong>Mantenimientos</strong>
              <small>Gestionar intervenciones</small>
            </span>

            <ArrowUpRight size={17} />
          </Link>
        </div>
      </section>

      {/* Actividad reciente */}

      <section className="dashboard-actividad">
        <div className="dashboard-actividad-encabezado">
          <div>
            <span className="dashboard-seccion-etiqueta">
              MOVIMIENTOS DEL SISTEMA
            </span>

            <h2>Actividad reciente</h2>

            <p>Los últimos diagnósticos y mantenimientos registrados.</p>
          </div>

          <div className="dashboard-actividad-derecha">
            {actividad.length > 5 && (
              <button
                className="dashboard-ver-mas"
                onClick={() => setModalActividadAbierto(true)}
              >
                Ver toda la actividad
                <ArrowUpRight size={16} />
              </button>
            )}

            <div className="dashboard-actividad-icono">
              <Activity size={22} />
            </div>
          </div>
        </div>

        {actividad.length > 0 ? (
          <div className="dashboard-tabla-contenedor">
            <table className="dashboard-tabla">
              <thead>
                <tr>
                  <th>REGISTRO</th>
                  <th>ACTIVIDAD</th>
                  <th>IMPRESORA</th>
                  <th>ESTADO</th>
                  <th>FECHA</th>
                </tr>
              </thead>

              <tbody>{actividad.slice(0, 5).map(mostrarActividad)}</tbody>
            </table>
          </div>
        ) : (
          <div className="dashboard-vacio">
            <div className="dashboard-vacio-icono">
              <ClipboardList size={30} />
            </div>

            <strong>Todo está por comenzar</strong>

            <span>
              Cuando registres diagnósticos o mantenimientos, aparecerán aquí.
            </span>
          </div>
        )}
      </section>

      {/* Ventana con toda la actividad */}

      {modalActividadAbierto && (
        <div
          className="dashboard-modal-fondo"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              cerrarModalActividad();
            }
          }}
        >
          <div className="dashboard-modal">
            <div className="dashboard-modal-encabezado">
              <div>
                <span className="dashboard-seccion-etiqueta">
                  HISTORIAL DEL SISTEMA
                </span>

                <h2>Toda la actividad</h2>

                <p>Consulta los diagnósticos y mantenimientos registrados.</p>
              </div>

              <button
                className="dashboard-modal-cerrar"
                onClick={cerrarModalActividad}
                aria-label="Cerrar ventana"
                type="button"
              >
                <X size={21} />
              </button>
            </div>

            <div className="dashboard-modal-resumen">
              <Activity size={17} />

              <span>{actividad.length} registros encontrados</span>
            </div>

            <div className="dashboard-modal-contenido">
              <table className="dashboard-tabla">
                <thead>
                  <tr>
                    <th>REGISTRO</th>
                    <th>ACTIVIDAD</th>
                    <th>IMPRESORA</th>
                    <th>ESTADO</th>
                    <th>FECHA</th>
                  </tr>
                </thead>

                <tbody>{actividad.map(mostrarActividad)}</tbody>
              </table>
            </div>

            <div className="dashboard-modal-pie">
              <span>PrintSmart 3D · Área técnica</span>

              <button onClick={cerrarModalActividad} type="button">
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pie */}

      <div className="dashboard-pie">
        <span>PrintSmart 3D</span>
        <span>Panel de gestión técnica</span>
      </div>
    </div>
  );
}

export default Dashboard;
