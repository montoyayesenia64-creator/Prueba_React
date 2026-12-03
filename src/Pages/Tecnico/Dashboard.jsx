
import { CalendarDays, Printer, Wrench, Stethoscope, ClipboardCheck } from 'lucide-react'
import '../../styles/tecnico/Dashboard.css'

function Dashboard() {
  const fecha = new Date().toLocaleDateString('es-CO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })

  const indicadores = [
    {
      titulo: 'Impresoras registradas',
      cantidad: '12',
      descripcion: 'Total de impresoras',
      icono: <Printer size={22} />,
      color: 'morado'
    },
    {
      titulo: 'Mantenimientos pendientes',
      cantidad: '03',
      descripcion: 'Requieren atención',
      icono: <Wrench size={22} />,
      color: 'naranja'
    },
    {
      titulo: 'Diagnósticos pendientes',
      cantidad: '02',
      descripcion: 'Fallos por revisar',
      icono: <Stethoscope size={22} />,
      color: 'rojo'
    },
    {
      titulo: 'Pruebas pendientes',
      cantidad: '04',
      descripcion: 'Por comprobar',
      icono: <ClipboardCheck size={22} />,
      color: 'verde'
    }
  ]

  const actividades = [
    {
      impresora: 'Impresora 3D - 01',
      actividad: 'Mantenimiento preventivo',
      fecha: '03/12/2026',
      estado: 'Completado'
    },
    {
      impresora: 'Impresora 3D - 02',
      actividad: 'Revisión de extrusor',
      fecha: '02/12/2026',
      estado: 'Pendiente'
    },
    {
      impresora: 'Impresora 3D - 03',
      actividad: 'Diagnóstico de falla',
      fecha: '02/12/2026',
      estado: 'En proceso'
    }
  ]

  return (
    <div className="dashboard-tecnico">

      <section className="dashboard-bienvenida">
        <div>
          <h2>Resumen general</h2>
          <p>Consulta el estado de las impresoras y las actividades del área técnica.</p>
        </div>

        <div className="dashboard-fecha">
          <CalendarDays size={17} />
          <span>{fecha}</span>
        </div>
      </section>

      <section className="dashboard-indicadores">
        {indicadores.map((indicador, index) => (
          <article className="dashboard-card" key={index}>
            <div className={`dashboard-card__icono ${indicador.color}`}>
              {indicador.icono}
            </div>

            <div className="dashboard-card__contenido">
              <p>{indicador.titulo}</p>
              <h3>{indicador.cantidad}</h3>
              <span>{indicador.descripcion}</span>
            </div>
          </article>
        ))}
      </section>

      <section className="dashboard-actividad">

        <div className="dashboard-actividad__encabezado">
          <div>
            <h3>Actividad reciente</h3>
            <p>Últimos trabajos realizados en el área técnica.</p>
          </div>
        </div>

        <div className="dashboard-tabla-contenedor">
          <table className="dashboard-tabla">
            <thead>
              <tr>
                <th>Impresora</th>
                <th>Actividad</th>
                <th>Fecha</th>
                <th>Estado</th>
              </tr>
            </thead>

            <tbody>
              {actividades.map((actividad, index) => (
                <tr key={index}>
                  <td>{actividad.impresora}</td>
                  <td>{actividad.actividad}</td>
                  <td>{actividad.fecha}</td>
                  <td>
                    <span
                      className={`estado estado--${
                        actividad.estado === 'Completado'
                          ? 'completado'
                          : actividad.estado === 'Pendiente'
                            ? 'pendiente'
                            : 'en-proceso'
                      }`}
                    >
                      {actividad.estado}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </section>

      

    </div>
  )
}

export default Dashboard
