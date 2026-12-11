/* GUIA DE UBICACION
 * Módulo: Técnico; mantenimiento preventivo y correctivo.
 * Este archivo: Programación, ejecución, cierre con prueba, historial y filtros de intervenciones.
 * Se abre desde: Ruta /tecnico/mantenimientos.
 * Cambiar aquí: Elegibilidad: impresorasPreventivas y diagnosticosDisponibles; acciones: guardarMantenimiento, iniciarIntervencion y finalizarIntervencion.
 * Revisar también: src/styles/tecnico/Mantenimientos.css; src/pages/tecnico/Diagnosticos.jsx; src/pages/tecnico/Impresoras.jsx; src/utils/persistence.js.
 * Datos e impacto: guardarOperacionCompleta coordina mantenimientos e impresoras; nuevoEstadoImpresora considera la prueba y existeFallaCorrectivaPendiente.
 * Índice: src/UBICACION_DEL_CODIGO.md.
 * Alcance de esta guía: orientación; preservar la lógica y el aislamiento del módulo.
 * FIN GUIA DE UBICACION */
import { useState } from "react";
import {
  persistentErrorMessage,
  readPersistentValue,
} from "../../utils/persistence.js";
import {
  Plus,
  Search,
  Wrench,
  Clock,
  CheckCircle,
  CalendarDays,
  CalendarCheck,
  CalendarClock,
  CircleAlert,
  ArrowRight,
  Play,
  Eye,
  X,
  AlertTriangle,
  ShieldCheck,
  Printer,
  ClipboardList,
} from "lucide-react";

import "../../styles/tecnico/Mantenimientos.css";

const fechaHoy = () => {
  const fecha = new Date();
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}-${String(fecha.getDate()).padStart(2, "0")}`;
};

const formularioInicial = {
  tipo: "Preventivo",
  impresoraId: "",
  diagnosticoId: "",
  fechaProgramada: fechaHoy(),
  descripcion: "",
  prioridad: "Media",
};

const formularioCierreInicial = {
  actividadesRealizadas: "",
  materiales: "",
  observaciones: "",
  resultadoPrueba: "",
  observacionesPrueba: "",
};

function leerLocal(clave) {
  try {
    const datos = JSON.parse(localStorage.getItem(clave) || "[]");
    return Array.isArray(datos) ? datos : [];
  } catch {
    return [];
  }
}

function Mantenimientos() {
  const [mantenimientos, setMantenimientos] = useState(() =>
    leerLocal("mantenimientos"),
  );
  const [impresoras, setImpresoras] = useState(() => leerLocal("impresoras"));
  const [diagnosticos] = useState(() => leerLocal("diagnosticos"));

  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("Todos");
  const [filtroImpresora, setFiltroImpresora] = useState("Todas");
  const [filtroTipo, setFiltroTipo] = useState("Todos");
  const [fechaDesde, setFechaDesde] = useState("");
  const [fechaHasta, setFechaHasta] = useState("");
  const [paginaActual, setPaginaActual] = useState(1);
  const [registrosPorPagina, setRegistrosPorPagina] = useState(10);

  const [modalProgramar, setModalProgramar] = useState(false);
  const [modalCierre, setModalCierre] = useState(false);
  const [modalDetalles, setModalDetalles] = useState(false);
  const [mantenimientoSeleccionado, setMantenimientoSeleccionado] =
    useState(null);
  const [formulario, setFormulario] = useState(formularioInicial);
  const [formularioCierre, setFormularioCierre] = useState(
    formularioCierreInicial,
  );

  const estadosAbiertos = ["Programado", "En proceso"];
  const hoy = fechaHoy();

  function tieneMantenimientoAbierto(impresoraId) {
    return mantenimientos.some(
      (item) =>
        String(item.impresoraId) === String(impresoraId) &&
        estadosAbiertos.includes(item.estado),
    );
  }

  function obtenerImpresora(impresoraId) {
    return impresoras.find((item) => String(item.id) === String(impresoraId));
  }

  function guardarMantenimientos(nuevos) {
    const actual = readPersistentValue("mantenimientos", []);
    if (!actual.canPersist) {
      alert(persistentErrorMessage(actual.error));
      return false;
    }
    try {
      localStorage.setItem("mantenimientos", JSON.stringify(nuevos));
      setMantenimientos(nuevos);
      return true;
    } catch {
      alert("No se pudieron guardar los mantenimientos en el navegador.");
      return false;
    }
  }

  function guardarOperacionCompleta(nuevosMantenimientos, nuevasImpresoras) {
    for (const clave of ["mantenimientos", "impresoras", "diagnosticos"]) {
      const actual = readPersistentValue(clave, []);
      if (!actual.canPersist) {
        alert(persistentErrorMessage(actual.error));
        return false;
      }
    }
    let respaldoMantenimientos;
    let respaldoImpresoras;

    try {
      respaldoMantenimientos = localStorage.getItem("mantenimientos");
      respaldoImpresoras = localStorage.getItem("impresoras");
      localStorage.setItem(
        "mantenimientos",
        JSON.stringify(nuevosMantenimientos),
      );
      localStorage.setItem("impresoras", JSON.stringify(nuevasImpresoras));
      setMantenimientos(nuevosMantenimientos);
      setImpresoras(nuevasImpresoras);
      return true;
    } catch {
      try {
        if (respaldoMantenimientos === null)
          localStorage.removeItem("mantenimientos");
        else if (respaldoMantenimientos !== undefined)
          localStorage.setItem("mantenimientos", respaldoMantenimientos);

        if (respaldoImpresoras === null) localStorage.removeItem("impresoras");
        else if (respaldoImpresoras !== undefined)
          localStorage.setItem("impresoras", respaldoImpresoras);
      } catch {
        // No fue posible recuperar el respaldo del navegador.
      }

      alert("No se pudieron guardar los cambios. No se confirmó la operación.");
      return false;
    }
  }

  const impresorasPreventivas = impresoras.filter(
    (impresora) =>
      impresora.activa !== false &&
      (impresora.estado === "Disponible" || !impresora.estado) &&
      !tieneMantenimientoAbierto(impresora.id),
  );

  const diagnosticosDisponibles = diagnosticos.filter((diagnostico) => {
    const impresora = obtenerImpresora(diagnostico.impresoraId);

    const esCorrectivo =
      diagnostico.estado === "Finalizado" &&
      diagnostico.requiereMantenimiento === true;

    const impresoraValida =
      impresora &&
      impresora.activa !== false &&
      impresora.estado === "Fuera de servicio";

    const yaTieneIntervencion = tieneMantenimientoAbierto(
      diagnostico.impresoraId,
    );

    const yaFueSolucionado = mantenimientos.some(
      (item) =>
        String(item.diagnosticoId) === String(diagnostico.id) &&
        item.estado === "Finalizado" &&
        item.resultadoPrueba === "Aprobada",
    );

    return (
      esCorrectivo &&
      impresoraValida &&
      !yaTieneIntervencion &&
      !yaFueSolucionado
    );
  });

  function generarCodigo() {
    const numeros = mantenimientos.map((item) => {
      const numero = Number(item.codigo?.replace("MAN-", ""));
      return Number.isNaN(numero) ? 0 : numero;
    });

    return `MAN-${String(Math.max(0, ...numeros) + 1).padStart(3, "0")}`;
  }

  function abrirProgramacion() {
    setFormulario({ ...formularioInicial, fechaProgramada: fechaHoy() });
    setModalProgramar(true);
  }

  function cerrarProgramacion() {
    setModalProgramar(false);
    setFormulario(formularioInicial);
  }

  function manejarCambio(event) {
    const { name, value } = event.target;
    setFormulario((actual) => ({ ...actual, [name]: value }));
  }

  function guardarMantenimiento(event) {
    event.preventDefault();

    let impresoraSeleccionada = null;
    let diagnosticoSeleccionado = null;

    if (formulario.tipo === "Preventivo") {
      impresoraSeleccionada = impresorasPreventivas.find(
        (item) => String(item.id) === String(formulario.impresoraId),
      );

      if (!impresoraSeleccionada) {
        alert(
          "Selecciona una impresora disponible para el mantenimiento preventivo.",
        );
        return;
      }
    }

    if (formulario.tipo === "Correctivo") {
      diagnosticoSeleccionado = diagnosticosDisponibles.find(
        (item) => String(item.id) === String(formulario.diagnosticoId),
      );

      if (!diagnosticoSeleccionado) {
        alert(
          "Selecciona un diagnóstico finalizado que requiera mantenimiento correctivo.",
        );
        return;
      }

      impresoraSeleccionada = obtenerImpresora(
        diagnosticoSeleccionado.impresoraId,
      );

      if (
        !impresoraSeleccionada ||
        impresoraSeleccionada.activa === false ||
        impresoraSeleccionada.estado !== "Fuera de servicio"
      ) {
        alert(
          "La impresora relacionada debe estar activa y fuera de servicio.",
        );
        return;
      }
    }

    if (tieneMantenimientoAbierto(impresoraSeleccionada.id)) {
      alert(
        "Esta impresora ya tiene una intervención programada o en proceso.",
      );
      return;
    }

    const fechaRegistro = new Date();
    const nuevoMantenimiento = {
      id: fechaRegistro.getTime(),
      codigo: generarCodigo(),
      tipo: formulario.tipo,
      impresoraId: impresoraSeleccionada.id,
      impresora: `${impresoraSeleccionada.codigo} - ${impresoraSeleccionada.nombre}`,
      diagnosticoId: diagnosticoSeleccionado?.id || null,
      diagnosticoCodigo: diagnosticoSeleccionado?.codigo || "",
      prioridad: diagnosticoSeleccionado?.prioridad || formulario.prioridad,
      fechaRegistro: fechaRegistro.toLocaleString("es-CO"),
      fechaProgramada: formulario.fechaProgramada,
      fechaInicio: "",
      fechaFinalizacion: "",
      descripcion: formulario.descripcion.trim(),
      actividadesRealizadas: "",
      materiales: "",
      observaciones: "",
      resultadoPrueba: "Pendiente",
      observacionesPrueba: "",
      estado: "Programado",
    };

    if (guardarMantenimientos([...mantenimientos, nuevoMantenimiento])) {
      cerrarProgramacion();
    }
  }

  function iniciarIntervencion(mantenimiento) {
    const impresorasActuales = leerLocal("impresoras");
    const impresora = impresorasActuales.find(
      (item) => String(item.id) === String(mantenimiento.impresoraId),
    );

    if (!impresora || impresora.activa === false) {
      alert("La impresora no existe o ya fue dada de baja.");
      return;
    }

    const otraIntervencion = mantenimientos.some(
      (item) =>
        item.id !== mantenimiento.id &&
        String(item.impresoraId) === String(mantenimiento.impresoraId) &&
        estadosAbiertos.includes(item.estado),
    );

    if (otraIntervencion) {
      alert("La impresora tiene otra intervención pendiente o en proceso.");
      return;
    }

    const estadoEsperado =
      mantenimiento.tipo === "Correctivo" ? "Fuera de servicio" : "Disponible";

    if ((impresora.estado || "Disponible") !== estadoEsperado) {
      alert(
        mantenimiento.tipo === "Correctivo"
          ? "Para iniciar este correctivo, la impresora debe estar fuera de servicio."
          : "Para iniciar este preventivo, la impresora debe estar disponible.",
      );
      return;
    }

    if (
      !window.confirm(
        `¿Deseas iniciar la intervención ${mantenimiento.codigo}?\n\nLa impresora pasará a estado En mantenimiento.`,
      )
    )
      return;

    const nuevasImpresoras = impresorasActuales.map((item) =>
      String(item.id) === String(mantenimiento.impresoraId)
        ? { ...item, estado: "En mantenimiento" }
        : item,
    );

    const nuevosMantenimientos = mantenimientos.map((item) =>
      item.id === mantenimiento.id
        ? {
            ...item,
            estado: "En proceso",
            fechaInicio: new Date().toLocaleString("es-CO"),
          }
        : item,
    );

    guardarOperacionCompleta(nuevosMantenimientos, nuevasImpresoras);
  }

  function abrirCierre(mantenimiento) {
    setMantenimientoSeleccionado(mantenimiento);
    setFormularioCierre(formularioCierreInicial);
    setModalCierre(true);
  }

  function cerrarModalCierre() {
    setModalCierre(false);
    setMantenimientoSeleccionado(null);
    setFormularioCierre(formularioCierreInicial);
  }

  function manejarCambioCierre(event) {
    const { name, value } = event.target;
    setFormularioCierre((actual) => ({ ...actual, [name]: value }));
  }

  function finalizarIntervencion(event) {
    event.preventDefault();
    if (!mantenimientoSeleccionado) return;

    if (!formularioCierre.actividadesRealizadas.trim()) {
      alert("Debes registrar las actividades realizadas.");
      return;
    }

    if (!formularioCierre.resultadoPrueba) {
      alert("Debes registrar el resultado de la prueba de funcionamiento.");
      return;
    }

    if (
      formularioCierre.resultadoPrueba === "Fallida" &&
      !formularioCierre.observacionesPrueba.trim()
    ) {
      alert("Describe qué ocurrió durante la prueba fallida.");
      return;
    }

    const impresorasActuales = leerLocal("impresoras");
    const impresora = impresorasActuales.find(
      (item) =>
        String(item.id) === String(mantenimientoSeleccionado.impresoraId),
    );

    if (!impresora || impresora.activa === false) {
      alert("No se encontró una impresora activa para cerrar el trabajo.");
      return;
    }

    const mantenimientoActualizado = {
      ...mantenimientoSeleccionado,
      estado: "Finalizado",
      fechaFinalizacion: new Date().toLocaleString("es-CO"),
      actividadesRealizadas: formularioCierre.actividadesRealizadas.trim(),
      materiales: formularioCierre.materiales.trim(),
      observaciones: formularioCierre.observaciones.trim(),
      resultadoPrueba: formularioCierre.resultadoPrueba,
      observacionesPrueba: formularioCierre.observacionesPrueba.trim(),
    };

    const nuevosMantenimientos = mantenimientos.map((item) =>
      item.id === mantenimientoSeleccionado.id
        ? mantenimientoActualizado
        : item,
    );

    const diagnosticosActuales = leerLocal("diagnosticos");

    const existeFallaCorrectivaPendiente = diagnosticosActuales.some(
      (diagnostico) => {
        const correspondeAImpresora =
          String(diagnostico.impresoraId) ===
          String(mantenimientoSeleccionado.impresoraId);

        const requiereCorrectivo =
          diagnostico.estado === "Finalizado" &&
          diagnostico.requiereMantenimiento === true;

        if (!correspondeAImpresora || !requiereCorrectivo) return false;

        const tieneReparacionAprobada = nuevosMantenimientos.some(
          (item) =>
            String(item.diagnosticoId) === String(diagnostico.id) &&
            item.estado === "Finalizado" &&
            item.resultadoPrueba === "Aprobada",
        );

        return !tieneReparacionAprobada;
      },
    );

    const nuevoEstadoImpresora =
      formularioCierre.resultadoPrueba === "Fallida" ||
      existeFallaCorrectivaPendiente
        ? "Fuera de servicio"
        : "Disponible";

    const nuevasImpresoras = impresorasActuales.map((item) =>
      String(item.id) === String(mantenimientoSeleccionado.impresoraId)
        ? { ...item, estado: nuevoEstadoImpresora }
        : item,
    );

    if (guardarOperacionCompleta(nuevosMantenimientos, nuevasImpresoras)) {
      if (formularioCierre.resultadoPrueba === "Fallida") {
        alert(
          "La intervención fue cerrada, pero la prueba falló. La impresora permanece fuera de servicio y necesitará otra intervención.",
        );
      } else if (existeFallaCorrectivaPendiente) {
        alert(
          "La prueba fue aprobada, pero existe otro diagnóstico correctivo pendiente. La impresora continúa fuera de servicio.",
        );
      } else {
        alert(
          "Mantenimiento finalizado. La prueba fue aprobada y la impresora vuelve a estar disponible.",
        );
      }

      cerrarModalCierre();
    }
  }

  function verDetalles(mantenimiento) {
    setMantenimientoSeleccionado(mantenimiento);
    setModalDetalles(true);
  }

  function cerrarDetalles() {
    setModalDetalles(false);
    setMantenimientoSeleccionado(null);
  }

  function fechaLegible(fecha) {
    if (!fecha) return "Sin fecha";
    const partes = fecha.split("-");
    if (partes.length !== 3) return fecha;

    return new Date(
      Number(partes[0]),
      Number(partes[1]) - 1,
      Number(partes[2]),
    ).toLocaleDateString("es-CO", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  function obtenerPrioridad(mantenimiento) {
    return mantenimiento.prioridad || "Media";
  }

  const programados = mantenimientos.filter(
    (item) => item.estado === "Programado",
  );
  const enProceso = mantenimientos.filter(
    (item) => item.estado === "En proceso",
  );
  const finalizados = mantenimientos.filter(
    (item) => item.estado === "Finalizado",
  );

  const equiposPorAtender = impresoras.filter(
    (item) => item.activa !== false && item.estado === "Fuera de servicio",
  );

  const preventivosProximos = programados.filter(
    (item) => item.tipo === "Preventivo" && item.fechaProgramada >= hoy,
  );

  const intervencionesPendientes = mantenimientos
    .filter(
      (item) => item.estado === "Programado" || item.estado === "En proceso",
    )
    .sort((a, b) => {
      if (a.estado !== b.estado) return a.estado === "En proceso" ? -1 : 1;
      return (a.fechaProgramada || "").localeCompare(b.fechaProgramada || "");
    });

  const mantenimientosFiltrados = mantenimientos
    .filter((item) => {
      const texto =
        `${item.codigo} ${item.impresora} ${item.tipo} ${item.diagnosticoCodigo || ""}`.toLowerCase();
      const coincideBusqueda = texto.includes(busqueda.toLowerCase());
      const coincideEstado =
        filtroEstado === "Todos" || item.estado === filtroEstado;
      const coincideImpresora =
        filtroImpresora === "Todas" ||
        String(item.impresoraId) === String(filtroImpresora);
      const coincideTipo = filtroTipo === "Todos" || item.tipo === filtroTipo;
      const coincideDesde = !fechaDesde || item.fechaProgramada >= fechaDesde;
      const coincideHasta = !fechaHasta || item.fechaProgramada <= fechaHasta;

      return (
        coincideBusqueda &&
        coincideEstado &&
        coincideImpresora &&
        coincideTipo &&
        coincideDesde &&
        coincideHasta
      );
    })
    .sort((a, b) =>
      (b.fechaProgramada || "").localeCompare(a.fechaProgramada || ""),
    );

  const totalPaginas = Math.max(
    1,
    Math.ceil(mantenimientosFiltrados.length / registrosPorPagina),
  );
  const paginaSegura = Math.min(paginaActual, totalPaginas);
  const mantenimientosPagina = mantenimientosFiltrados.slice(
    (paginaSegura - 1) * registrosPorPagina,
    paginaSegura * registrosPorPagina,
  );

  function limpiarFiltros() {
    setBusqueda("");
    setFiltroEstado("Todos");
    setFiltroImpresora("Todas");
    setFiltroTipo("Todos");
    setFechaDesde("");
    setFechaHasta("");
    setPaginaActual(1);
  }

  // Aplica el filtro y lleva al usuario directamente a la tabla.
  function aplicarFiltro(estado, tipo = "Todos") {
    setFiltroEstado(estado);
    setFiltroTipo(tipo);
    setFiltroImpresora("Todas");
    setFechaDesde("");
    setFechaHasta("");
    setBusqueda("");
    setPaginaActual(1);

    window.setTimeout(() => {
      document.getElementById("registro-intervenciones")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 100);
  }

  return (
    <div className="mantenimientos">
      <section className="mantenimientos-hero">
        <div className="mantenimientos-hero-texto">
          <span>ÁREA TÉCNICA · PRINTSMART 3D</span>
          <h2>Centro de mantenimiento</h2>
          <p>
            Organiza las intervenciones, atiende los equipos y lleva el control
            de cada trabajo técnico.
          </p>
        </div>

        <button
          className="mantenimientos-boton-nuevo"
          onClick={abrirProgramacion}
        >
          <Plus size={18} />
          Nueva intervención
        </button>
      </section>

      <section className="mantenimientos-resumen">
        <button
          type="button"
          className={`resumen-item equipos ${filtroTipo === "Correctivo" && filtroEstado === "Todos" ? "activo" : ""}`}
          onClick={() => aplicarFiltro("Todos", "Correctivo")}
        >
          <span className="resumen-icono equipos">
            <CircleAlert size={21} />
          </span>
          <span className="resumen-texto">
            <small>EQUIPOS POR ATENDER</small>
            <strong>{equiposPorAtender.length}</strong>
            <em>Impresoras fuera de servicio</em>
          </span>
          <ArrowRight className="resumen-flecha" size={17} />
        </button>

        <button
          type="button"
          className={`resumen-item proceso ${filtroEstado === "En proceso" ? "activo" : ""}`}
          onClick={() => aplicarFiltro("En proceso")}
        >
          <span className="resumen-icono proceso">
            <Wrench size={21} />
          </span>
          <span className="resumen-texto">
            <small>TRABAJO EN CURSO</small>
            <strong>{enProceso.length}</strong>
            <em>Intervenciones activas</em>
          </span>
          <ArrowRight className="resumen-flecha" size={17} />
        </button>

        <button
          type="button"
          className={`resumen-item preventivos ${filtroTipo === "Preventivo" && filtroEstado === "Programado" ? "activo" : ""}`}
          onClick={() => aplicarFiltro("Programado", "Preventivo")}
        >
          <span className="resumen-icono preventivos">
            <CalendarClock size={21} />
          </span>
          <span className="resumen-texto">
            <small>PREVENTIVOS PRÓXIMOS</small>
            <strong>{preventivosProximos.length}</strong>
            <em>Mantenimientos programados</em>
          </span>
          <ArrowRight className="resumen-flecha" size={17} />
        </button>

        <button
          type="button"
          className={`resumen-item finalizado ${filtroEstado === "Finalizado" ? "activo" : ""}`}
          onClick={() => aplicarFiltro("Finalizado")}
        >
          <span className="resumen-icono finalizado">
            <CheckCircle size={21} />
          </span>
          <span className="resumen-texto">
            <small>INTERVENCIONES CERRADAS</small>
            <strong>{finalizados.length}</strong>
            <em>Trabajos finalizados</em>
          </span>
          <ArrowRight className="resumen-flecha" size={17} />
        </button>
      </section>

      <section className="mantenimientos-pendientes">
        <div className="pendientes-encabezado">
          <div>
            <span>PRIORIZACIÓN DEL TRABAJO</span>
            <h3>Intervenciones pendientes</h3>
            <p>
              Revisa qué equipos necesitan atención y continúa con las tareas
              del taller.
            </p>
          </div>
          <div className="pendientes-contador">
            <strong>{intervencionesPendientes.length}</strong>
            <span>trabajos abiertos</span>
          </div>
        </div>

        {intervencionesPendientes.length > 0 ? (
          <div className="pendientes-lista">
            {intervencionesPendientes.map((item) => (
              <article className="pendiente-card" key={item.id}>
                <div className={`pendiente-icono ${item.tipo.toLowerCase()}`}>
                  {item.tipo === "Correctivo" ? (
                    <Wrench size={21} />
                  ) : (
                    <CalendarDays size={21} />
                  )}
                </div>

                <div className="pendiente-informacion">
                  <div className="pendiente-codigo">
                    <strong>{item.codigo}</strong>
                    <span
                      className={`consulta-tipo ${item.tipo.toLowerCase()}`}
                    >
                      {item.tipo}
                    </span>
                    <span
                      className={`consulta-estado ${item.estado.toLowerCase().replace(" ", "-")}`}
                    >
                      {item.estado}
                    </span>
                  </div>
                  <h4>{item.impresora}</h4>
                  <p>
                    {item.descripcion ||
                      "Sin descripción del trabajo previsto."}
                  </p>
                  <div className="pendiente-meta">
                    <span>
                      <CalendarDays size={13} />{" "}
                      {fechaLegible(item.fechaProgramada)}
                    </span>
                    <span>
                      <AlertTriangle size={13} /> Prioridad{" "}
                      {obtenerPrioridad(item)}
                    </span>
                  </div>
                </div>

                <div className="pendiente-acciones">
                  {item.estado === "Programado" && (
                    <button
                      type="button"
                      className="pendiente-boton principal"
                      onClick={() => iniciarIntervencion(item)}
                    >
                      <Play size={15} /> Iniciar trabajo
                    </button>
                  )}
                  {item.estado === "En proceso" && (
                    <button
                      type="button"
                      className="pendiente-boton principal"
                      onClick={() => abrirCierre(item)}
                    >
                      <CheckCircle size={15} /> Registrar cierre
                    </button>
                  )}
                  <button
                    type="button"
                    className="pendiente-boton secundario"
                    onClick={() => verDetalles(item)}
                  >
                    <Eye size={15} /> Ver ficha
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="pendientes-vacio">
            <div>
              <ShieldCheck size={30} />
            </div>
            <strong>¡Todo está al día!</strong>
            <p>
              No tienes intervenciones pendientes. Cuando programes un trabajo,
              aparecerá aquí.
            </p>
            <button type="button" onClick={abrirProgramacion}>
              <Plus size={16} /> Programar intervención
            </button>
          </div>
        )}
      </section>

      <section className="mantenimientos-panel-operativo">
        <div className="panel-agenda">
          <div className="panel-titulo">
            <div>
              <span>PLANIFICACIÓN</span>
              <h3>Próximos mantenimientos</h3>
              <p>Los trabajos programados que vienen en camino.</p>
            </div>
            <CalendarCheck size={23} />
          </div>

          {preventivosProximos.length > 0 ? (
            <div className="agenda-lista">
              {preventivosProximos
                .slice()
                .sort((a, b) =>
                  (a.fechaProgramada || "").localeCompare(
                    b.fechaProgramada || "",
                  ),
                )
                .slice(0, 4)
                .map((item) => (
                  <article className="agenda-registro" key={item.id}>
                    <div className="agenda-fecha">
                      <strong>{item.fechaProgramada?.slice(8, 10)}</strong>
                      <span>
                        {new Date(
                          `${item.fechaProgramada}T00:00:00`,
                        ).toLocaleDateString("es-CO", { month: "short" })}
                      </span>
                    </div>
                    <div className="agenda-info">
                      <strong>
                        {item.codigo} · {item.impresora}
                      </strong>
                      <span>
                        Preventivo · Prioridad {obtenerPrioridad(item)}
                      </span>
                      <small>{item.descripcion}</small>
                    </div>
                    <button
                      type="button"
                      title="Ver intervención"
                      onClick={() => verDetalles(item)}
                    >
                      <Eye size={17} />
                    </button>
                  </article>
                ))}
            </div>
          ) : (
            <div className="agenda-vacia">
              <CalendarDays size={28} />
              <strong>No hay preventivos próximos</strong>
              <span>
                Los mantenimientos preventivos programados aparecerán aquí.
              </span>
            </div>
          )}
        </div>

        <aside className="panel-atencion">
          <div className="panel-titulo">
            <div>
              <span>ESTADO DE LOS EQUIPOS</span>
              <h3>Equipos que requieren atención</h3>
            </div>
            <AlertTriangle size={22} />
          </div>

          <div className="atencion-cifra">
            <strong>{equiposPorAtender.length}</strong>
            <span>Impresoras fuera de servicio</span>
          </div>

          {equiposPorAtender.length > 0 ? (
            <div className="atencion-lista">
              {equiposPorAtender.slice(0, 3).map((impresora) => (
                <div className="atencion-equipo" key={impresora.id}>
                  <span>
                    <Printer size={16} />
                  </span>
                  <div>
                    <strong>
                      {impresora.codigo} · {impresora.nombre}
                    </strong>
                    <small>Requiere revisión o reparación</small>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="atencion-sin-alertas">
              <ShieldCheck size={19} />
              <span>No hay impresoras fuera de servicio.</span>
            </div>
          )}

          <button
            type="button"
            className="atencion-boton"
            onClick={() => aplicarFiltro("Todos", "Correctivo")}
          >
            Consultar intervenciones correctivas <ArrowRight size={15} />
          </button>
        </aside>
      </section>

      <section id="registro-intervenciones" className="mantenimientos-consulta">
        <div className="consulta-encabezado">
          <div>
            <span>HISTORIAL Y SEGUIMIENTO</span>
            <h3>Registro de intervenciones</h3>
            <p>
              Consulta las órdenes de trabajo y revisa las intervenciones
              anteriores.
            </p>
          </div>
          <div className="consulta-total">
            {mantenimientosFiltrados.length} registros
          </div>
        </div>

        <div className="consulta-filtros">
          <div className="consulta-busqueda">
            <Search size={17} />
            <input
              type="text"
              placeholder="Buscar orden o impresora..."
              value={busqueda}
              onChange={(event) => {
                setBusqueda(event.target.value);
                setPaginaActual(1);
              }}
            />
          </div>

          <label>
            Estado
            <select
              value={filtroEstado}
              onChange={(event) => {
                setFiltroEstado(event.target.value);
                setPaginaActual(1);
              }}
            >
              <option value="Todos">Todos</option>
              <option value="Programado">Programado</option>
              <option value="En proceso">En proceso</option>
              <option value="Finalizado">Finalizado</option>
            </select>
          </label>

          <label>
            Impresora
            <select
              value={filtroImpresora}
              onChange={(event) => {
                setFiltroImpresora(event.target.value);
                setPaginaActual(1);
              }}
            >
              <option value="Todas">Todas</option>

              {impresoras
                .slice()
                .sort((a, b) => {
                  if (a.activa === false && b.activa !== false) return 1;
                  if (a.activa !== false && b.activa === false) return -1;
                  return (a.codigo || "").localeCompare(b.codigo || "");
                })
                .map((impresora) => (
                  <option key={impresora.id} value={impresora.id}>
                    {impresora.codigo} - {impresora.nombre}
                    {impresora.activa === false ? " (Dada de baja)" : ""}
                  </option>
                ))}
            </select>
          </label>

          <label>
            Tipo
            <select
              value={filtroTipo}
              onChange={(event) => {
                setFiltroTipo(event.target.value);
                setPaginaActual(1);
              }}
            >
              <option value="Todos">Todos</option>
              <option value="Preventivo">Preventivo</option>
              <option value="Correctivo">Correctivo</option>
            </select>
          </label>

          <label>
            Desde
            <input
              type="date"
              value={fechaDesde}
              onChange={(event) => {
                setFechaDesde(event.target.value);
                setPaginaActual(1);
              }}
            />
          </label>

          <label>
            Hasta
            <input
              type="date"
              min={fechaDesde || undefined}
              value={fechaHasta}
              onChange={(event) => {
                setFechaHasta(event.target.value);
                setPaginaActual(1);
              }}
            />
          </label>

          <button
            type="button"
            className="consulta-limpiar"
            onClick={limpiarFiltros}
          >
            <X size={15} /> Limpiar
          </button>
        </div>

        <div className="consulta-tabla-contenedor">
          <table className="consulta-tabla">
            <thead>
              <tr>
                <th>Orden de trabajo</th>
                <th>Equipo</th>
                <th>Intervención</th>
                <th>Programación</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {mantenimientosPagina.length > 0 ? (
                mantenimientosPagina.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong className="consulta-codigo">{item.codigo}</strong>
                      <small className="consulta-subtexto">
                        {item.diagnosticoCodigo || "Orden técnica"}
                      </small>
                    </td>
                    <td>{item.impresora}</td>
                    <td>
                      <span
                        className={`consulta-tipo ${item.tipo.toLowerCase()}`}
                      >
                        {item.tipo}
                      </span>
                    </td>
                    <td>{fechaLegible(item.fechaProgramada)}</td>
                    <td>
                      <span
                        className={`consulta-estado ${item.estado.toLowerCase().replace(" ", "-")}`}
                      >
                        {item.estado}
                      </span>
                    </td>
                    <td>
                      <div className="consulta-acciones">
                        <button
                          type="button"
                          title="Ver ficha"
                          onClick={() => verDetalles(item)}
                        >
                          <Eye size={16} />
                        </button>
                        {item.estado === "Programado" && (
                          <button
                            type="button"
                            title="Iniciar intervención"
                            onClick={() => iniciarIntervencion(item)}
                          >
                            <Play size={16} />
                          </button>
                        )}
                        {item.estado === "En proceso" && (
                          <button
                            type="button"
                            title="Registrar cierre"
                            onClick={() => abrirCierre(item)}
                          >
                            <CheckCircle size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="consulta-sin-resultados">
                    <ClipboardList size={28} />
                    <strong>No se encontraron intervenciones</strong>
                    <span>
                      Modifica los filtros o programa una nueva intervención.
                    </span>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="consulta-paginacion">
          <div className="consulta-cantidad">
            Mostrar
            <select
              value={registrosPorPagina}
              onChange={(event) => {
                setRegistrosPorPagina(Number(event.target.value));
                setPaginaActual(1);
              }}
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
            registros
          </div>

          <div className="consulta-paginas">
            <button
              type="button"
              disabled={paginaSegura <= 1}
              onClick={() =>
                setPaginaActual((pagina) => Math.max(1, pagina - 1))
              }
            >
              Anterior
            </button>
            <span>
              Página {paginaSegura} de {totalPaginas}
            </span>
            <button
              type="button"
              disabled={paginaSegura >= totalPaginas}
              onClick={() =>
                setPaginaActual((pagina) => Math.min(totalPaginas, pagina + 1))
              }
            >
              Siguiente
            </button>
          </div>
        </div>
      </section>

      {modalProgramar && (
        <div className="mantenimientos-modal-fondo">
          <div className="mantenimientos-modal">
            <div className="mantenimientos-modal-encabezado">
              <div>
                <span>NUEVA ORDEN DE TRABAJO</span>
                <h3>Programar intervención</h3>
                <p>
                  Define el equipo, el tipo de mantenimiento y el trabajo
                  previsto.
                </p>
              </div>
              <button type="button" onClick={cerrarProgramacion}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={guardarMantenimiento}>
              <div className="mantenimientos-formulario">
                <label>
                  Tipo de intervención
                  <select
                    name="tipo"
                    value={formulario.tipo}
                    onChange={(event) =>
                      setFormulario({
                        ...formularioInicial,
                        tipo: event.target.value,
                        fechaProgramada: formulario.fechaProgramada,
                      })
                    }
                  >
                    <option value="Preventivo">Mantenimiento preventivo</option>
                    <option value="Correctivo">Mantenimiento correctivo</option>
                  </select>
                </label>

                {formulario.tipo === "Preventivo" && (
                  <label>
                    Impresora
                    <select
                      name="impresoraId"
                      value={formulario.impresoraId}
                      onChange={manejarCambio}
                      required
                    >
                      <option value="">Seleccionar impresora disponible</option>
                      {impresorasPreventivas.map((impresora) => (
                        <option key={impresora.id} value={impresora.id}>
                          {impresora.codigo} - {impresora.nombre}
                        </option>
                      ))}
                    </select>
                    {impresorasPreventivas.length === 0 && (
                      <small className="mantenimientos-aviso">
                        No hay impresoras disponibles para programar un
                        preventivo.
                      </small>
                    )}
                  </label>
                )}

                {formulario.tipo === "Correctivo" && (
                  <label>
                    Diagnóstico que origina el trabajo
                    <select
                      name="diagnosticoId"
                      value={formulario.diagnosticoId}
                      onChange={manejarCambio}
                      required
                    >
                      <option value="">Seleccionar diagnóstico</option>
                      {diagnosticosDisponibles.map((diagnostico) => (
                        <option key={diagnostico.id} value={diagnostico.id}>
                          {diagnostico.codigo} - {diagnostico.impresora}
                        </option>
                      ))}
                    </select>
                    {diagnosticosDisponibles.length === 0 && (
                      <small className="mantenimientos-aviso">
                        No hay diagnósticos correctivos pendientes disponibles.
                      </small>
                    )}
                  </label>
                )}

                <label>
                  Fecha programada
                  <input
                    type="date"
                    name="fechaProgramada"
                    min={fechaHoy()}
                    value={formulario.fechaProgramada}
                    onChange={manejarCambio}
                    required
                  />
                </label>

                {formulario.tipo === "Preventivo" && (
                  <label>
                    Prioridad
                    <select
                      name="prioridad"
                      value={formulario.prioridad}
                      onChange={manejarCambio}
                    >
                      <option value="Baja">Baja</option>
                      <option value="Media">Media</option>
                      <option value="Alta">Alta</option>
                    </select>
                  </label>
                )}

                <label className="mantenimientos-campo-completo">
                  Trabajo previsto
                  <textarea
                    name="descripcion"
                    value={formulario.descripcion}
                    onChange={manejarCambio}
                    placeholder="Describe qué se planea revisar, ajustar, limpiar o reparar..."
                    required
                  />
                </label>
              </div>

              <div className="mantenimientos-nota-programacion">
                <Clock size={17} />
                <p>
                  Programar no cambia el estado de la impresora. El equipo
                  pasará a «En mantenimiento» cuando se inicie el trabajo.
                </p>
              </div>

              <div className="mantenimientos-modal-acciones">
                <button
                  type="button"
                  className="mantenimientos-boton-cancelar"
                  onClick={cerrarProgramacion}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="mantenimientos-boton-guardar"
                  disabled={
                    formulario.tipo === "Preventivo"
                      ? impresorasPreventivas.length === 0
                      : diagnosticosDisponibles.length === 0
                  }
                >
                  <Plus size={16} /> Crear programación
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {modalCierre && mantenimientoSeleccionado && (
        <div className="mantenimientos-modal-fondo">
          <div className="mantenimientos-modal">
            <div className="mantenimientos-modal-encabezado">
              <div>
                <span>CIERRE DE INTERVENCIÓN</span>
                <h3>Registrar trabajo realizado</h3>
                <p>
                  {mantenimientoSeleccionado.codigo} ·{" "}
                  {mantenimientoSeleccionado.impresora}
                </p>
              </div>
              <button type="button" onClick={cerrarModalCierre}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={finalizarIntervencion}>
              <div className="mantenimientos-formulario">
                <label className="mantenimientos-campo-completo">
                  Actividades realizadas
                  <textarea
                    name="actividadesRealizadas"
                    value={formularioCierre.actividadesRealizadas}
                    onChange={manejarCambioCierre}
                    placeholder="Describe las tareas que efectivamente realizaste..."
                    required
                  />
                </label>

                <label className="mantenimientos-campo-completo">
                  Materiales y repuestos utilizados
                  <textarea
                    name="materiales"
                    value={formularioCierre.materiales}
                    onChange={manejarCambioCierre}
                    placeholder="Registra los repuestos, materiales o insumos utilizados..."
                  />
                </label>

                <label className="mantenimientos-campo-completo">
                  Observaciones del técnico
                  <textarea
                    name="observaciones"
                    value={formularioCierre.observaciones}
                    onChange={manejarCambioCierre}
                    placeholder="Anota recomendaciones o situaciones encontradas..."
                  />
                </label>

                <label className="mantenimientos-campo-completo">
                  Resultado de la prueba de funcionamiento
                  <select
                    name="resultadoPrueba"
                    value={formularioCierre.resultadoPrueba}
                    onChange={manejarCambioCierre}
                    required
                  >
                    <option value="">Seleccionar resultado</option>
                    <option value="Aprobada">Aprobada</option>
                    <option value="Fallida">Fallida</option>
                  </select>
                </label>

                {formularioCierre.resultadoPrueba === "Fallida" && (
                  <label className="mantenimientos-campo-completo">
                    ¿Qué ocurrió durante la prueba?
                    <textarea
                      name="observacionesPrueba"
                      value={formularioCierre.observacionesPrueba}
                      onChange={manejarCambioCierre}
                      placeholder="Describe por qué la impresora no superó la prueba..."
                      required
                    />
                  </label>
                )}

                {formularioCierre.resultadoPrueba === "Aprobada" && (
                  <div className="mantenimientos-aviso-prueba">
                    <CheckCircle size={18} />
                    <p>
                      La impresora podrá volver a estar disponible si no tiene
                      otros diagnósticos correctivos pendientes.
                    </p>
                  </div>
                )}

                {formularioCierre.resultadoPrueba === "Fallida" && (
                  <div className="mantenimientos-alerta-prueba">
                    <AlertTriangle size={18} />
                    <p>
                      La intervención podrá cerrarse, pero la impresora
                      permanecerá fuera de servicio hasta otra intervención.
                    </p>
                  </div>
                )}
              </div>

              <div className="mantenimientos-modal-acciones">
                <button
                  type="button"
                  className="mantenimientos-boton-cancelar"
                  onClick={cerrarModalCierre}
                >
                  Cancelar
                </button>
                <button type="submit" className="mantenimientos-boton-guardar">
                  <CheckCircle size={16} /> Finalizar intervención
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {modalDetalles && mantenimientoSeleccionado && (
        <div className="mantenimientos-modal-fondo">
          <div className="mantenimientos-modal mantenimientos-modal-detalles">
            <div className="mantenimientos-modal-encabezado">
              <div>
                <span>FICHA DE INTERVENCIÓN</span>
                <h3>{mantenimientoSeleccionado.codigo}</h3>
                <p>{mantenimientoSeleccionado.impresora}</p>
              </div>
              <button type="button" onClick={cerrarDetalles}>
                <X size={20} />
              </button>
            </div>

            <div className="mantenimientos-detalles">
              <div className="mantenimientos-detalle-dato">
                <span>Tipo de mantenimiento</span>
                <strong>{mantenimientoSeleccionado.tipo}</strong>
              </div>
              <div className="mantenimientos-detalle-dato">
                <span>Estado de la intervención</span>
                <strong>{mantenimientoSeleccionado.estado}</strong>
              </div>
              <div className="mantenimientos-detalle-dato">
                <span>Prioridad</span>
                <strong>{obtenerPrioridad(mantenimientoSeleccionado)}</strong>
              </div>
              <div className="mantenimientos-detalle-dato">
                <span>Fecha programada</span>
                <strong>
                  {fechaLegible(mantenimientoSeleccionado.fechaProgramada)}
                </strong>
              </div>
              <div className="mantenimientos-detalle-dato">
                <span>Fecha de registro</span>
                <strong>
                  {mantenimientoSeleccionado.fechaRegistro || "Sin fecha"}
                </strong>
              </div>

              {mantenimientoSeleccionado.fechaInicio && (
                <div className="mantenimientos-detalle-dato">
                  <span>Inicio de intervención</span>
                  <strong>{mantenimientoSeleccionado.fechaInicio}</strong>
                </div>
              )}

              {mantenimientoSeleccionado.fechaFinalizacion && (
                <div className="mantenimientos-detalle-dato">
                  <span>Fecha de finalización</span>
                  <strong>{mantenimientoSeleccionado.fechaFinalizacion}</strong>
                </div>
              )}

              {mantenimientoSeleccionado.diagnosticoCodigo && (
                <div className="mantenimientos-detalle-dato">
                  <span>Diagnóstico asociado</span>
                  <strong>{mantenimientoSeleccionado.diagnosticoCodigo}</strong>
                </div>
              )}

              <div className="mantenimientos-detalle-dato completo">
                <span>Trabajo previsto</span>
                <p>{mantenimientoSeleccionado.descripcion}</p>
              </div>

              {mantenimientoSeleccionado.estado === "Finalizado" && (
                <>
                  <div className="mantenimientos-detalle-dato completo">
                    <span>Actividades realizadas</span>
                    <p>
                      {mantenimientoSeleccionado.actividadesRealizadas ||
                        "Sin actividades registradas."}
                    </p>
                  </div>
                  <div className="mantenimientos-detalle-dato completo">
                    <span>Materiales y repuestos</span>
                    <p>
                      {mantenimientoSeleccionado.materiales ||
                        "No se registraron materiales."}
                    </p>
                  </div>
                  <div className="mantenimientos-detalle-dato completo">
                    <span>Observaciones del técnico</span>
                    <p>
                      {mantenimientoSeleccionado.observaciones ||
                        "Sin observaciones."}
                    </p>
                  </div>
                  <div className="mantenimientos-detalle-dato">
                    <span>Prueba de funcionamiento</span>
                    <strong>{mantenimientoSeleccionado.resultadoPrueba}</strong>
                  </div>
                  <div className="mantenimientos-detalle-dato completo">
                    <span>Observaciones de la prueba</span>
                    <p>
                      {mantenimientoSeleccionado.observacionesPrueba ||
                        "Sin observaciones adicionales."}
                    </p>
                  </div>
                </>
              )}
            </div>

            <div className="mantenimientos-modal-acciones">
              <button
                type="button"
                className="mantenimientos-boton-guardar"
                onClick={cerrarDetalles}
              >
                Cerrar ficha
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Mantenimientos;
