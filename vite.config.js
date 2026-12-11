/* GUIA DE UBICACION
 * Módulo: Herramientas: desarrollo y compilación.
 * Este archivo: Configura Vite, su plugin de React y exclusión de perfiles QA de la vigilancia.
 * Cambiar aquí: plugins y server.watch. Las rutas funcionales del producto están en App.jsx.
 * También: Para comandos y dependencias revisar package.json.
 * Revisar también: package.json; index.html; src/main.jsx.
 * Alcance: Cambiar configuración requiere volver a iniciar el servidor de desarrollo.
 * Índice del proyecto: src/UBICACION_DEL_CODIGO.md.
 * FIN GUIA DE UBICACION
 */
/**
 * @file Configuración de Vite para desarrollo y compilación de React.
 * El plugin procesa JSX y habilita la actualización de componentes al guardar.
 * .qa se excluye de la vigilancia porque contiene perfiles de navegador bloqueados.
 */
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // El perfil aislado de QA contiene archivos que Edge bloquea en Windows.
  server: { watch: { ignored: ['**/.qa/**'] } },
})
