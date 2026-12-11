/* GUIA DE UBICACION
 * Módulo: administrador; contrato de acceso al estado compartido.
 * Este archivo: declara AppContext y el hook useAppData.
 * Cambiar aquí: exportaciones o acceso al contexto cuando se amplíe su contrato.
 * También aquí: el valor predeterminado es null; los consumidores deben estar dentro de AppProvider.
 * Revisar también: src/context/AppProvider.jsx para datos y acciones; src/App.jsx, AdminLayout, para el alcance.
 * Datos/impacto: no lee almacenamiento ni define colecciones; el proveedor actual cubre solo administración.
 * Consumidores: páginas administrativas, Administrador.jsx y src/components/NewJobForm.jsx.
 * Índice: src/UBICACION_DEL_CODIGO.md
 * FIN GUIA DE UBICACION */
/**
 * @file Contrato de acceso al estado compartido del panel.
 * Se separa de AppProvider.jsx para distinguir el contexto de su implementación.
 */
import { createContext, useContext } from "react";
/** Contexto sin valor predeterminado: sus consumidores necesitan AppProvider. */
export const AppContext = createContext(null);
/**
 * Expone registros, setters, preferencias y utilidades del proveedor más cercano.
 * Debe llamarse dentro de un componente descendiente de AppProvider.
 */
export function useAppData() {
  return useContext(AppContext);
}
