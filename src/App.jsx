/* GUIA DE UBICACION
 * Módulo: Común: navegación, acceso por rol y carrito público.
 * Este archivo: Punto donde se decide qué módulo y pantalla se abre para cada URL.
 * Cambiar aquí: Rutas y acceso: RequireRole, AdminLayout, PublicLayout y NotFound.
 * También: Carrito público: agregarProducto, aumentarCantidad, disminuirCantidad y eliminarProducto.
 * Revisar también: src/main.jsx; src/utils/session.js; src/pages/administrador/Administrador.jsx.
 * Alcance: AppProvider solo envuelve administración; los otros roles conservan sus datos.
 * Índice del proyecto: src/UBICACION_DEL_CODIGO.md.
 * FIN GUIA DE UBICACION
 */
import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Link,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useOutletContext,
} from "react-router-dom";
import Navbar from "./components/navbar/Navbar";
import Carrito from "./components/carrito/Carrito";
import Inicio from "./pages/inicio/Inicio";
import Login from "./pages/login/Login";
import Registro from "./pages/registro/Registro";
import AppProvider from "./context/AppProvider";
import Administrador from "./pages/administrador/Administrador";
import AdminDashboard from "./pages/Dashboard";
import Materials from "./pages/Materials";
import Orders from "./pages/Orders";
import Calculator from "./pages/Calculator";
import Reports from "./pages/Reports";
import Users from "./pages/Users";
import Settings from "./pages/Settings";
import TechnicalLayout from "./components/tecnico/Layout";
import TechnicalDashboard from "./pages/tecnico/Dashboard";
import Impresoras from "./pages/tecnico/Impresoras";
import Diagnosticos from "./pages/tecnico/Diagnosticos";
import Mantenimientos from "./pages/tecnico/Mantenimientos";
import { getSession, clearSession, rolePath } from "./utils/session";
import { usePersistentState } from "./hooks/usePersistentState";
import Cliente from "./pages/cliente/Cliente";
import Operario from "./pages/operario/Operario";
import InicioOperario from "./pages/iniciooperario/InicioOperario";
import PedidosOperario from "./pages/pedidos/Pedidos";
import ImpresionesOperario from "./pages/impresiones/Impresiones";
import MaterialesOperario from "./pages/materiales/Materiales";
import ConfiguracionOperario from "./pages/configuracion/Configuracion";
import CalculosOperario from "./pages/calculos/Calculos";
import "./App.css";

function NavegacionSecciones() {
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    if (
      pathname === "/" &&
      /^#\/(admin|administrador|cliente|operario|tecnico)(?:\/|$|\?)/.test(hash)
    ) {
      navigate(hash.slice(1), { replace: true });
    } else if (
      pathname === "/" &&
      /^#\/(dashboard|materiales|pedidos|calculos|reportes|usuarios|configuracion)(?:$|\?)/.test(
        hash,
      )
    ) {
      navigate("/admin" + hash.slice(1), { replace: true });
    } else if (hash && !hash.startsWith("#/")) {
      let section = hash.slice(1);
      try {
        section = decodeURIComponent(section);
      } catch {
        /* Un hash incompleto conserva su texto. */
      }
      document.getElementById(section)?.scrollIntoView({ behavior: "smooth" });
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash, navigate]);
  return null;
}

function PublicLayout() {
  const [storageError, setStorageError] = useState("");
  useEffect(() => {
    const onStorageError = (event) =>
      setStorageError(
        event.detail?.message ||
          "No se pudieron guardar los cambios en este navegador.",
      );
    window.addEventListener("printsmart:storage-error", onStorageError);
    return () =>
      window.removeEventListener("printsmart:storage-error", onStorageError);
  }, []);

  // Controlamos si el carrito está abierto
  const [carritoAbierto, setCarritoAbierto] = useState(false);

  // ======================================
  // ALMACENAMIENTO DEL CARRITO
  // ======================================

  // Recuperamos los productos guardados
  const [carrito, setCarrito] = usePersistentState("carritoPrintSmart", []);

  // ======================================
  // ABRIR Y CERRAR EL CARRITO
  // ======================================

  const abrirCarrito = () => {
    setCarritoAbierto(true);
  };

  const cerrarCarrito = () => {
    setCarritoAbierto(false);
  };

  // ======================================
  // AGREGAR PRODUCTOS AL CARRITO
  // ======================================

  const agregarProducto = (producto) => {
    setCarrito((carritoAnterior) => {
      // Buscamos si el producto ya existe
      const productoExistente = carritoAnterior.find(
        (item) => item.id === producto.id,
      );

      // Si existe, aumentamos su cantidad
      if (productoExistente) {
        return carritoAnterior.map((item) =>
          item.id === producto.id
            ? {
                ...item,
                cantidad: item.cantidad + 1,
              }
            : item,
        );
      }

      // Si no existe, agregamos el producto
      return [
        ...carritoAnterior,

        {
          id: producto.id,
          nombre: producto.nombre,
          precio: producto.precio,

          imagen: producto.imagen || producto.imagenes?.[0],

          cantidad: 1,
        },
      ];
    });

    // Abrimos el carrito automáticamente
    abrirCarrito();
  };

  // ======================================
  // AUMENTAR CANTIDAD
  // ======================================

  const aumentarCantidad = (id) => {
    setCarrito((carritoAnterior) =>
      carritoAnterior.map((producto) =>
        producto.id === id
          ? {
              ...producto,
              cantidad: producto.cantidad + 1,
            }
          : producto,
      ),
    );
  };

  // ======================================
  // DISMINUIR CANTIDAD
  // ======================================

  const disminuirCantidad = (id) => {
    setCarrito((carritoAnterior) =>
      carritoAnterior.map((producto) =>
        producto.id === id && producto.cantidad > 1
          ? {
              ...producto,
              cantidad: producto.cantidad - 1,
            }
          : producto,
      ),
    );
  };

  // ======================================
  // ELIMINAR PRODUCTOS
  // ======================================

  const eliminarProducto = (id) => {
    setCarrito((carritoAnterior) =>
      carritoAnterior.filter((producto) => producto.id !== id),
    );
  };

  // ======================================
  // CONTADOR DE PRODUCTOS
  // ======================================

  // Calculamos la cantidad total de productos
  const cantidadCarrito = carrito.reduce(
    (total, producto) => total + producto.cantidad,

    0,
  );

  // ======================================
  // RUTAS DE LA APLICACIÓN
  // ======================================

  return (
    <div className="public-scope">
      <Navbar cantidadCarrito={cantidadCarrito} abrirCarrito={abrirCarrito} />
      {storageError && (
        <p role="alert" className="public-storage-error">
          {storageError}
        </p>
      )}
      <Outlet context={{ agregarProducto }} />
      <Carrito
        abierto={carritoAbierto}
        cerrarCarrito={cerrarCarrito}
        carrito={carrito}
        aumentarCantidad={aumentarCantidad}
        disminuirCantidad={disminuirCantidad}
        eliminarProducto={eliminarProducto}
      />
    </div>
  );
}

function Home() {
  return <Inicio {...useOutletContext()} />;
}
function AdminPage({ page: Page }) {
  return <Page {...useOutletContext()} />;
}

function RequireRole({ role, children }) {
  const session = getSession();
  if (!session) return <Navigate to="/login" replace />;
  if (session.role !== role)
    return <Navigate to={rolePath(session.role)} replace />;
  return children || <Outlet />;
}

function AdminLayout() {
  const navigate = useNavigate();
  return (
    <div className="admin-scope">
      <AppProvider>
        <Administrador
          user={getSession()}
          onLogout={() => {
            clearSession();
            navigate("/login", { replace: true });
          }}
        />
      </AppProvider>
    </div>
  );
}
function LegacyAdmin() {
  const location = useLocation();
  return (
    <Navigate
      to={
        location.pathname.replace(/^\/administrador/, "/admin") +
        location.search +
        location.hash
      }
      replace
    />
  );
}
function NotFound() {
  return (
    <main className="not-found">
      <h1>Página no encontrada</h1>
      <p>La dirección solicitada no existe.</p>
      <Link to="/">Volver al inicio</Link>
    </main>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <NavegacionSecciones />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="login" element={<Login />} />
          <Route path="registro" element={<Registro />} />
        </Route>
        <Route element={<RequireRole role="admin" />}>
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route
              path="dashboard"
              element={<AdminPage page={AdminDashboard} />}
            />
            <Route path="materiales" element={<AdminPage page={Materials} />} />
            <Route path="pedidos" element={<AdminPage page={Orders} />} />
            <Route path="calculos" element={<AdminPage page={Calculator} />} />
            <Route path="reportes" element={<AdminPage page={Reports} />} />
            <Route path="usuarios" element={<AdminPage page={Users} />} />
            <Route
              path="configuracion"
              element={<AdminPage page={Settings} />}
            />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Route>
        <Route element={<RequireRole role="tecnico" />}>
          <Route
            path="tecnico"
            element={
              <div className="tecnico-scope">
                <TechnicalLayout />
              </div>
            }
          >
            <Route index element={<TechnicalDashboard />} />
            <Route path="impresoras" element={<Impresoras />} />
            <Route path="diagnosticos" element={<Diagnosticos />} />
            <Route path="mantenimientos" element={<Mantenimientos />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Route>
        <Route
          path="cliente"
          element={
            <RequireRole role="cliente">
              <div className="cliente-scope cliente-body">
                <Cliente />
              </div>
            </RequireRole>
          }
        />
        <Route element={<RequireRole role="operario" />}>
          <Route
            path="operario"
            element={
              <div className="operario-scope">
                <Operario />
              </div>
            }
          >
            <Route index element={<InicioOperario />} />
            <Route path="pedidos" element={<PedidosOperario />} />
            <Route path="impresiones" element={<ImpresionesOperario />} />
            <Route path="materiales" element={<MaterialesOperario />} />
            <Route path="configuracion" element={<ConfiguracionOperario />} />
            <Route path="calculos" element={<CalculosOperario />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Route>
        <Route path="administrador/*" element={<LegacyAdmin />} />
        {[
          "dashboard",
          "materiales",
          "pedidos",
          "calculos",
          "reportes",
          "usuarios",
          "configuracion",
        ].map((path) => (
          <Route
            key={path}
            path={path}
            element={<Navigate to={"/admin/" + path} replace />}
          />
        ))}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
