/* GUIA DE UBICACION
 * Módulo: Herramientas: revisión estática.
 * Este archivo: Define reglas de JavaScript, JSX y hooks, exclusiones y variables por entorno.
 * Cambiar aquí: globalIgnores, files, extends y languageOptions según el tipo de archivo.
 * También: No contiene las reglas de acceso, pedidos o validación de formularios del producto.
 * Revisar también: package.json; tests/; scripts/; src/.
 * Alcance: La configuración es compartida por la revisión de todo el repositorio.
 * Índice del proyecto: src/UBICACION_DEL_CODIGO.md.
 * FIN GUIA DE UBICACION
 */
/**
 * @file Reglas de análisis estático de JavaScript, JSX y hooks de React.
 * Las reglas de React Refresh ayudan a mantener módulos compatibles con recarga.
 * El código del navegador y los scripts de Node tienen variables globales distintas.
 */
import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import { defineConfig, globalIgnores } from "eslint/config";

export default defineConfig([
  // La salida de compilación es generada y no se revisa como código fuente.
  globalIgnores(["dist", ".qa"]),
  {
    files: ["**/*.{js,jsx}"],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
  {
    // Las pruebas y automatizaciones usan process, Buffer y otros objetos de Node.
    files: ["tests/**/*.js", "scripts/**/*.mjs"],
    languageOptions: { globals: globals.node },
  },
]);
