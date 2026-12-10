import { NavLink, useNavigate } from "react-router-dom";
import { clearSession } from "../../utils/session.js";
import {
  LayoutDashboard,
  Printer,
  Stethoscope,
  Wrench,
  UserRound,
  LogOut,
} from "lucide-react";

import "../../styles/tecnico/Sidebar.css";

const menuItems = [
  { name: "Panel principal", path: "/tecnico", icon: LayoutDashboard },
  { name: "Impresoras", path: "/tecnico/impresoras", icon: Printer },
  { name: "Diagnósticos", path: "/tecnico/diagnosticos", icon: Stethoscope },
  { name: "Mantenimientos", path: "/tecnico/mantenimientos", icon: Wrench },
];

function Sidebar() {
  const navigate = useNavigate();

  function cerrarSesion() {
    clearSession();
    navigate("/login", { replace: true });
  }

  return (
    <aside className="sidebar-tecnico">
      <div className="sidebar-tecnico__logo">
        <div className="sidebar-tecnico__logo-icon">
          <img src="/logo-smartprint.jpeg" alt="Logo PrintSmart 3D" />
        </div>

        <div>
          <h2>PrintSmart 3D</h2>
        </div>
      </div>

      <div className="sidebar-tecnico__section">
        <span className="sidebar-tecnico__label">MENÚ PRINCIPAL</span>

        <nav className="sidebar-tecnico__nav">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/tecnico"}
                className={({ isActive }) =>
                  `sidebar-tecnico__link ${isActive ? "active" : ""}`
                }
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="sidebar-tecnico__bottom">
        <div className="sidebar-tecnico__user">
          <div className="sidebar-tecnico__avatar">
            <UserRound size={20} />
          </div>

          <div className="sidebar-tecnico__user-info">
            <strong>Técnico</strong>
          </div>
        </div>

        <button
          type="button"
          className="sidebar-tecnico__logout"
          onClick={cerrarSesion}
        >
          <LogOut size={18} />
          <span>Cerrar sesión</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
