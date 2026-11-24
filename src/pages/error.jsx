import { useContext } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import Contexto from '../context/Contexto.jsx'

const PaginaError = () => {
  const ubicacion = useLocation() // Recupera el mensaje enviado por la ruta anterior
  const { usuario } = useContext(Contexto) // Consulta si existe una sesion activa
  const mensaje = ubicacion.state && ubicacion.state.mensaje // Obtiene el detalle del error

  return (
    <main className="page error-page">
      <h1>Error</h1>
      <p role="alert">{mensaje || 'La página solicitada no existe.'}</p> {/* Muestra la causa del error */}
      <nav className="navigation-links" aria-label="Navegación">
        {usuario ? (
          <NavLink className="button button-primary" to="/home">Inicio</NavLink>
        ) : (
          <>
            <NavLink className="button button-primary" to="/login">Iniciar sesión</NavLink>
            <NavLink className="button button-secondary" to="/registro">Registro</NavLink>
          </>
        )}
      </nav>
    </main>
  )
}

export default PaginaError