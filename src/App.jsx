
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// Importamos el panel principal del operario
import OperarioDashboard from "./Pages/Operario/Operario";

// Importamos los módulos del operario
import InicioOperario from "./Pages/InicioOperario/InicioOperario";
import Pedidos from "./Pages/Pedidos/Pedidos";
import Impresiones from "./Pages/Impresiones/Impresiones";
import Materiales from "./Pages/Materiales/Materiales";
import Configuracion from "./Pages/Configuracion/Configuracion";

import "./App.css";

function App() {

    return (

        <BrowserRouter>

            <Routes>

                {/* Redirección temporal al panel del operario */}
                <Route
                    path="/"
                    element={<Navigate to="/operario" replace />}
                />

                {/* Ruta principal del operario */}
                <Route
                    path="/operario"
                    element={<OperarioDashboard />}
                >

                    {/* Página inicial del operario */}
                    <Route
                        index
                        element={<InicioOperario />}
                    />

                    {/* Módulo de pedidos */}
                    <Route
                        path="pedidos"
                        element={<Pedidos />}
                    />

                    {/* Módulo de impresiones */}
                    <Route
                        path="impresiones"
                        element={<Impresiones />}
                    />

                    {/* Módulo de materiales */}
                    <Route
                        path="materiales"
                        element={<Materiales />}
                    />

                    {/* Módulo de configuración */}
                    <Route
                        path="configuracion"
                        element={<Configuracion />}
                    />

                </Route>

            </Routes>

        </BrowserRouter>

    );

}

export default App;
