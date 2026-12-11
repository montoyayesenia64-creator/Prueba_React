/* GUIA DE UBICACION
 * Módulo: administrador; layout compartido de las rutas /admin/.
 * Este archivo: menú, barra, Outlet, búsquedas por sección y diálogos globales.
 * Cambiar aquí: searches, modal, collapsed y mobileOpen para navegación visual y ventanas.
 * También aquí: handleLogout para delegar cierre; previewRole para mantenimiento; Outlet para props compartidas.
 * Revisar también: src/App.jsx, AdminLayout y RequireRole; src/components/Sidebar.jsx; src/components/Topbar.jsx.
 * Datos/impacto: usa AppProvider; App.jsx entrega sesión local y onLogout; no autentica en un servidor.
 * Estilos: src/pages/administrador/Administrador.css; el formulario global está en src/components/NewJobForm.jsx.
 * Índice: src/UBICACION_DEL_CODIGO.md
 * FIN GUIA DE UBICACION */
/**
 * @file Layout del panel: barra lateral/superior, rutas y diálogos de alcance global.
 * Recibe el usuario y el cierre de sesión local desde AdminLayout en App.jsx.
 * RequireRole comprueba la sesión local y el rol antes de montar este panel.
 */
import { useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import { Button, Icon, Modal } from "../../components/UI";
import ActivityList from "../../components/ActivityList";
import NewJobForm from "../../components/NewJobForm";
import { useAppData } from "../../context/AppContext";
import "./Administrador.css";

/**
 * Contenedor que distribuye búsqueda, preferencias y eventos a las siete páginas.
 * @param {object} props Datos y cierre recibidos de AdminLayout; opcionales para reutilización.
 * @param {{name: string, email: string, role: string}} [props.user] Usuario del login.
 * @param {() => (void | Promise<void>)} [props.onLogout] Cierre recibido de AdminLayout.
 * App.jsx limpia la sesión local y redirige; si falta el callback, se deshabilita la acción.
 * RequireRole en App.jsx comprueba la sesión y el rol antes de montar este layout.
 */
export default function Administrador({ user: authenticatedUser, onLogout }) {
  const { activity, users, settings, notify } = useAppData();
  const location = useLocation();
  const navigate = useNavigate();
  const section = location.pathname.split("/")[2] || "dashboard";
  // Cada sección conserva su consulta al navegar; estas búsquedas no se persisten.
  const [searches, setSearches] = useState({});
  const search = searches[section] || "";
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  // Una única clave (newJob, help, history, etc.) selecciona el diálogo global abierto.
  const [modal, setModal] = useState(null);
  const [loggingOut, setLoggingOut] = useState(false);
  // Solo sirve para visualizar mantenimiento como visitante, no como rol autenticado.
  const [previewRole, setPreviewRole] = useState("Admin");
  // Perfil visual de respaldo si se reutiliza sin user; no crea una sesión.
  const user = authenticatedUser ||
    users.find((item) => item.id === "USR-001") || {
      name: "Camilo Zambrano",
      email: "camilo@printsmart3d.com",
      role: "Admin",
    };
  /** Navega desde un diálogo y lo cierra para dejar visible la pantalla de destino. */
  const openSection = (path) => {
    navigate("/admin" + path);
    setModal(null);
  };
  const canLogout = typeof onLogout === "function";
  /** Delega el cierre real al login y mantiene el diálogo abierto si ocurre un error. */
  const handleLogout = async () => {
    if (!canLogout || loggingOut) return;
    setLoggingOut(true);
    try {
      await onLogout();
      setModal(null);
    } catch {
      notify("No se pudo cerrar la sesión. Inténtalo de nuevo.", "warning");
    } finally {
      setLoggingOut(false);
    }
  };
  // Solo la vista previa de mantenimiento puede sustituir al panel en este módulo.
  if (settings.maintenance && previewRole !== "Admin")
    return (
      <div className="session-screen">
        <section className="surface session-card">
          <span className="icon-tile yellow">
            <Icon name="tools" />
          </span>
          <h1>Estamos en mantenimiento</h1>
          <p className="muted">
            Volveremos pronto. Estamos preparando mejoras para tu experiencia de
            impresión.
          </p>
          <Button onClick={() => setPreviewRole("Admin")}>
            Volver a la vista de administrador
          </Button>
        </section>
      </div>
    );
  // El panel normal monta las páginas según la URL y los diálogos según modal.
  // App.jsx resuelve las rutas desconocidas mediante NotFound dentro de este Outlet.
  return (
    <div
      className={`admin-layout ${collapsed ? "menu-collapsed" : ""} ${mobileOpen ? "mobile-open" : ""}`}
    >
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>
      {mobileOpen && (
        <button
          className="mobile-overlay"
          aria-label="Cerrar menú"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed(!collapsed)}
        onNavigate={() => setMobileOpen(false)}
        onNewJob={() => setModal("newJob")}
        onHelp={() => setModal("help")}
        onLogout={() => setModal("logout")}
        logoutDisabled={!canLogout}
      />
      <div className="admin-main">
        <Topbar
          section={section}
          user={user}
          search={search}
          onSearch={(value) => setSearches({ ...searches, [section]: value })}
          onNotifications={() => setModal("notifications")}
          onHistory={() => setModal("history")}
          onProfile={() => setModal("profile")}
          onMenu={() => setMobileOpen(!mobileOpen)}
        />
        <main className="contenido-principal" id="contenido" tabIndex="-1">
          {settings.maintenance && (
            <div className="maintenance-banner">
              <Icon name="tools" />
              <span>
                Modo mantenimiento activo. Tu acceso de administrador sigue
                disponible.
              </span>
              <button
                className="text-button"
                onClick={() => setPreviewRole("Operador")}
              >
                Ver como visitante
              </button>
            </div>
          )}
          <Outlet context={{ search, onHistory: () => setModal("history") }} />
          <footer className="content-footer">
            <span>
              PrintSmart 3D <span className="footer-divider">/</span> Panel de
              gestión
            </span>
            <span>
              {new Intl.DateTimeFormat(settings.language, {
                timeZone: settings.timezone,
                dateStyle: "medium",
              }).format(new Date())}
            </span>
          </footer>
        </main>
      </div>
      {modal === "newJob" && (
        <Modal
          title="Nuevo Trabajo de Impresión"
          onClose={() => setModal(null)}
        >
          <NewJobForm onClose={() => setModal(null)} />
        </Modal>
      )}
      {(modal === "history" || modal === "notifications") && (
        <Modal
          title={
            modal === "history" ? "Historial de actividad" : "Notificaciones"
          }
          onClose={() => setModal(null)}
        >
          <ActivityList
            items={modal === "notifications" ? activity.slice(0, 6) : activity}
          />
        </Modal>
      )}
      {modal === "help" && (
        <Modal title="Centro de Ayuda" onClose={() => setModal(null)}>
          <div className="help-content">
            <p>Administra tu producción desde un solo lugar.</p>
            <h3>Materiales y pedidos</h3>
            <p>
              Registra suministros, filtra el inventario y selecciona un
              material para editarlo. En Pedidos, abre el detalle para aprobar,
              imprimir y finalizar un trabajo. Iniciar impresión descuenta el
              consumo estimado del inventario.
            </p>
            <h3>Cotizaciones</h3>
            <p>
              Carga un STL en milímetros o utiliza el modelo de referencia.
              Ajusta material, relleno, capa y mano de obra; descarga el PDF o
              crea un pedido.
            </p>
            <h3>Datos de demostración</h3>
            <p>
              Los cambios se guardan en este navegador. Los indicadores
              históricos, la telemetría y el almacenamiento son ejemplos. Las
              preferencias 2FA e IP no aplican controles de seguridad reales.
            </p>
            <h3>Preferencias regionales</h3>
            <p>
              El idioma configura los formatos regionales y de fechas; la
              interfaz está en español. Todos los importes del administrador
              se muestran en pesos colombianos (COP), con formato de Colombia.
            </p>
            <Button
              variant="outline-primary"
              icon="calculator"
              onClick={() => openSection("/calculos")}
            >
              Abrir calculadora
            </Button>
          </div>
        </Modal>
      )}
      {modal === "profile" && (
        <Modal title="Mi perfil" onClose={() => setModal(null)}>
          <div className="profile-modal">
            <span className="avatar">
              {user.name
                .split(" ")
                .map((word) => word[0])
                .slice(0, 2)
                .join("")
                .toUpperCase()}
            </span>
            <h3>{user.name}</h3>
            <p className="muted">{user.email}</p>
            <span className="status-badge purple">{user.role}</span>
          </div>
          <Button
            className="w-100 mt-4"
            icon="people"
            variant="outline-primary"
            onClick={() => openSection("/usuarios")}
          >
            Gestionar usuarios
          </Button>
        </Modal>
      )}
      {modal === "logout" && canLogout && (
        <Modal
          title="Cerrar sesión"
          onClose={() => {
            if (!loggingOut) setModal(null);
          }}
        >
          <p>¿Deseas cerrar tu sesión y salir del panel?</p>
          <div className="dialog-actions">
            <Button
              variant="outline-secondary"
              disabled={loggingOut}
              onClick={() => setModal(null)}
            >
              Cancelar
            </Button>
            <Button
              icon="box-arrow-left"
              disabled={loggingOut}
              onClick={handleLogout}
            >
              {loggingOut ? "Cerrando sesión..." : "Cerrar sesión"}
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
