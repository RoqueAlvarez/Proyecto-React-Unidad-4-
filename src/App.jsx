import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Inicio from './pages/home.jsx'
import InicioSesion from './pages/login.jsx'
import Registro from './pages/registro.jsx'
import PaginaError from './pages/error.jsx'
import Usuario from './pages/usuario.jsx'
import RutasPrivadas from './routes/RutasPrivadas.jsx'
import RutasPublicas from './routes/RutasPublicas.jsx'
import './App.css'

const Aplicacion = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/home" replace />} /> {/* Redirige la ruta raiz a Inicio */}
        <Route
          path="/home"
          element={
            <RutasPrivadas>
              <Inicio /> {/* Solo permite ver  Inicio con una sesion activa */}
            </RutasPrivadas>
          }
        />
        <Route
          path="/login"
          element={
            <RutasPublicas>
              <InicioSesion /> {/* Muestra el login solo sin sesion activa */}
            </RutasPublicas>
          }
        />
        <Route
          path="/registro"
          element={
            <RutasPublicas>
              <Registro /> {/* Muestra el registro solo sin sesion activa */}
            </RutasPublicas>
          }
        />
        <Route
          path="/usuario/:nombre"
          element={
            <RutasPrivadas>
              <Usuario /> {/* Protege el perfil con una sesion activa */}
            </RutasPrivadas>
          }
        />
        <Route path="/error" element={<PaginaError />} />
        <Route
          path="*"
          element={
            <Navigate
              to="/error"
              replace
              state={{ mensaje: 'La página solicitada no existe.' }}
            />
          }
        /> {/* Redirige rutas desconocidas a la pagina de error */}
      </Routes>
    </BrowserRouter>
  )
}

export default Aplicacion