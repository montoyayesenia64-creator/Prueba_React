
import {
    BrowserRouter,
    Routes,
    Route
} from "react-router-dom";

// Importamos los componentes y páginas
import Navbar from "./Components/Navbar/Navbar";
import Inicio from "./Pages/Inicio/Inicio";
import Login from "./Pages/Login/Login";

import "./App.css";

// Componente principal de PrintSmart 3D
function App() {

    return (

        // Permite navegar entre las páginas
        <BrowserRouter>

            {/* Barra de navegación */}
            <Navbar />

            {/* Rutas de la aplicación */}
            <Routes>

                {/* Página principal y catálogo */}
                <Route
                    path="/"
                    element={<Inicio />}
                />

                {/* Página de inicio de sesión */}
                <Route
                    path="/login"
                    element={<Login />}
                />

            </Routes>

        </BrowserRouter>

    );

}

// Exportamos el componente principal
export default App;
