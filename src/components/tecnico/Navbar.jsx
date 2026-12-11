/* GUIA DE UBICACION
 * Módulo: Técnico; cabecera y perfil.
 * Este archivo: Título recibido del Layout y modal de edición de datos y fotografía del técnico.
 * Se abre desde: Se monta en src/components/tecnico/Layout.jsx.
 * Cambiar aquí: perfilInicial; leerPerfil; guardarPerfil; cambiarCampo; cambiarFoto; abrirModal.
 * Revisar también: src/styles/tecnico/Navbar.css; src/components/tecnico/Layout.jsx; src/utils/persistence.js.
 * Datos e impacto: Persiste tecnicoPerfil localmente; buscador y botón de avisos no consultan un servicio remoto.
 * Índice: src/UBICACION_DEL_CODIGO.md.
 * Alcance de esta guía: orientación; preservar la lógica y el aislamiento del módulo.
 * FIN GUIA DE UBICACION */
import { useEffect, useState } from "react";
import {
  persistentErrorMessage,
  readPersistentValue,
} from "../../utils/persistence.js";
import {
  Search,
  Bell,
  ChevronDown,
  UserRound,
  X,
  Pencil,
  Save,
  Camera,
  Mail,
  Phone,
  Briefcase,
  IdCard,
  Building2,
} from "lucide-react";

import "../../styles/tecnico/Navbar.css";

const perfilInicial = {
  nombre: "Técnico",
  documento: "",
  correo: "",
  telefono: "",
  cargo: "Administrador técnico",
  area: "Área técnica",
  foto: "",
};

function leerPerfil() {
  try {
    const datos = JSON.parse(localStorage.getItem("tecnicoPerfil"));

    return datos && typeof datos === "object" && !Array.isArray(datos)
      ? {
          ...perfilInicial,
          ...datos,
          nombre:
            typeof datos.nombre === "string"
              ? datos.nombre
              : perfilInicial.nombre,
        }
      : perfilInicial;
  } catch {
    return perfilInicial;
  }
}

function Navbar({ titulo = "Panel principal" }) {
  const [perfil, setPerfil] = useState(leerPerfil);
  const [formulario, setFormulario] = useState(leerPerfil);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    function actualizarPerfil() {
      setPerfil(leerPerfil());
    }

    window.addEventListener("storage", actualizarPerfil);

    return () => {
      window.removeEventListener("storage", actualizarPerfil);
    };
  }, []);

  useEffect(() => {
    if (!modalAbierto) return;

    function cerrarConEscape(event) {
      if (event.key === "Escape") {
        cerrarModal();
      }
    }

    window.addEventListener("keydown", cerrarConEscape);

    return () => {
      window.removeEventListener("keydown", cerrarConEscape);
    };
  }, [modalAbierto]);

  function abrirModal() {
    setFormulario({ ...perfil });
    setEditando(false);
    setError("");
    setModalAbierto(true);
  }

  function cerrarModal() {
    setModalAbierto(false);
    setEditando(false);
    setError("");
  }

  function cambiarCampo(event) {
    const { name, value } = event.target;

    setFormulario((actual) => ({
      ...actual,
      [name]: value,
    }));
  }

  function activarEdicion() {
    setFormulario({ ...perfil });
    setEditando(true);
    setError("");
  }

  function cancelarEdicion() {
    setFormulario({ ...perfil });
    setEditando(false);
    setError("");
  }

  function cambiarFoto(event) {
    const archivo = event.target.files?.[0];

    if (!archivo) return;

    if (!archivo.type.startsWith("image/")) {
      setError("Selecciona un archivo de imagen válido.");
      event.target.value = "";
      return;
    }

    if (archivo.size > 1024 * 1024) {
      setError("La imagen debe pesar máximo 1 MB.");
      event.target.value = "";
      return;
    }

    const lector = new FileReader();

    lector.onload = () => {
      setFormulario((actual) => ({
        ...actual,
        foto: lector.result,
      }));

      setError("");
    };

    lector.onerror = () => {
      setError("No se pudo cargar la imagen. Inténtalo nuevamente.");
    };

    lector.readAsDataURL(archivo);
    event.target.value = "";
  }

  function guardarPerfil(event) {
    event.preventDefault();

    const actual = readPersistentValue("tecnicoPerfil", perfilInicial);
    if (!actual.canPersist) {
      setError(persistentErrorMessage(actual.error));
      return;
    }

    if (!formulario.nombre.trim()) {
      setError("El nombre del técnico es obligatorio.");
      return;
    }

    try {
      const perfilActualizado = {
        ...formulario,
        nombre: formulario.nombre.trim(),
      };

      localStorage.setItem("tecnicoPerfil", JSON.stringify(perfilActualizado));

      setPerfil(perfilActualizado);
      setFormulario(perfilActualizado);
      setEditando(false);
      setError("");
    } catch {
      setError(
        "No se pudieron guardar los cambios. Prueba con una imagen más pequeña.",
      );
    }
  }

  const iniciales =
    perfil.nombre
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((palabra) => palabra[0].toUpperCase())
      .join("") || "T";

  return (
    <>
      <header className="navbar-tecnico">
        <div className="navbar-tecnico__title">
          <h1>{titulo}</h1>
          <p>Bienvenido al módulo de gestión técnica</p>
        </div>

        <div className="navbar-tecnico__actions">
          <div className="navbar-tecnico__search">
            <Search size={18} />
            <input type="text" placeholder="Buscar..." aria-label="Buscar" />
          </div>

          <button
            className="navbar-tecnico__notification"
            aria-label="Notificaciones"
            type="button"
          >
            <Bell size={20} />
            <span className="navbar-tecnico__notification-dot"></span>
          </button>

          <button
            className="navbar-tecnico__profile"
            onClick={abrirModal}
            type="button"
            aria-label="Abrir perfil del técnico"
          >
            <div className="navbar-tecnico__avatar">
              {perfil.foto ? (
                <img src={perfil.foto} alt="Foto del técnico" />
              ) : (
                iniciales
              )}
            </div>

            <div className="navbar-tecnico__profile-info">
              <strong>{perfil.nombre}</strong>
              <span>{perfil.cargo}</span>
            </div>

            <ChevronDown size={16} />
          </button>
        </div>
      </header>

      {/* MODAL DEL PERFIL */}

      {modalAbierto && (
        <div
          className="perfil-modal-fondo"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              cerrarModal();
            }
          }}
        >
          <div
            className="perfil-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="perfil-modal-titulo"
          >
            <div className="perfil-modal-encabezado">
              <div>
                <span className="perfil-modal-etiqueta">
                  CONFIGURACIÓN DE CUENTA
                </span>

                <h2 id="perfil-modal-titulo">Perfil del técnico</h2>

                <p>Consulta y administra tu información personal.</p>
              </div>

              <button
                className="perfil-modal-cerrar"
                onClick={cerrarModal}
                type="button"
                aria-label="Cerrar perfil"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={guardarPerfil}>
              <div className="perfil-modal-contenido">
                {/* FOTO Y DATOS PRINCIPALES */}

                <div className="perfil-presentacion">
                  <div className="perfil-foto-contenedor">
                    <div className="perfil-foto">
                      {formulario.foto ? (
                        <img src={formulario.foto} alt="Foto del técnico" />
                      ) : (
                        <span>{iniciales}</span>
                      )}
                    </div>

                    {editando && (
                      <label
                        className="perfil-cambiar-foto"
                        title="Cambiar foto de perfil"
                      >
                        <Camera size={16} />
                        <input
                          type="file"
                          accept="image/*"
                          onChange={cambiarFoto}
                        />
                      </label>
                    )}
                  </div>

                  <div className="perfil-presentacion-info">
                    <h3>{formulario.nombre || "Técnico"}</h3>
                    <span>{formulario.cargo || "Cargo sin definir"}</span>
                    <small>{formulario.area || "Área técnica"}</small>
                  </div>

                  {!editando && (
                    <button
                      className="perfil-boton-editar"
                      type="button"
                      onClick={activarEdicion}
                    >
                      <Pencil size={15} />
                      Editar
                    </button>
                  )}
                </div>

                <div className="perfil-formulario-titulo">
                  <UserRound size={17} />
                  <h3>Información personal</h3>
                </div>

                <div className="perfil-campos">
                  <div className="perfil-campo">
                    <label htmlFor="perfil-nombre">Nombre completo</label>

                    <div className="perfil-input-contenedor">
                      <UserRound size={17} />

                      <input
                        id="perfil-nombre"
                        name="nombre"
                        type="text"
                        value={formulario.nombre}
                        onChange={cambiarCampo}
                        disabled={!editando}
                        placeholder="Nombre completo"
                        required
                      />
                    </div>
                  </div>

                  <div className="perfil-campo">
                    <label htmlFor="perfil-documento">
                      Documento de identidad
                    </label>

                    <div className="perfil-input-contenedor">
                      <IdCard size={17} />

                      <input
                        id="perfil-documento"
                        name="documento"
                        type="text"
                        value={formulario.documento}
                        onChange={cambiarCampo}
                        disabled={!editando}
                        placeholder="Número de documento"
                      />
                    </div>
                  </div>

                  <div className="perfil-campo">
                    <label htmlFor="perfil-correo">Correo electrónico</label>

                    <div className="perfil-input-contenedor">
                      <Mail size={17} />

                      <input
                        id="perfil-correo"
                        name="correo"
                        type="email"
                        value={formulario.correo}
                        onChange={cambiarCampo}
                        disabled={!editando}
                        placeholder="correo@ejemplo.com"
                      />
                    </div>
                  </div>

                  <div className="perfil-campo">
                    <label htmlFor="perfil-telefono">Teléfono</label>

                    <div className="perfil-input-contenedor">
                      <Phone size={17} />

                      <input
                        id="perfil-telefono"
                        name="telefono"
                        type="tel"
                        value={formulario.telefono}
                        onChange={cambiarCampo}
                        disabled={!editando}
                        placeholder="Número de contacto"
                      />
                    </div>
                  </div>
                </div>

                <div className="perfil-formulario-titulo perfil-titulo-laboral">
                  <Briefcase size={17} />
                  <h3>Información laboral</h3>
                </div>

                <div className="perfil-campos">
                  <div className="perfil-campo">
                    <label htmlFor="perfil-cargo">Cargo</label>

                    <div className="perfil-input-contenedor">
                      <Briefcase size={17} />

                      <input
                        id="perfil-cargo"
                        name="cargo"
                        type="text"
                        value={formulario.cargo}
                        onChange={cambiarCampo}
                        disabled={!editando}
                        placeholder="Cargo"
                      />
                    </div>
                  </div>

                  <div className="perfil-campo">
                    <label htmlFor="perfil-area">Área de trabajo</label>

                    <div className="perfil-input-contenedor">
                      <Building2 size={17} />

                      <input
                        id="perfil-area"
                        name="area"
                        type="text"
                        value={formulario.area}
                        onChange={cambiarCampo}
                        disabled={!editando}
                        placeholder="Área de trabajo"
                      />
                    </div>
                  </div>
                </div>

                {error && <div className="perfil-error">{error}</div>}
              </div>

              <div className="perfil-modal-pie">
                <span>PrintSmart 3D · Perfil técnico</span>

                {editando ? (
                  <div className="perfil-modal-botones">
                    <button
                      className="perfil-boton-cancelar"
                      type="button"
                      onClick={cancelarEdicion}
                    >
                      Cancelar
                    </button>

                    <button className="perfil-boton-guardar" type="submit">
                      <Save size={16} />
                      Guardar cambios
                    </button>
                  </div>
                ) : (
                  <button
                    className="perfil-boton-cerrar"
                    type="button"
                    onClick={cerrarModal}
                  >
                    Cerrar
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default Navbar;
