/* GUIA DE UBICACION
 * Módulo: administrador; lista común de actividad, historial y notificaciones.
 * Este archivo: dibuja los eventos recibidos como items y un estado vacío cuando no hay registros.
 * Cambiar aquí: ActivityList y JSX de activity-item para texto, icono, fecha y distribución.
 * También aquí: items.map respeta el orden recibido; time es texto de datos, no un reloj relativo.
 * Revisar también: src/context/AppProvider.jsx, logActivity; src/pages/administrador/Administrador.jsx para ventanas.
 * Datos/impacto: dashboard y layout deciden qué eventos mostrar; esta lista no filtra ni persiste.
 * Estilos: src/pages/administrador/Administrador.css; ejemplos iniciales en src/data/initialData.js.
 * Índice: src/UBICACION_DEL_CODIGO.md
 * FIN GUIA DE UBICACION */
/** @file Lista de eventos compartida por el dashboard, historial y notificaciones. */
import { Icon, EmptyState } from "./UI";
/**
 * Presenta los eventos en el orden recibido; no los consulta, filtra ni reordena.
 * El campo time es un texto proporcionado por los datos, no un reloj relativo.
 * @param {{items: Array<{id: string, title: string, description: string,
 * time: string, icon: string, tone: string}>}} props Eventos que se mostrarán.
 */
export default function ActivityList({ items }) {
  return items.length ? (
    <div className="activity-list">
      {items.map((item) => (
        <div className="activity-item" key={item.id}>
          <span className={`icon-tile small ${item.tone}`}>
            <Icon name={item.icon} />
          </span>
          <div>
            <strong>{item.title}</strong>
            <p>{item.description}</p>
            <small>{item.time}</small>
          </div>
        </div>
      ))}
    </div>
  ) : (
    <EmptyState text="No hay actividad que coincida con la búsqueda." />
  );
}
