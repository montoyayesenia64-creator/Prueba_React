
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import Layout from './Components/Tecnico/Layout'

import Dashboard from './Pages/Tecnico/Dashboard'
import Impresoras from './Pages/Tecnico/Impresoras'
import Diagnosticos from './Pages/Tecnico/Diagnosticos'
import Mantenimientos from './Pages/Tecnico/Mantenimientos'
import Historial from './Pages/Tecnico/Historial'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/tecnico" replace />} />

        <Route path="/tecnico" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="impresoras" element={<Impresoras />} />
          <Route path="diagnosticos" element={<Diagnosticos />} />
          <Route path="mantenimientos" element={<Mantenimientos />} />
          <Route path="historial" element={<Historial />} />
        </Route>

        <Route path="*" element={<Navigate to="/tecnico" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
