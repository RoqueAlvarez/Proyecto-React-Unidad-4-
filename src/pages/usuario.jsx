import { useState } from 'react'
import { Navigate, NavLink, useParams } from 'react-router-dom'
import { leerSesion, obtenerUsuarioActivo } from '../sesion.js'

function formatearFecha(fecha) {
  const [anio, mes, dia] = fecha.split('-')
  return `${dia}/${mes}/${anio}` // Presenta la fecha en formato legible 
}

function Usuario() {
  const { nombre } = useParams() // Lee el perfil solicitado desde la ruta
  const [errorImagen, setErrorImagen] = useState(false) // Controla el avatar alternativo
  const [estado] = useState(() => { // Recupera la sesion para revisar el acceso
    try {
      return { sesion: leerSesion(), error: '' }
    } catch (errorSesion) {
      return { sesion: null, error: errorSesion.message } // Conserva el error para mostrarlo
    }
  })

  const usuarioActivo = estado.sesion ? obtenerUsuarioActivo(estado.sesion) : null // Identifica la cuenta activa
  const personaje = estado.sesion && estado.sesion.personaje // Recupera el perfil de Morty
  const perfil = nombre === 'morty-smith'
    ? personaje
    : estado.sesion?.usuarios.find((usuario) => usuario.routeName === nombre) // Busca la cuenta por su ruta
  const perfilConRutaAnterior = estado.sesion?.usuarios.find(
    (usuario) => nombre.endsWith(`-${usuario.id.slice(0, 8)}`) // Detecta rutas anteriores
  )
  const accesoPermitido = Boolean( // Valida el acceso al perfil
    usuarioActivo && (perfil?.type === 'character' || perfil?.id === usuarioActivo.id)
  )

  if (
    perfilConRutaAnterior &&
    perfilConRutaAnterior.routeName !== nombre &&
    perfilConRutaAnterior.id === usuarioActivo?.id
  ) {
    return <Navigate to={`/usuario/${perfilConRutaAnterior.routeName}`} replace /> // Redirige rutas antiguas al perfil actual
  }

  if (!perfil || !accesoPermitido) {
    return (
      <>
        <Navigate
          to="/error"
          replace
          state={{
            mensaje: estado.error || 'Este perfil no se encuentra disponible o no existe.',
          }}
        /> {/* Redirige perfiles inexistentes o sin permiso */}
      </>
    )
  }

  const esPersonaje = perfil.type === 'character' // Distingue a Morty de una cuenta normal
  const nombreCompleto = esPersonaje
    ? perfil.name
    : `${perfil.firstName} ${perfil.lastName}`
  const mostrarAvatar = !esPersonaje || errorImagen // Muestra el avatar cuando corresponde

  return (
    <main className="page profile-page">
      <h1>Usuario</h1>
      {mostrarAvatar ? (
        <div className="profile-avatar" role="img" aria-label="Avatar genérico">
          <svg viewBox="0 0 64 64" aria-hidden="true">
            <circle cx="32" cy="21" r="12" />
            <path d="M10 58c1-13 9-21 22-21s21 8 22 21" />
          </svg>
        </div>
      ) : (
        <img
          className="profile-image"
          src={perfil.image}
          alt={`Imagen de ${perfil.name}`}
          onError={() => setErrorImagen(true)}
        />
      )}
      {esPersonaje && errorImagen && (
        <p className="form-message" role="status">No se pudo cargar la imagen del personaje.</p>
      )}
      <h2>{nombreCompleto}</h2>
      <dl className="profile-details">
        <div>
          <dt>Fecha de nacimiento{esPersonaje ? ' (ficticia)' : ''}</dt>
          <dd>{formatearFecha(perfil.birthDate)}</dd>
        </div>
        <div>
          <dt>Correo</dt>
          <dd>{perfil.emailOrPhone}</dd>
        </div>
        {esPersonaje && (
          <>
            <div>
              <dt>Especie</dt>
              <dd>{perfil.species}</dd>
            </div>
            <div>
              <dt>Género</dt>
              <dd>{perfil.gender}</dd>
            </div>
            <div>
              <dt>Estado</dt>
              <dd>{perfil.status}</dd>
            </div>
          </>
        )}
      </dl>
      <nav className="navigation-links" aria-label="Navegación">
        <NavLink className="button button-primary" to="/home">Inicio</NavLink>
        {esPersonaje && usuarioActivo && ( // Solo ofrece volver al perfil propio
          <NavLink className="button button-secondary" to={`/usuario/${usuarioActivo.routeName}`}>
            Mi perfil
          </NavLink>
        )}
        {!esPersonaje && personaje && ( // Solo permite abrir el perfil de Morty
          <NavLink className="button button-secondary" to="/usuario/morty-smith">
            Morty Smith
          </NavLink>
        )}
      </nav>
    </main>
  )
}

export default Usuario
