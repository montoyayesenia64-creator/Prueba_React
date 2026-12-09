
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// Panel principal del operario
import OperarioDashboard from "./Pages/Operario/Operario";

// Módulos del operario
import InicioOperario from "./Pages/InicioOperario/InicioOperario";
import Pedidos from "./Pages/Pedidos/Pedidos";
import Impresiones from "./Pages/Impresiones/Impresiones";
import Materiales from "./Pages/Materiales/Materiales";
import Configuracion from "./Pages/Configuracion/Configuracion";

// Módulo de cálculos
import Calculos from "./Pages/Calculos/Calculos";

import "./App.css";

function App() {

    return (

        <BrowserRouter>

            <Routes>

                {/* Redirección al panel del operario */}
                <Route
                    path="/"
                    element={<Navigate to="/operario" replace />}
                />

                {/* Panel principal del operario */}
                <Route
                    path="/operario"
                    element={<OperarioDashboard />}
                >

                    {/* Página inicial */}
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

                    {/* Módulo de cálculos */}
                    <Route
                        path="calculos"
                        element={<Calculos />}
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
