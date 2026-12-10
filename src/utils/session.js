// Compatibilidad de las sesiones existentes del prototipo. La autorización real
// de operaciones debe realizarla el backend cuando esté disponible.
const ROLE_ALIASES = new Map([
  ["admin", "admin"],
  ["administrador", "admin"],
  ["cliente", "cliente"],
  ["tecnico", "tecnico"],
  ["operador", "operario"],
  ["operario", "operario"],
]);

export function normalizeRole(role) {
  if (typeof role !== "string") return null;
  const key = role
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  return ROLE_ALIASES.get(key) || null;
}

export function rolePath(role) {
  const normalized = normalizeRole(role);
  return normalized ? `/${normalized}` : "/login";
}

function normalizeSession(session) {
  if (!session || typeof session !== "object" || Array.isArray(session))
    return null;
  const role = normalizeRole(session.rol || session.role);
  const sourceEmail = session.correo || session.email;
  if (!role || typeof sourceEmail !== "string") return null;
  const email = sourceEmail.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  const sourceName = session.nombre || session.name;
  const name =
    typeof sourceName === "string" && sourceName.trim()
      ? sourceName.trim()
      : email.split("@")[0];
  return { ...session, role, name, email };
}

export function getSession() {
  try {
    const stored = localStorage.getItem("usuarioPrintSmart");
    if (stored !== null) return normalizeSession(JSON.parse(stored));
  } catch {
    // Un dato inválido no debe convertirse en una sesión ni borrarse.
    return null;
  }

  try {
    return normalizeSession({
      rol: sessionStorage.getItem("rolActual"),
      nombre: sessionStorage.getItem("clienteNombre"),
      email: sessionStorage.getItem("clienteEmail"),
    });
  } catch {
    return null;
  }
}

export function clearSession() {
  try {
    localStorage.removeItem("usuarioPrintSmart");
  } catch {
    // Algunos navegadores bloquean un almacenamiento y permiten el otro.
  }
  for (const key of ["rolActual", "clienteNombre", "clienteEmail"]) {
    try {
      sessionStorage.removeItem(key);
    } catch {
      // No modificar claves de datos, pedidos ni carrito al cerrar sesión.
    }
  }
}
