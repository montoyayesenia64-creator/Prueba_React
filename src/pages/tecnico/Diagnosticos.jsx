/* GUIA DE UBICACION
 * Módulo: Técnico; diagnóstico de fallas.
 * Este archivo: Registro, revisión, finalización y detalle de diagnósticos vinculados a equipos.
 * Se abre desde: Ruta /tecnico/diagnosticos.
 * Cambiar aquí: guardarDiagnostico; guardarDiagnosticos; iniciarRevision; finalizarDiagnostico; prepararEstadoImpresora.
 * Revisar también: src/styles/tecnico/Diagnosticos.css; src/pages/tecnico/Mantenimientos.jsx; src/pages/tecnico/Impresoras.jsx.
 * Datos e impacto: Claves locales diagnosticos e impresoras; un correctivo requerido puede dejar el equipo fuera de servicio.
 * Índice: src/UBICACION_DEL_CODIGO.md.
 * Alcance de esta guía: orientación; preservar la lógica y el aislamiento del módulo.
 * FIN GUIA DE UBICACION */
import { useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  ClipboardList,
  X,
  Activity,
  Eye,
  Play,
  CheckCircle,
} from "lucide-react";

import "../../styles/tecnico/Diagnosticos.css";

const formularioInicial = {
  codigo: "",
  impresoraId: "",
  falla: "",
  diagnostico: "",
  prioridad: "Media",
};

const resultadoInicial = {
  resultado: "",
  observaciones: "",
  requiereMantenimiento: false,
};

function leerLista(clave) {
  try {
    const datos = JSON.parse(localStorage.getItem(clave) || "[]");
    if (
      !Array.isArray(datos) ||
      datos.some((item) => !item || typeof item !== "object")
    ) {
      throw new Error("Formato de almacenamiento incompatible");
    }
    return { datos, error: "" };
  } catch {
    return {
      datos: [],
      error: `No se pudieron leer los datos de ${clave}. Se conservó el almacenamiento original; recupera esos datos antes de modificarlos.`,
    };
  }
}

function Diagnosticos() {
  const [lecturaDiagnosticos] = useState(() => leerLista("diagnosticos"));
  const [lecturaImpresoras] = useState(() => leerLista("impresoras"));
  const [diagnosticos, setDiagnosticos] = useState(lecturaDiagnosticos.datos);
  const [impresoras, setImpresoras] = useState(lecturaImpresoras.datos);

  const [busqueda, setBusqueda] = useState("");
  const [modalAbierto, setModalAbierto] = useState(false);
  const [modalDetalles, setModalDetalles] = useState(false);
  const [modalFinalizar, setModalFinalizar] = useState(false);

  const [diagnosticoEditando, setDiagnosticoEditando] = useState(null);
  const [diagnosticoSeleccionado, setDiagnosticoSeleccionado] = useState(null);

  const [formulario, setFormulario] = useState(formularioInicial);
  const [formularioResultado, setFormularioResultado] =
    useState(resultadoInicial);

  // Solo los eventos de edición escriben datos. Montar esta pantalla nunca
  // reemplaza valores corruptos o incompatibles por un arreglo vacío.
  function guardarDiagnosticos(nuevos, nuevasImpresoras = null) {
    const lecturaActual = leerLista("diagnosticos");
    if (lecturaDiagnosticos.error || lecturaActual.error) {
      alert(lecturaDiagnosticos.error || lecturaActual.error);
      return false;
    }

    let respaldoDiagnosticos;
    try {
      respaldoDiagnosticos = localStorage.getItem("diagnosticos");
      localStorage.setItem("diagnosticos", JSON.stringify(nuevos));
      if (nuevasImpresoras) {
        localStorage.setItem("impresoras", JSON.stringify(nuevasImpresoras));
      }
    } catch {
      // Si falla la segunda escritura, conservamos ambos conjuntos anteriores.
      if (respaldoDiagnosticos !== undefined) {
        try {
          if (respaldoDiagnosticos === null)
            localStorage.removeItem("diagnosticos");
          else localStorage.setItem("diagnosticos", respaldoDiagnosticos);
        } catch {
          // El navegador también puede impedir la restauración del respaldo.
        }
      }
      alert(
        "No se pudieron guardar los cambios. Revisa el almacenamiento del navegador.",
      );
      return false;
    }

    setDiagnosticos(nuevos);
    if (nuevasImpresoras) setImpresoras(nuevasImpresoras);
    return true;
  }

  const impresorasActivas = impresoras.filter(
    (impresora) => impresora.activa !== false,
  );

  const diagnosticosFiltrados = diagnosticos.filter((item) =>
    `${item.codigo} ${item.impresora} ${item.falla} ${item.diagnostico}`
      .toLowerCase()
      .includes(busqueda.toLowerCase()),
  );

  const pendientes = diagnosticos.filter(
    (item) => item.estado === "Pendiente",
  ).length;

  const enRevision = diagnosticos.filter(
    (item) => item.estado === "En revisión",
  ).length;

  const finalizados = diagnosticos.filter(
    (item) => item.estado === "Finalizado",
  ).length;

  function abrirFormulario(diagnostico = null) {
    setDiagnosticoEditando(diagnostico);

    if (diagnostico) {
      setFormulario({
        codigo: diagnostico.codigo,
        impresoraId: diagnostico.impresoraId || "",
        falla: diagnostico.falla,
        diagnostico: diagnostico.diagnostico,
        prioridad: diagnostico.prioridad,
      });
    } else {
      setFormulario(formularioInicial);
    }

    setModalAbierto(true);
  }

  function cerrarFormulario() {
    setModalAbierto(false);
    setDiagnosticoEditando(null);
    setFormulario(formularioInicial);
  }

  function manejarCambio(event) {
    const { name, value } = event.target;

    setFormulario((actual) => ({
      ...actual,
      [name]: value,
    }));
  }

  function guardarDiagnostico(event) {
    event.preventDefault();

    const codigoExiste = diagnosticos.some(
      (item) =>
        String(item.codigo || "").toLowerCase() ===
          formulario.codigo.trim().toLowerCase() &&
        item.id !== diagnosticoEditando?.id,
    );

    if (codigoExiste) {
      alert("Ya existe un diagnóstico con ese código.");
      return;
    }

    const impresoraSeleccionada = impresorasActivas.find(
      (item) => String(item.id) === String(formulario.impresoraId),
    );

    if (!impresoraSeleccionada) {
      alert("Debes seleccionar una impresora activa.");
      return;
    }

    const datos = {
      ...formulario,
      codigo: formulario.codigo.trim(),
      impresoraId: impresoraSeleccionada.id,
      impresora: `${impresoraSeleccionada.codigo} - ${impresoraSeleccionada.nombre}`,
      falla: formulario.falla.trim(),
      diagnostico: formulario.diagnostico.trim(),
    };

    let nuevos;
    if (diagnosticoEditando) {
      nuevos = diagnosticos.map((item) =>
        item.id === diagnosticoEditando.id ? { ...item, ...datos } : item,
      );
    } else {
      const fechaRegistro = new Date();
      nuevos = [
        ...diagnosticos,
        {
          id: fechaRegistro.getTime(),
          ...datos,
          estado: "Pendiente",
          fechaRegistro: fechaRegistro.toLocaleString("es-CO"),
          fechaFinalizacion: "",
          resultado: "",
          observaciones: "",
          requiereMantenimiento: false,
        },
      ];
    }

    if (guardarDiagnosticos(nuevos)) cerrarFormulario();
  }

  function iniciarRevision(diagnostico) {
    const confirmar = window.confirm(
      `¿Deseas iniciar la revisión del diagnóstico ${diagnostico.codigo}?`,
    );

    if (!confirmar) return;

    guardarDiagnosticos(
      diagnosticos.map((item) =>
        item.id === diagnostico.id
          ? {
              ...item,
              estado: "En revisión",
              fechaInicioRevision: new Date().toLocaleString("es-CO"),
            }
          : item,
      ),
    );
  }

  function abrirFinalizacion(diagnostico) {
    setDiagnosticoSeleccionado(diagnostico);
    setFormularioResultado(resultadoInicial);
    setModalFinalizar(true);
  }

  function manejarCambioResultado(event) {
    const { name, value, type, checked } = event.target;

    setFormularioResultado((actual) => ({
      ...actual,
      [name]: type === "checkbox" ? checked : value,
    }));
  }
  function prepararEstadoImpresora(impresoraId, nuevoEstado) {
    const lectura = leerLista("impresoras");
    if (lectura.error) throw new Error(lectura.error);
    const guardadas = lectura.datos;

    const impresoraExiste = guardadas.some(
      (item) => String(item.id) === String(impresoraId),
    );

    if (!impresoraExiste) {
      throw new Error("No se encontró la impresora relacionada.");
    }

    const actualizadas = guardadas.map((item) => {
      if (String(item.id) !== String(impresoraId)) {
        return item;
      }

      // Si ya hay una intervención en marcha, no la sobrescribimos.
      if (item.estado === "En mantenimiento") {
        return item;
      }

      return {
        ...item,
        estado: nuevoEstado,
      };
    });

    return actualizadas;
  }

  function finalizarDiagnostico(event) {
    event.preventDefault();

    if (!diagnosticoSeleccionado) return;

    let nuevasImpresoras = null;
    if (formularioResultado.requiereMantenimiento) {
      try {
        nuevasImpresoras = prepararEstadoImpresora(
          diagnosticoSeleccionado.impresoraId,
          "Fuera de servicio",
        );
      } catch (error) {
        alert(error.message);
        return;
      }
    }

    const nuevos = diagnosticos.map((item) =>
      item.id === diagnosticoSeleccionado.id
        ? {
            ...item,
            estado: "Finalizado",
            resultado: formularioResultado.resultado.trim(),
            observaciones: formularioResultado.observaciones.trim(),
            requiereMantenimiento: formularioResultado.requiereMantenimiento,
            fechaFinalizacion: new Date().toLocaleString("es-CO"),
          }
        : item,
    );

    if (!guardarDiagnosticos(nuevos, nuevasImpresoras)) return;

    setModalFinalizar(false);
    setDiagnosticoSeleccionado(null);
    setFormularioResultado(resultadoInicial);
  }

  function verDetalles(diagnostico) {
    setDiagnosticoSeleccionado(diagnostico);
    setModalDetalles(true);
  }

  function cerrarDetalles() {
    setModalDetalles(false);
    setDiagnosticoSeleccionado(null);
  }

  return (
    <div className="diagnosticos">
      {(lecturaDiagnosticos.error || lecturaImpresoras.error) && (
        <p className="diagnosticos-aviso" role="alert">
          {lecturaDiagnosticos.error || lecturaImpresoras.error}
        </p>
      )}

      <div className="diagnosticos-encabezado">
        <div>
          <span className="diagnosticos-subtitulo">ÁREA TÉCNICA</span>
          <h2>Diagnóstico de fallas</h2>
          <p>Identificación y seguimiento de problemas en las impresoras 3D.</p>
        </div>

        <button
          className="diagnosticos-boton-nuevo"
          onClick={() => abrirFormulario()}
          disabled={Boolean(
            lecturaDiagnosticos.error || lecturaImpresoras.error,
          )}
        >
          <Plus size={18} />
          Nuevo diagnóstico
        </button>
      </div>

      <div className="diagnosticos-resumen">
        <div className="diagnosticos-tarjeta">
          <div className="diagnosticos-tarjeta-icono morado">
            <ClipboardList size={21} />
          </div>
          <span>Total de diagnósticos</span>
          <strong>{diagnosticos.length}</strong>
        </div>

        <div className="diagnosticos-tarjeta">
          <div className="diagnosticos-tarjeta-icono naranja">
            <Activity size={21} />
          </div>
          <span>Pendientes</span>
          <strong>{pendientes}</strong>
        </div>

        <div className="diagnosticos-tarjeta">
          <div className="diagnosticos-tarjeta-icono azul">
            <Activity size={21} />
          </div>
          <span>En revisión</span>
          <strong>{enRevision}</strong>
        </div>

        <div className="diagnosticos-tarjeta">
          <div className="diagnosticos-tarjeta-icono verde">
            <CheckCircle size={21} />
          </div>
          <span>Finalizados</span>
          <strong>{finalizados}</strong>
        </div>
      </div>

      <div className="diagnosticos-contenido">
        <div className="diagnosticos-contenido-encabezado">
          <div>
            <h3>Historial de diagnósticos</h3>
            <p>Consulta los reportes y administra su proceso de revisión.</p>
          </div>

          <div className="diagnosticos-buscador">
            <Search size={18} />
            <input
              type="text"
              placeholder="Buscar diagnóstico..."
              value={busqueda}
              onChange={(event) => setBusqueda(event.target.value)}
            />
          </div>
        </div>

        <div className="diagnosticos-tabla-contenedor">
          <table className="diagnosticos-tabla">
            <thead>
              <tr>
                <th>Código</th>
                <th>Impresora</th>
                <th>Falla reportada</th>
                <th>Prioridad</th>
                <th>Estado</th>
                <th>Fecha</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {diagnosticosFiltrados.length > 0 ? (
                diagnosticosFiltrados.map((item) => (
                  <tr key={item.id}>
                    <td className="diagnosticos-codigo">{item.codigo}</td>

                    <td>{item.impresora}</td>

                    <td>{item.falla}</td>

                    <td>
                      <span
                        className={`diagnosticos-etiqueta prioridad-${String(item.prioridad || "").toLowerCase()}`}
                      >
                        {item.prioridad}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`diagnosticos-etiqueta estado-${String(
                          item.estado || "",
                        )
                          .toLowerCase()
                          .replace(" ", "-")}`}
                      >
                        {item.estado}
                      </span>
                    </td>

                    <td>{item.fechaRegistro || "Sin fecha"}</td>

                    <td>
                      <div className="diagnosticos-acciones-tabla">
                        <button
                          className="diagnosticos-accion ver"
                          onClick={() => verDetalles(item)}
                          title="Ver detalles"
                        >
                          <Eye size={16} />
                        </button>

                        {item.estado !== "Finalizado" && (
                          <button
                            className="diagnosticos-accion editar"
                            onClick={() => abrirFormulario(item)}
                            title="Editar diagnóstico"
                          >
                            <Pencil size={16} />
                          </button>
                        )}

                        {item.estado === "Pendiente" && (
                          <button
                            className="diagnosticos-accion iniciar"
                            onClick={() => iniciarRevision(item)}
                            title="Iniciar revisión"
                          >
                            <Play size={16} />
                          </button>
                        )}

                        {item.estado === "En revisión" && (
                          <button
                            className="diagnosticos-accion finalizar"
                            onClick={() => abrirFinalizacion(item)}
                            title="Finalizar diagnóstico"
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
                  <td colSpan="7" className="diagnosticos-vacio">
                    <ClipboardList size={32} />
                    <span>No hay diagnósticos registrados.</span>
                    <small>
                      Los diagnósticos que registres aparecerán aquí.
                    </small>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal para registrar o editar */}

      {modalAbierto && (
        <div className="diagnosticos-modal-fondo">
          <div className="diagnosticos-modal">
            <div className="diagnosticos-modal-encabezado">
              <div>
                <span>GESTIÓN TÉCNICA</span>
                <h3>
                  {diagnosticoEditando
                    ? "Editar diagnóstico"
                    : "Nuevo diagnóstico"}
                </h3>
                <p>Registra la información inicial de la falla.</p>
              </div>

              <button
                onClick={cerrarFormulario}
                className="diagnosticos-cerrar"
                type="button"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={guardarDiagnostico}>
              <div className="diagnosticos-formulario">
                <label>
                  Código del diagnóstico
                  <input
                    type="text"
                    name="codigo"
                    value={formulario.codigo}
                    onChange={manejarCambio}
                    placeholder="Ej: DIA-001"
                    required
                  />
                </label>

                <label>
                  Impresora
                  <select
                    name="impresoraId"
                    value={formulario.impresoraId}
                    onChange={manejarCambio}
                    required
                  >
                    <option value="">Seleccionar impresora</option>

                    {impresorasActivas.map((impresora) => (
                      <option key={impresora.id} value={impresora.id}>
                        {impresora.codigo} - {impresora.nombre} (
                        {impresora.estado})
                      </option>
                    ))}
                  </select>
                  {impresorasActivas.length === 0 && (
                    <small className="diagnosticos-aviso">
                      No hay impresoras activas registradas.
                    </small>
                  )}
                </label>

                <label className="diagnosticos-campo-completo">
                  Falla reportada
                  <textarea
                    name="falla"
                    value={formulario.falla}
                    onChange={manejarCambio}
                    placeholder="Describe la falla reportada..."
                    required
                  />
                </label>

                <label className="diagnosticos-campo-completo">
                  Descripción inicial del diagnóstico
                  <textarea
                    name="diagnostico"
                    value={formulario.diagnostico}
                    onChange={manejarCambio}
                    placeholder="Registra las observaciones iniciales..."
                    required
                  />
                </label>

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
              </div>

              <div className="diagnosticos-modal-acciones">
                <button
                  type="button"
                  className="diagnosticos-boton-cancelar"
                  onClick={cerrarFormulario}
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  className="diagnosticos-boton-guardar"
                  disabled={impresorasActivas.length === 0}
                >
                  {diagnosticoEditando
                    ? "Guardar cambios"
                    : "Registrar diagnóstico"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal para finalizar diagnóstico */}

      {modalFinalizar && diagnosticoSeleccionado && (
        <div className="diagnosticos-modal-fondo">
          <div className="diagnosticos-modal">
            <div className="diagnosticos-modal-encabezado">
              <div>
                <span>CIERRE DEL REPORTE</span>
                <h3>Finalizar diagnóstico</h3>
                <p>
                  Registra el resultado de la revisión de{" "}
                  {diagnosticoSeleccionado.codigo}.
                </p>
              </div>

              <button
                onClick={() => setModalFinalizar(false)}
                className="diagnosticos-cerrar"
                type="button"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={finalizarDiagnostico}>
              <div className="diagnosticos-formulario diagnosticos-formulario-finalizar">
                <label className="diagnosticos-campo-completo">
                  Resultado del diagnóstico
                  <textarea
                    name="resultado"
                    value={formularioResultado.resultado}
                    onChange={manejarCambioResultado}
                    placeholder="Describe qué se encontró después de revisar la impresora..."
                    required
                  />
                </label>

                <label className="diagnosticos-campo-completo">
                  Observaciones técnicas
                  <textarea
                    name="observaciones"
                    value={formularioResultado.observaciones}
                    onChange={manejarCambioResultado}
                    placeholder="Registra recomendaciones u observaciones adicionales..."
                  />
                </label>

                <label className="diagnosticos-checkbox">
                  <input
                    type="checkbox"
                    name="requiereMantenimiento"
                    checked={formularioResultado.requiereMantenimiento}
                    onChange={manejarCambioResultado}
                  />
                  <span>La impresora requiere mantenimiento correctivo.</span>
                </label>
              </div>

              <div className="diagnosticos-modal-acciones">
                <button
                  type="button"
                  className="diagnosticos-boton-cancelar"
                  onClick={() => setModalFinalizar(false)}
                >
                  Cancelar
                </button>

                <button type="submit" className="diagnosticos-boton-guardar">
                  <CheckCircle size={16} />
                  Finalizar diagnóstico
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal para consultar detalles */}

      {modalDetalles && diagnosticoSeleccionado && (
        <div className="diagnosticos-modal-fondo">
          <div className="diagnosticos-modal diagnosticos-modal-detalles">
            <div className="diagnosticos-modal-encabezado">
              <div>
                <span>INFORMACIÓN DEL REPORTE</span>
                <h3>{diagnosticoSeleccionado.codigo}</h3>
                <p>Detalle del diagnóstico técnico registrado.</p>
              </div>

              <button
                onClick={cerrarDetalles}
                className="diagnosticos-cerrar"
                type="button"
              >
                <X size={20} />
              </button>
            </div>

            <div className="diagnosticos-detalles">
              <div className="diagnosticos-detalle-dato">
                <span>Impresora</span>
                <strong>{diagnosticoSeleccionado.impresora}</strong>
              </div>

              <div className="diagnosticos-detalle-dato">
                <span>Fecha de registro</span>
                <strong>
                  {diagnosticoSeleccionado.fechaRegistro || "Sin fecha"}
                </strong>
              </div>

              <div className="diagnosticos-detalle-dato">
                <span>Prioridad</span>
                <strong>{diagnosticoSeleccionado.prioridad}</strong>
              </div>

              <div className="diagnosticos-detalle-dato">
                <span>Estado</span>
                <strong>{diagnosticoSeleccionado.estado}</strong>
              </div>

              <div className="diagnosticos-detalle-dato completo">
                <span>Falla reportada</span>
                <p>{diagnosticoSeleccionado.falla}</p>
              </div>

              <div className="diagnosticos-detalle-dato completo">
                <span>Descripción inicial</span>
                <p>{diagnosticoSeleccionado.diagnostico}</p>
              </div>

              {diagnosticoSeleccionado.fechaInicioRevision && (
                <div className="diagnosticos-detalle-dato completo">
                  <span>Inicio de revisión</span>
                  <p>{diagnosticoSeleccionado.fechaInicioRevision}</p>
                </div>
              )}

              {diagnosticoSeleccionado.estado === "Finalizado" && (
                <>
                  <div className="diagnosticos-detalle-dato completo">
                    <span>Resultado del diagnóstico</span>
                    <p>{diagnosticoSeleccionado.resultado}</p>
                  </div>

                  <div className="diagnosticos-detalle-dato completo">
                    <span>Observaciones técnicas</span>
                    <p>
                      {diagnosticoSeleccionado.observaciones ||
                        "Sin observaciones adicionales."}
                    </p>
                  </div>

                  <div className="diagnosticos-detalle-dato completo">
                    <span>Mantenimiento correctivo</span>
                    <p>
                      {diagnosticoSeleccionado.requiereMantenimiento
                        ? "Sí, requiere mantenimiento correctivo."
                        : "No requiere mantenimiento correctivo."}
                    </p>
                  </div>

                  <div className="diagnosticos-detalle-dato completo">
                    <span>Fecha de finalización</span>
                    <p>
                      {diagnosticoSeleccionado.fechaFinalizacion || "Sin fecha"}
                    </p>
                  </div>
                </>
              )}
            </div>

            <div className="diagnosticos-modal-acciones">
              <button
                type="button"
                className="diagnosticos-boton-guardar"
                onClick={cerrarDetalles}
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Diagnosticos;
