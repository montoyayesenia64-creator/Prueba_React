/* GUIA DE UBICACION
 * Módulo: adaptación de sesión para el portal cliente.
 * Este archivo: src/js/auth.js.
 * Cambiar aquí: ROLES, RUTAS y legacyRoles si cambia el contrato de nombres del portal.
 * obtenerSesion adapta la sesión común; Auth expone consulta, protección y cierre.
 * Revisar también: src/utils/session.js; src/pages/login/Login.jsx; src/App.jsx.
 * Consumidor del portal: src/pages/cliente/Cliente.jsx.
 * Datos y alcance: delega en getSession y clearSession; no valida contraseñas en servidor.
 * No contiene cuentas ni inventario; un rol de interfaz no implementa permisos remotos.
 * Índice general: src/UBICACION_DEL_CODIGO.md.
 * FIN GUIA DE UBICACION */
// Adaptador del portal original a las sesiones existentes de la aplicación.
// La verificación de credenciales pertenece al contrato del backend.
import { clearSession, getSession, normalizeRole } from "../utils/session.js";
const ROLES = Object.freeze(["Admin", "Cliente", "Operador", "Tecnico"]);
const RUTAS = Object.freeze({
  Admin: "/admin",
  Cliente: "/cliente",
  Operador: "/operario",
  Tecnico: "/tecnico",
});
const legacyRoles = {
  admin: "Admin",
  cliente: "Cliente",
  operario: "Operador",
  tecnico: "Tecnico",
};
function obtenerSesion() {
  const session = getSession();
  if (!session) return null;
  const role = normalizeRole(session.role);
  return { rol: legacyRoles[role], nombre: session.name, email: session.email };
}
export const Auth = {
  ROLES,
  RUTAS,
  rolValido: (role) => normalizeRole(role) !== null,
  obtenerSesion,
  sesionActiva: () => obtenerSesion() !== null,
  protegerRuta: (role) => {
    const session = getSession();
    return Boolean(session && session.role === normalizeRole(role));
  },
  cerrarSesion: clearSession,
  logout: clearSession,
};
