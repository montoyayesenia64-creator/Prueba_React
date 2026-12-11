/* GUIA DE UBICACION
 * Módulo: Técnico; inventario de equipos.
 * Este archivo: Alta, edición, fotografía, búsqueda y baja de impresoras.
 * Se abre desde: Ruta /tecnico/impresoras.
 * Cambiar aquí: formularioInicial; abrirFormulario; guardarImpresora; guardarEnAlmacenamiento; darDeBaja.
 * Revisar también: src/styles/tecnico/Impresoras.css; src/pages/tecnico/Mantenimientos.jsx; src/utils/persistence.js.
 * Datos e impacto: Clave local impresoras; conservar campos al editar y bloquear baja con intervención abierta.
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
  Pencil,
  Printer,
  X,
  Trash2,
  MapPin,
  Cpu,
  Monitor,
} from "lucide-react";

import "../../styles/tecnico/Impresoras.css";

const formularioInicial = {
  codigo: "",
  nombre: "",
  modelo: "",
  ubicacion: "",
  foto: "",
};

// Lectura segura de la información almacenada.
function leerLocal(clave) {
  try {
    const datos = JSON.parse(localStorage.getItem(clave) || "[]");
    return Array.isArray(datos) ? datos : [];
  } catch {
    return [];
  }
}

// Reduce la fotografía para evitar ocupar demasiado espacio.
async function prepararFoto(archivo) {
  const url = URL.createObjectURL(archivo);

  try {
    const imagen = await new Promise((resolve, reject) => {
      const elemento = new Image();

      elemento.onload = () => resolve(elemento);
      elemento.onerror = () => {
        reject(new Error("No se pudo cargar la imagen"));
      };

      elemento.src = url;
    });

    const maximo = 900;

    const escala = Math.min(
      1,
      maximo / Math.max(imagen.naturalWidth, imagen.naturalHeight),
    );

    const ancho = Math.round(imagen.naturalWidth * escala);
    const alto = Math.round(imagen.naturalHeight * escala);

    const canvas = document.createElement("canvas");
    canvas.width = ancho;
    canvas.height = alto;

    const contexto = canvas.getContext("2d");

    if (!contexto) {
      throw new Error("No se pudo procesar la fotografía");
    }

    contexto.fillStyle = "#ffffff";
    contexto.fillRect(0, 0, ancho, alto);

    contexto.drawImage(imagen, 0, 0, ancho, alto);

    const blob = await new Promise((resolve) => {
      canvas.toBlob(resolve, "image/jpeg", 0.78);
    });

    if (!blob) {
      throw new Error("No se pudo convertir la fotografía");
    }

    return await new Promise((resolve, reject) => {
      const lector = new FileReader();

      lector.onload = () => resolve(lector.result);
      lector.onerror = () => {
        reject(new Error("No se pudo leer la fotografía"));
      };

      lector.readAsDataURL(blob);
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

function Impresoras() {
  const [impresoras, setImpresoras] = useState(() => leerLocal("impresoras"));

  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState("Todas");

  const [modalAbierto, setModalAbierto] = useState(false);
  const [impresoraEditando, setImpresoraEditando] = useState(null);

  const [formulario, setFormulario] = useState(formularioInicial);

  const [cargandoFoto, setCargandoFoto] = useState(false);
  const [errorFoto, setErrorFoto] = useState("");

  // Guarda primero en localStorage y después actualiza la pantalla.
  function guardarEnAlmacenamiento(nuevasImpresoras) {
    const actual = readPersistentValue("impresoras", []);
    if (!actual.canPersist) {
      alert(persistentErrorMessage(actual.error));
      return false;
    }
    try {
      localStorage.setItem("impresoras", JSON.stringify(nuevasImpresoras));

      setImpresoras(nuevasImpresoras);
      return true;
    } catch {
      alert(
        "No se pudieron guardar los cambios. Es posible que el almacenamiento del navegador esté lleno. Intenta utilizar una fotografía más pequeña.",
      );

      return false;
    }
  }

  // Equipos que no han sido dados de baja.
  const impresorasActivas = impresoras.filter(
    (impresora) => impresora.activa !== false,
  );

  // Indicadores del inventario.
  const disponibles = impresorasActivas.filter(
    (item) => item.estado === "Disponible" || !item.estado,
  ).length;

  const enMantenimiento = impresorasActivas.filter(
    (item) => item.estado === "En mantenimiento",
  ).length;

  const fueraDeServicio = impresorasActivas.filter(
    (item) => item.estado === "Fuera de servicio",
  ).length;

  // Búsqueda y filtros.
  const impresorasFiltradas = impresorasActivas.filter((impresora) => {
    const coincideBusqueda =
      `${impresora.codigo} ${impresora.nombre} ${impresora.modelo} ${impresora.ubicacion}`
        .toLowerCase()
        .includes(busqueda.toLowerCase());

    const coincideEstado =
      filtroEstado === "Todas" ||
      (filtroEstado === "Disponible" &&
        (impresora.estado === "Disponible" || !impresora.estado)) ||
      impresora.estado === filtroEstado;

    return coincideBusqueda && coincideEstado;
  });

  // Abrir formulario para registrar o editar.
  function abrirFormulario(impresora = null) {
    setImpresoraEditando(impresora);
    setErrorFoto("");

    if (impresora) {
      setFormulario({
        codigo: impresora.codigo || "",
        nombre: impresora.nombre || "",
        modelo: impresora.modelo || "",
        ubicacion: impresora.ubicacion || "",
        foto: impresora.foto || "",
      });
    } else {
      setFormulario({ ...formularioInicial });
    }

    setModalAbierto(true);
  }

  // Cerrar y limpiar el formulario.
  function cerrarFormulario() {
    setModalAbierto(false);
    setImpresoraEditando(null);
    setFormulario({ ...formularioInicial });
    setErrorFoto("");
  }

  // Cambios de los campos de texto.
  function manejarCambio(event) {
    const { name, value } = event.target;

    setFormulario((actual) => ({
      ...actual,
      [name]: value,
    }));
  }

  // Seleccionar y procesar una fotografía.
  async function manejarFoto(event) {
    const archivo = event.target.files?.[0];

    // Permite seleccionar nuevamente el mismo archivo.
    event.target.value = "";

    if (!archivo) return;

    if (!archivo.type.startsWith("image/")) {
      setErrorFoto("Selecciona un archivo de imagen válido.");
      return;
    }

    if (archivo.size > 15 * 1024 * 1024) {
      setErrorFoto("La imagen no puede superar los 15 MB.");
      return;
    }

    setCargandoFoto(true);
    setErrorFoto("");

    try {
      const foto = await prepararFoto(archivo);

      setFormulario((actual) => ({
        ...actual,
        foto,
      }));
    } catch {
      setErrorFoto(
        "No se pudo procesar la imagen. Intenta con otra fotografía.",
      );
    } finally {
      setCargandoFoto(false);
    }
  }

  // Registrar una nueva impresora o actualizar sus datos.
  function guardarImpresora(event) {
    event.preventDefault();

    if (cargandoFoto) return;

    const codigo = formulario.codigo.trim().toUpperCase();

    const codigoExiste = impresoras.some(
      (impresora) =>
        impresora.codigo?.trim().toUpperCase() === codigo &&
        impresora.id !== impresoraEditando?.id,
    );

    if (codigoExiste) {
      alert("Ya existe una impresora registrada con ese código.");
      return;
    }

    const datos = {
      codigo,
      nombre: formulario.nombre.trim(),
      modelo: formulario.modelo.trim(),
      ubicacion: formulario.ubicacion.trim(),
      foto: formulario.foto,
    };

    let nuevasImpresoras;

    if (impresoraEditando) {
      // Al editar se conserva el estado operativo del equipo.
      nuevasImpresoras = impresoras.map((impresora) =>
        impresora.id === impresoraEditando.id
          ? { ...impresora, ...datos }
          : impresora,
      );
    } else {
      // Los equipos nuevos comienzan disponibles.
      nuevasImpresoras = [
        ...impresoras,
        {
          id: Date.now(),
          ...datos,
          estado: "Disponible",
          activa: true,
        },
      ];
    }

    const guardado = guardarEnAlmacenamiento(nuevasImpresoras);

    if (guardado) {
      cerrarFormulario();
    }
  }

  // Dar de baja un equipo sin eliminar su registro histórico.
  function darDeBaja() {
    if (!impresoraEditando) return;

    const lecturaMantenimientos = readPersistentValue("mantenimientos", []);
    if (!lecturaMantenimientos.canPersist) {
      alert(persistentErrorMessage(lecturaMantenimientos.error));
      return;
    }
    const mantenimientos = leerLocal("mantenimientos");

    const tieneIntervencionActiva = mantenimientos.some(
      (mantenimiento) =>
        String(mantenimiento.impresoraId) === String(impresoraEditando.id) &&
        mantenimiento.estado !== "Finalizado",
    );

    if (
      impresoraEditando.estado === "En mantenimiento" ||
      tieneIntervencionActiva
    ) {
      alert(
        "No puedes dar de baja esta impresora mientras tenga un mantenimiento programado o en proceso.",
      );
      return;
    }

    const confirmar = window.confirm(
      `¿Estás seguro de dar de baja la impresora ${impresoraEditando.nombre}?`,
    );

    if (!confirmar) return;

    const nuevasImpresoras = impresoras.map((impresora) =>
      impresora.id === impresoraEditando.id
        ? { ...impresora, activa: false }
        : impresora,
    );

    const guardado = guardarEnAlmacenamiento(nuevasImpresoras);

    if (guardado) {
      cerrarFormulario();
    }
  }

  // Clase visual según el estado operativo.
  function obtenerClaseEstado(estado) {
    if (estado === "Disponible") return "disponible";
    if (estado === "En mantenimiento") return "mantenimiento";
    return "fuera-servicio";
  }

  return (
    <div className="impresoras">
      {/* ENCABEZADO */}

      <section className="impresoras-encabezado">
        <div>
          <span className="impresoras-etiqueta">INVENTARIO TÉCNICO</span>

          <h2>Parque de equipos</h2>

          <p>
            Consulta el estado y la información de las impresoras registradas.
          </p>
        </div>

        <button
          className="impresoras-boton-principal"
          onClick={() => abrirFormulario()}
        >
          <Plus size={18} />
          Registrar equipo
        </button>
      </section>

      {/* RESUMEN DEL INVENTARIO */}

      <section className="impresoras-barra-resumen">
        <div className="impresoras-total">
          <div className="impresoras-total-icono">
            <Printer size={22} />
          </div>

          <div>
            <strong>{impresorasActivas.length}</strong>
            <span>Equipos registrados</span>
          </div>
        </div>

        <div className="impresoras-resumen-estados">
          <span>
            <i className="punto disponible" />
            {disponibles} disponibles
          </span>

          <span>
            <i className="punto mantenimiento" />
            {enMantenimiento} en mantenimiento
          </span>

          <span>
            <i className="punto fuera-servicio" />
            {fueraDeServicio} fuera de servicio
          </span>
        </div>
      </section>

      {/* INVENTARIO DE IMPRESORAS */}

      <section className="impresoras-inventario">
        <div className="impresoras-inventario-encabezado">
          <div>
            <h3>Equipos del área técnica</h3>

            <p>Selecciona un equipo para consultar o editar sus datos.</p>
          </div>

          <div className="impresoras-busqueda">
            <Search size={18} />

            <input
              type="text"
              placeholder="Buscar por código, nombre o modelo..."
              value={busqueda}
              onChange={(event) => setBusqueda(event.target.value)}
            />
          </div>
        </div>

        {/* FILTROS */}

        <div className="impresoras-filtros">
          {[
            {
              nombre: "Todas",
              etiqueta: "Todos los equipos",
              cantidad: impresorasActivas.length,
            },
            {
              nombre: "Disponible",
              etiqueta: "Disponibles",
              cantidad: disponibles,
            },
            {
              nombre: "En mantenimiento",
              etiqueta: "En mantenimiento",
              cantidad: enMantenimiento,
            },
            {
              nombre: "Fuera de servicio",
              etiqueta: "Fuera de servicio",
              cantidad: fueraDeServicio,
            },
          ].map((filtro) => (
            <button
              key={filtro.nombre}
              className={
                filtroEstado === filtro.nombre
                  ? "impresoras-filtro activo"
                  : "impresoras-filtro"
              }
              onClick={() => setFiltroEstado(filtro.nombre)}
            >
              {filtro.etiqueta}
              <span>{filtro.cantidad}</span>
            </button>
          ))}
        </div>

        {/* TARJETAS DE IMPRESORAS */}

        {impresorasFiltradas.length > 0 ? (
          <div className="impresoras-grid">
            {impresorasFiltradas.map((impresora) => {
              const estado = impresora.estado || "Disponible";

              return (
                <article className="impresora-equipo" key={impresora.id}>
                  <div className="impresora-equipo-superior">
                    <div className="impresora-equipo-icono">
                      {impresora.foto ? (
                        <img
                          src={impresora.foto}
                          alt={`Fotografía de ${impresora.nombre}`}
                        />
                      ) : (
                        <Printer size={25} />
                      )}
                    </div>

                    <span
                      className={`impresora-estado ${obtenerClaseEstado(estado)}`}
                    >
                      {estado}
                    </span>
                  </div>

                  <div className="impresora-equipo-identificacion">
                    <span>{impresora.codigo}</span>

                    <h4>{impresora.nombre}</h4>

                    <p>{impresora.modelo}</p>
                  </div>

                  <div className="impresora-equipo-datos">
                    <div>
                      <Cpu size={16} />
                      <span>Modelo</span>
                      <strong>{impresora.modelo}</strong>
                    </div>

                    <div>
                      <MapPin size={16} />
                      <span>Ubicación</span>

                      <strong>
                        {impresora.ubicacion || "Sin ubicación registrada"}
                      </strong>
                    </div>
                  </div>

                  <div className="impresora-equipo-pie">
                    <button
                      onClick={() => abrirFormulario(impresora)}
                      title="Editar información del equipo"
                    >
                      <Pencil size={16} />
                      Editar equipo
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          /* INVENTARIO VACÍO */

          <div className="impresoras-vacio">
            <div className="impresoras-vacio-icono">
              <Monitor size={30} />
            </div>

            <strong>
              {busqueda || filtroEstado !== "Todas"
                ? "No encontramos equipos"
                : "El inventario todavía está vacío"}
            </strong>

            <p>
              {busqueda || filtroEstado !== "Todas"
                ? "Prueba con otro término o cambia el filtro seleccionado."
                : "Cuando registres una impresora, aparecerá en este espacio."}
            </p>

            {!busqueda && filtroEstado === "Todas" && (
              <button
                className="impresoras-boton-principal"
                onClick={() => abrirFormulario()}
              >
                <Plus size={17} />
                Registrar primera impresora
              </button>
            )}
          </div>
        )}
      </section>

      {/* MODAL DE REGISTRO Y EDICIÓN */}

      {modalAbierto && (
        <div className="impresoras-modal-fondo">
          <div className="impresoras-modal">
            <div className="impresoras-modal-encabezado">
              <div>
                <span>INVENTARIO DE EQUIPOS</span>

                <h3>
                  {impresoraEditando
                    ? "Editar equipo"
                    : "Registrar nueva impresora"}
                </h3>

                <p>Ingresa la información de identificación de la impresora.</p>
              </div>

              <button type="button" onClick={cerrarFormulario} title="Cerrar">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={guardarImpresora}>
              <div className="impresoras-formulario">
                {/* FOTOGRAFÍA */}

                <div className="impresoras-foto-campo">
                  <div className="impresoras-foto-preview">
                    {formulario.foto ? (
                      <img
                        src={formulario.foto}
                        alt="Vista previa de la impresora"
                      />
                    ) : (
                      <Printer size={32} />
                    )}
                  </div>

                  <div className="impresoras-foto-opciones">
                    <strong>Fotografía de la impresora</strong>

                    <p>
                      Selecciona una imagen para identificar visualmente este
                      equipo.
                    </p>

                    <label className="impresoras-foto-boton">
                      <Plus size={16} />
                      Adjuntar fotografía
                      <input
                        type="file"
                        accept="image/*"
                        onChange={manejarFoto}
                      />
                    </label>

                    {formulario.foto && (
                      <button
                        type="button"
                        className="impresoras-foto-quitar"
                        onClick={() => {
                          setFormulario((actual) => ({
                            ...actual,
                            foto: "",
                          }));
                          setErrorFoto("");
                        }}
                      >
                        Quitar fotografía
                      </button>
                    )}

                    {cargandoFoto && <small>Procesando fotografía...</small>}

                    {errorFoto && (
                      <small className="impresoras-foto-error">
                        {errorFoto}
                      </small>
                    )}
                  </div>
                </div>

                {/* DATOS DEL EQUIPO */}

                <label>
                  Código del equipo
                  <input
                    type="text"
                    name="codigo"
                    placeholder="Ej. IMP-001"
                    value={formulario.codigo}
                    onChange={manejarCambio}
                    required
                  />
                </label>

                <label>
                  Nombre de la impresora
                  <input
                    type="text"
                    name="nombre"
                    placeholder="Ej. Impresora principal"
                    value={formulario.nombre}
                    onChange={manejarCambio}
                    required
                  />
                </label>

                <label>
                  Modelo
                  <input
                    type="text"
                    name="modelo"
                    placeholder="Modelo del equipo"
                    value={formulario.modelo}
                    onChange={manejarCambio}
                    required
                  />
                </label>

                <label>
                  Ubicación
                  <input
                    type="text"
                    name="ubicacion"
                    placeholder="Ej. Laboratorio 1"
                    value={formulario.ubicacion}
                    onChange={manejarCambio}
                  />
                </label>
              </div>

              {/* NOTA SOBRE EL ESTADO */}

              <div className="impresoras-nota-estado">
                <Printer size={17} />

                <p>
                  El estado operativo se actualiza desde el módulo de
                  Mantenimientos. No se modifica manualmente desde el
                  inventario.
                </p>
              </div>

              {/* BOTONES */}

              <div className="impresoras-modal-acciones">
                {impresoraEditando && (
                  <button
                    type="button"
                    className="impresoras-boton-baja"
                    onClick={darDeBaja}
                  >
                    <Trash2 size={16} />
                    Dar de baja
                  </button>
                )}

                <div className="impresoras-modal-acciones-derecha">
                  <button
                    type="button"
                    className="impresoras-boton-cancelar"
                    onClick={cerrarFormulario}
                  >
                    Cancelar
                  </button>

                  <button
                    type="submit"
                    className="impresoras-boton-principal"
                    disabled={cargandoFoto}
                  >
                    {cargandoFoto
                      ? "Procesando imagen..."
                      : impresoraEditando
                        ? "Guardar cambios"
                        : "Registrar equipo"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Impresoras;
