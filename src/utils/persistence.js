/* GUIA DE UBICACION
 * Módulo: Común: lectura y escritura local.
 * Este archivo: Valida estructuras JSON básicas y evita sobrescribir datos incompatibles.
 * Cambiar aquí: decodePersistentValue, readPersistentValue, writePersistentValue y persistentErrorMessage.
 * También: Para campos de negocio usar el formulario y su modelo; esta utilidad no migra cada fila.
 * Revisar también: src/hooks/usePersistentState.js; src/hooks/useLocalStorage.js; tests/persistence.test.js.
 * Alcance: La usan varios roles; una modificación puede afectar su guardado.
 * Índice del proyecto: src/UBICACION_DEL_CODIGO.md.
 * FIN GUIA DE UBICACION
 */
/** Decodifica sin mutar ni reparar datos que todavía pueden recuperarse. */
export function decodePersistentValue(raw, initialValue) {
  if (raw === null)
    return { value: initialValue, canPersist: true, error: null };

  let stored;
  try {
    stored = JSON.parse(raw);
  } catch {
    return { value: initialValue, canPersist: false, error: "invalid-json" };
  }

  const isCollection = Array.isArray(initialValue);
  const valid = isCollection
    ? Array.isArray(stored)
    : stored !== null && typeof stored === "object" && !Array.isArray(stored);

  if (!valid) {
    return { value: initialValue, canPersist: false, error: "invalid-shape" };
  }

  return {
    value: isCollection ? stored : { ...initialValue, ...stored },
    canPersist: true,
    error: null,
  };
}

/** Los fallos de permisos no impiden montar la interfaz. */
export function readPersistentValue(key, initialValue, storage) {
  try {
    const target = storage ?? globalThis.localStorage;
    return decodePersistentValue(target.getItem(key), initialValue);
  } catch {
    return { value: initialValue, canPersist: false, error: "unavailable" };
  }
}

/** Verifica también el valor actual: otra pestaña pudo cambiarlo tras el montaje. */
export function writePersistentValue(key, value, initialValue, storage) {
  const current = readPersistentValue(key, initialValue, storage);
  if (!current.canPersist) return { ok: false, error: current.error };

  try {
    const serialized = JSON.stringify(value);
    const next = decodePersistentValue(serialized, initialValue);
    if (!next.canPersist) return { ok: false, error: next.error };
    const target = storage ?? globalThis.localStorage;
    target.setItem(key, serialized);
    return { ok: true, error: null };
  } catch {
    return { ok: false, error: "unavailable" };
  }
}

export function persistentErrorMessage(error) {
  return error === "invalid-json" || error === "invalid-shape"
    ? "Los datos guardados tienen un formato incompatible. Se conserva el contenido original; recupera esos datos antes de guardar cambios."
    : "No se pudo guardar en este navegador. Verifica el espacio disponible o los permisos de almacenamiento.";
}
