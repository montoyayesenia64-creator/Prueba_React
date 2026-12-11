/* GUIA DE UBICACION
 * Módulo: administrador; proveedor de materiales, pedidos, usuarios, ajustes e historial.
 * Este archivo: estado compartido local, formato monetario y avisos de la interfaz administrativa.
 * Cambiar aquí: llamadas usePersistentState y value del Provider para nuevas colecciones o acciones.
 * También aquí: logActivity limita historial a 40; money formatea siempre en COP con separadores colombianos.
 * Revisar también: src/data/initialData.js; src/hooks/usePersistentState.js; src/utils/persistence.js.
 * Datos/impacto: claves printsmart.*.v1 del navegador; no autentica ni comparte datos con los otros roles.
 * Alcance: src/App.jsx monta este proveedor en AdminLayout; cambiar semillas no migra colecciones ya guardadas.
 * Índice: src/UBICACION_DEL_CODIGO.md
 * FIN GUIA DE UBICACION */
/**
 * @file Estado de aplicación: inventario, pedidos, usuarios, ajustes e historial.
 * Las colecciones persisten con usePersistentState; el aviso temporal solo vive
 * en memoria. No realiza peticiones a un backend ni autentica usuarios.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { AppContext } from "./AppContext";
import Icon from "../components/Icon";
import { usePersistentState } from "../hooks/usePersistentState";
import {
  formatAdminActivityDescription,
  formatCOP,
  normalizeAdminSettings,
} from "../utils/adminCurrency";
import { normalizeAdminMaterials } from "../utils/adminPricing";
import {
  initialActivity,
  initialMaterials,
  initialOrders,
  initialSettings,
  initialUsers,
} from "../data/initialData";
/**
 * Proporciona los datos compartidos y renderiza un único aviso global.
 * @param {{children: import('react').ReactNode}} props Contenido del panel.
 */
export default function AppProvider({ children }) {
  // El sufijo v1 identifica el esquema guardado; cada dominio tiene su propia clave.
  const [materials, setMaterials] = usePersistentState(
    "printsmart.materials.v1",
    initialMaterials,
    normalizeAdminMaterials,
  );
  const [orders, setOrders] = usePersistentState(
    "printsmart.orders.v1",
    initialOrders,
  );
  const [users, setUsers] = usePersistentState(
    "printsmart.users.v1",
    initialUsers,
  );
  const [settings, saveSettings] = usePersistentState(
    "printsmart.settings.v1",
    initialSettings,
    normalizeAdminSettings,
  );
  // Normaliza también cualquier cambio posterior sin perder los demás ajustes.
  const setSettings = useCallback(
    (update) =>
      saveSettings((previous) =>
        normalizeAdminSettings(
          typeof update === "function" ? update(previous) : update,
        ),
      ),
    [saveSettings],
  );
  const [storedActivity, setActivity] = usePersistentState(
    "printsmart.activity.v1",
    initialActivity,
  );
  // La presentación también normaliza importes antiguos del historial; conserva el original.
  const activity = storedActivity.map((item) => {
    const description = formatAdminActivityDescription(item.description);
    return description === item.description ? item : { ...item, description };
  });
  const [toast, setToast] = useState(null);
  const timer = useRef(null);
  /** Muestra un aviso durante 4.5 segundos y cancela el temporizador del anterior. */
  const notify = (message, type = "success") => {
    clearTimeout(timer.current);
    setToast({ message, type });
    timer.current = setTimeout(() => setToast(null), 4500);
  };
  // Traduce errores de almacenamiento en un aviso y libera recursos al desmontar.
  useEffect(() => {
    const handleError = (event) =>
      setToast({
        type: "warning",
        message:
          event.detail?.message ||
          "No se pudo guardar en este navegador. Verifica el espacio disponible o los permisos de almacenamiento.",
      });
    window.addEventListener("printsmart:storage-error", handleError);
    return () => {
      clearTimeout(timer.current);
      window.removeEventListener("printsmart:storage-error", handleError);
    };
  }, []);
  /** Añade un evento al inicio y conserva como máximo las 40 entradas más recientes. */
  const logActivity = (
    title,
    description,
    icon = "check-circle",
    tone = "green",
  ) => {
    setActivity((previous) =>
      [
        {
          id: crypto.randomUUID(),
          title,
          description,
          time: "Ahora mismo",
          icon,
          tone,
        },
        ...previous,
      ].slice(0, 40),
    );
  };
  return (
    <AppContext.Provider
      value={{
        materials,
        setMaterials,
        orders,
        setOrders,
        users,
        setUsers,
        settings,
        setSettings,
        activity,
        logActivity,
        money: formatCOP,
        notify,
      }}
    >
      {children}
      {toast && (
        <div className={`app-toast ${toast.type}`} role="status">
          <Icon
            name={
              toast.type === "success" ? "check-circle" : "exclamation-circle"
            }
          />
          <span>{toast.message}</span>
          <button
            type="button"
            aria-label="Cerrar aviso"
            onClick={() => setToast(null)}
          >
            <Icon name="x-lg" />
          </button>
        </div>
      )}
    </AppContext.Provider>
  );
}
