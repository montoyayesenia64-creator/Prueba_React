/* GUIA DE UBICACION
 * Módulo: Utilidad conservada: sin consumidores actuales en src.
 * Este archivo: Hook genérico para valores JSON; actualmente ninguna pantalla importa esta utilidad.
 * Cambiar aquí: decodificarValor, leerValor y useLocalStorage si se decide utilizar este contrato.
 * También: La administración actual usa usePersistentState; editar aquí no modifica sus pantallas.
 * Revisar también: src/hooks/usePersistentState.js; src/utils/persistence.js.
 * Alcance: No confundir un archivo existente con uno conectado al flujo visible.
 * Índice del proyecto: src/UBICACION_DEL_CODIGO.md.
 * FIN GUIA DE UBICACION
 */
import { useState, useEffect } from "react";
import {
  decodePersistentValue,
  persistentErrorMessage,
} from "../utils/persistence.js";

function decodificarValor(guardado, valorInicial) {
  if (guardado === null) return { value: valorInicial, canPersist: true };
  if (valorInicial !== null && typeof valorInicial === "object") {
    return decodePersistentValue(guardado, valorInicial);
  }
  try {
    const value = JSON.parse(guardado);
    if (valorInicial !== null && typeof value !== typeof valorInicial) {
      return { value: valorInicial, canPersist: false, error: "invalid-shape" };
    }
    return { value, canPersist: true };
  } catch {
    return { value: valorInicial, canPersist: false, error: "invalid-json" };
  }
}

function leerValor(clave, valorInicial) {
  try {
    return decodificarValor(localStorage.getItem(clave), valorInicial);
  } catch {
    return { value: valorInicial, canPersist: false, error: "unavailable" };
  }
}

// Conserva el contrato [valor, setter] y admite objetos, arrays y valores JSON simples.
// Un original ilegible permanece intacto; tampoco se pisa si cambia después del montaje.
export function useLocalStorage(clave, valorInicial) {
  const [lecturaInicial] = useState(() => ({
    ...leerValor(clave, valorInicial),
    valorInicial,
  }));
  const [valor, setValor] = useState(lecturaInicial.value);

  useEffect(() => {
    let error = lecturaInicial.error;
    if (lecturaInicial.canPersist) {
      const actual = leerValor(clave, lecturaInicial.valorInicial);
      if (!actual.canPersist) {
        error = actual.error;
      } else {
        try {
          const serializado = JSON.stringify(valor);
          const siguiente = decodificarValor(
            serializado,
            lecturaInicial.valorInicial,
          );
          if (siguiente.canPersist) {
            localStorage.setItem(clave, serializado);
            return;
          }
          error = siguiente.error;
        } catch {
          error = "unavailable";
        }
      }
    }
    const aviso = setTimeout(() => {
      window.dispatchEvent(
        new CustomEvent("printsmart:storage-error", {
          detail: { message: persistentErrorMessage(error) },
        }),
      );
    }, 0);
    return () => clearTimeout(aviso);
  }, [clave, valor, lecturaInicial]);

  return [valor, setValor];
}
