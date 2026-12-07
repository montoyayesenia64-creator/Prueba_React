/**
 * @file Layout del panel: barra lateral/superior, rutas y diálogos de alcance global.
 * Recibe el usuario y el cierre de sesión desde la futura integración del login.
 * Mientras no se conecte, abre el panel sin simular una sesión autenticada.
 */
import { useState } from "react";
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import { Button, Icon, Modal } from "../../components/UI";
import ActivityList from "../../components/ActivityList";
import NewJobForm from "../../components/NewJobForm";
import { useAppData } from "../../context/AppContext";
import Panel from "./Panel";
import Materiales from "./Materiales";
import Pedidos from "./Pedidos";
import Calculadora from "./Calculadora";
import Informes from "./Informes";
import Usuarios from "./Usuarios";
import Configuracion from "./Configuracion";
import "./Administrador.css";

/**
 * Contenedor que distribuye búsqueda, preferencias y eventos a las siete páginas.
 * @param {object} props Puntos de conexión con el login, todavía opcionales.
 * @param {{name: string, email: string, role: string}} [props.user] Usuario del login.
 * @param {() => (void | Promise<void>)} [props.onLogout] Debe cerrar la sesión real
 * y redirigir al login desde la capa de autenticación. Si falta, la acción se deshabilita.
 * La protección de rutas y la validación de sesión pertenecen a esa integración.
 */
export default function Administrador({ user: authenticatedUser, onLogout }) {
  const { activity, users, settings, notify } = useAppData();
  const location = useLocation();
  const navigate = useNavigate();
  const section = location.pathname.split("/")[1] || "dashboard";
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
  // Sin login conectado, se conserva el perfil visual del panel; no es una sesión.
  const user = authenticatedUser ||
    users.find((item) => item.id === "USR-001") || {
      name: "Camilo Zambrano",
      email: "camilo@printsmart3d.com",
      role: "Admin",
    };
  /** Navega desde un diálogo y lo cierra para dejar visible la pantalla de destino. */
  const openSection = (path) => {
    navigate(path);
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
  // Las rutas desconocidas redirigen a /dashboard mediante Navigate.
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
          <Routes>
            <Route
              path="/dashboard"
              element={
                <Panel
                  search={search}
                  onHistory={() => setModal("history")}
                />
              }
            />
            <Route path="/materiales" element={<Materiales search={search} />} />
            <Route path="/pedidos" element={<Pedidos search={search} />} />
            <Route path="/calculos" element={<Calculadora search={search} />} />
            <Route path="/reportes" element={<Informes search={search} />} />
            <Route path="/usuarios" element={<Usuarios search={search} />} />
            <Route
              path="/configuracion"
              element={<Configuracion search={search} />}
            />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
          <footer className="content-footer">
            <span>
              PrintSmart 3D <span className="footer-divider">/</span> Panel de gestión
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
              El idioma configura el formato de números y fechas; la interfaz
              está en español. La moneda cambia el símbolo y la denominación,
              sin convertir precios.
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
          <p>
            ¿Deseas cerrar tu sesión y salir del panel?
          </p>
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
