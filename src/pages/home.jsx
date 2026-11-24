import { useState, useContext } from 'react'
import { useLocation, useNavigate, NavLink } from 'react-router-dom'
import Swal from 'sweetalert2'
import { guardarSesion, leerSesion, obtenerUsuarioActivo } from '../sesion.js'
import Contexto from '../context/Contexto.jsx'

function Inicio() {
  const ubicacion = useLocation() // Lee datos enviados por otras paginas
  const navegar = useNavigate() // Permite cambiar de pagina
  const { cerrar_sesion } = useContext(Contexto) // Obtiene la accion para cerrar sesion
  const [estado, setEstado] = useState(() => { // Recupera el estado temporal de sesion
    try {
      return { sesion: leerSesion(), error: '' }
    } catch (error) {
      return { sesion: null, error: error.message }
    }
  })
  const usuario = estado.sesion ? obtenerUsuarioActivo(estado.sesion) : null // Identifica la cuenta activa
  const mensajeApi = ubicacion.state && ubicacion.state.mensajeApi

  function cerrarSesion() {
    cerrar_sesion() // Limpia el contexto y localStorage

    if (estado.sesion) {
      try {
        const sesion = { ...estado.sesion, usuarioActivoId: null }
        guardarSesion(sesion) // Desactiva la cuenta en sessionStorage
      } catch (error) {
        setEstado({ ...estado, error: error.message })
        return
      }
    }

    Swal.fire({
      icon: 'info',
      title: 'Sesión cerrada',
      text: 'Has cerrado sesión correctamente' 
    })

    navegar('/login', { replace: true, state: null }) // Redirige al login despues de cerrar
  }

  return (
    <main className="page home-page">
      <h1>{usuario ? `Bienvenido, ${usuario.firstName}` : 'Bienvenido'}</h1>
      {estado.error && <p className="form-error" role="alert">{estado.error}</p>} {/* Muestra errores de sesion */}
      {mensajeApi && <p className="form-message" role="status">{mensajeApi}</p>} {/* Muestra mensajes del registro */}
      <nav className="navigation-links" aria-label="Navegación">
        {usuario && ( // Renderiza enlaces solo cuando hay un usuario activo
          <>
            <NavLink className="button button-primary" to={`/usuario/${usuario.routeName}`}>Mi perfil</NavLink>
            {estado.sesion.personaje && (
              <NavLink className="button button-secondary" to="/usuario/morty-smith">
                Morty Smith
              </NavLink>
            )}
          </>
        )}
        <button className="button button-secondary" type="button" onClick={cerrarSesion}>Cerrar sesión</button> {/* Ejecuta el cierre de sesion */}
      </nav>
    </main>
  )
}

export default Inicio