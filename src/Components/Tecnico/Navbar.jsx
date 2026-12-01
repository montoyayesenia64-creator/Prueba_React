
import { Search, Bell, ChevronDown } from 'lucide-react'
import '../../styles/tecnico/Navbar.css'

function Navbar({ titulo = 'Panel principal' }) {
  return (
    <header className="navbar-tecnico">
      <div className="navbar-tecnico__title">
        <h1>{titulo}</h1>
        <p>Bienvenido al módulo de gestión técnica</p>
      </div>

      <div className="navbar-tecnico__actions">
        <div className="navbar-tecnico__search">
          <Search size={18} />
          <input type="text" placeholder="Buscar..." aria-label="Buscar" />
        </div>

        <button
          className="navbar-tecnico__notification"
          aria-label="Notificaciones"
        >
          <Bell size={20} />
          <span className="navbar-tecnico__notification-dot"></span>
        </button>

        <button className="navbar-tecnico__profile">
          <div className="navbar-tecnico__avatar">T</div>

          <div className="navbar-tecnico__profile-info">
            <strong>Técnico</strong>
            <span>Administrador técnico</span>
          </div>

          <ChevronDown size={16} />
        </button>
      </div>
    </header>
  )
}

export default Navbar
