import { useState, useContext } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import Swal from 'sweetalert2'
import { guardarSesion, leerSesion, normalizarContacto } from '../sesion.js'
import Contexto from '../context/Contexto.jsx'

function InicioSesion() {
  const navegar = useNavigate() // Permite redirigir despues del inicio
  const { login } = useContext(Contexto) // Obtiene el login del contexto global
  const [error, setError] = useState('') // Guarda mensajes de validacion
  const API = import.meta.env.VITE_API_URL // Lee la URL base de la API desde el archivo .env

  function iniciarSesion(evento) {
    evento.preventDefault() // Evita recargar al enviar el formulario
    setError('') // Limpia mensajes anteriores

    const formulario = new FormData(evento.currentTarget)
    const contacto = String(formulario.get('emailOrPhone') || '').trim()
    const contrasena = String(formulario.get('password') || '')

    if (!contacto || !contrasena) {
      setError('Escribe tu correo o teléfono y contraseña.') // Informa que faltan datos
      return
    }

    try {
      const sesion = leerSesion() // Lee las cuentas guardadas en sessionStorage
      const usuario = sesion.usuarios.find((cuenta) =>
        normalizarContacto(cuenta.emailOrPhone) === normalizarContacto(contacto) &&
        cuenta.password === contrasena
      )

      if (!usuario) {
        setError('El correo o teléfono y la contraseña no coinciden.') // Valida las credenciales
        return
      }

      const sesionActualizada = { ...sesion, usuarioActivoId: usuario.id }
      guardarSesion(sesionActualizada) // Guarda la cuenta activa en sessionStorage
      login(usuario) // Actualiza el contexto y localStorage

      Swal.fire({
        icon: 'success',
        title: 'Acceso correcto!',
        text: 'Estas siendo redirigido ...'
      }) // Muestra alerta visual de bienvenida antes de cambiar de vista

      navegar('/home', { replace: true }) // Abre Inicio reemplazando el historial para no volver al login
    } catch (errorSesion) {
      setError(errorSesion.message) // Captura y muestra fallos al leer o guardar la sesion
    }
  }

  return (
    <main className="page">
      <h1>Iniciar sesión</h1>
      <form className="form" onSubmit={iniciarSesion} noValidate> {/* Maneja el envio y valida las credenciales */}
        <label className="field">
          Correo electrónico o teléfono
          <input type="text" name="emailOrPhone" autoComplete="username" />
        </label>
        <label className="field">
          Contraseña
          <input type="password" name="password" autoComplete="current-password" />
        </label>
        {error && <p className="form-error" role="alert">{error}</p>} {/* Muestra errores de inicio de sesion */}
        <button className="button button-primary" type="submit">Iniciar sesión</button>
      </form>
      <nav className="navigation-links" aria-label="Navegación">
        <NavLink className="button button-secondary" to="/home">Inicio</NavLink>
        <NavLink className="button button-secondary" to="/registro">Registro</NavLink>
      </nav>
    </main>
  )
}

export default InicioSesion