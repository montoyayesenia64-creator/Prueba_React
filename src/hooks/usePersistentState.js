/* GUIA DE UBICACION
 * Módulo: Común: estado React persistido.
 * Este archivo: Recupera datos iniciales y guarda cambios de una colección u objeto en el navegador.
 * Cambiar aquí: Inicialización, efecto de persistencia y emisión del aviso printsmart:storage-error.
 * También: Para cambiar una clave o colección revisar el consumidor, no solo este hook.
 * Revisar también: src/utils/persistence.js; src/context/AppProvider.jsx; src/App.jsx.
 * Alcance: Lo usan administración y carrito público; no convierte sus registros en una colección común.
 * Índice del proyecto: src/UBICACION_DEL_CODIGO.md.
 * FIN GUIA DE UBICACION
 */
/** @file Hook que conecta un estado de React con localStorage del navegador. */
import { useEffect, useState } from "react";
import {
  persistentErrorMessage,
  readPersistentValue,
  writePersistentValue,
} from "../utils/persistence.js";
/**
 * Recupera una colección o un objeto y escribe sus cambios como JSON.
 * En objetos combina los campos guardados con los valores iniciales; en arrays
 * conserva el array guardado. Comprueba el tipo principal, no cada registro.
 * Un valor ilegible permite mostrar la semilla en memoria, pero se conserva
 * intacto en almacenamiento. Los fallos emiten un aviso para AppProvider.
 * La clave debe permanecer estable.
 * @template T
 * @param {string} key Clave de almacenamiento, por ejemplo printsmart.orders.v1.
 * @param {T} initialValue Objeto o colección que se utiliza al iniciar sin datos.
 * @param {(value: T) => T} [normalize] Ajuste puro inicial sin alterar la protección del almacenamiento.
 * @returns {[T, import('react').Dispatch<import('react').SetStateAction<T>>]} Estado y setter.
 */
export function usePersistentState(key, initialValue, normalize) {
  // La inicialización diferida evita leer localStorage en cada renderizado.
  const [initialRead] = useState(() => {
    const read = readPersistentValue(key, initialValue);
    return {
      ...read,
      value: normalize ? normalize(read.value) : read.value,
      initialValue,
    };
  });
  const [value, setValue] = useState(initialRead.value);
  // Persiste después del renderizado cuando cambia el valor o su clave.
  useEffect(() => {
    const result = initialRead.canPersist
      ? writePersistentValue(key, value, initialRead.initialValue)
      : { ok: false, error: initialRead.error };
    if (result.ok) return;

    // El proveedor registra su listener después de los efectos de estos hooks.
    // Diferir el aviso permite que también se vea el fallo de la lectura inicial.
    const notification = setTimeout(() => {
      window.dispatchEvent(
        new CustomEvent("printsmart:storage-error", {
          detail: { message: persistentErrorMessage(result.error) },
        }),
      );
    }, 0);
    return () => clearTimeout(notification);
  }, [initialRead, key, value]);
  return [value, setValue];
}
