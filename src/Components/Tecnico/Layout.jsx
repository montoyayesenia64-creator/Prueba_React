
import { Outlet, useLocation } from 'react-router-dom'

import Sidebar from './Sidebar'
import Navbar from './Navbar'

import '../../styles/tecnico/Layout.css'

const titulos = {
  '/tecnico': 'Panel principal',
  '/tecnico/impresoras': 'Impresoras',
  '/tecnico/diagnosticos': 'Diagnósticos',
  '/tecnico/mantenimientos': 'Mantenimientos',
  '/tecnico/historial': 'Historial',
}

function Layout() {
  const location = useLocation()

  const titulo = titulos[location.pathname] || 'Módulo Técnico'

  return (
    <div className="layout-tecnico">
      <Sidebar />

      <main className="layout-tecnico__main">
        <Navbar titulo={titulo} />

        <section className="layout-tecnico__content">
          <Outlet />
        </section>
      </main>
    </div>
  )
}

export default Layout
