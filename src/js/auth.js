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
