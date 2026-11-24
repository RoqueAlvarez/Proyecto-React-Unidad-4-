import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  crearRutaUsuario,
  CORREO_MORTY,
  guardarSesion,
  leerSesion,
  normalizarContacto,
} from '../sesion.js' 

async function obtenerPerfilMorty() {
  const controlador = new AbortController() // Permite cancelar la consulta
  const temporizador = setTimeout(() => controlador.abort(), 10000) // Limita el tiempo de espera

  try {
    const respuesta = await fetch('https://rickandmortyapi.com/api/character/2', {
      signal: controlador.signal,
    }) // Consulta el perfil de Morty por su identificador

    if (!respuesta.ok) { // Valida que la API responda correctamente
      throw new Error('La API no respondió correctamente.')
    }

    const personaje = await respuesta.json() // Convierte la respuesta en datos

    if (personaje.id !== 2 || !personaje.name || !personaje.image) { // Valida los datos necesarios de Morty
      throw new Error('La API devolvió datos incompletos.')
    }

    return {
      id: 'morty-smith',
      type: 'character',
      name: personaje.name,
      emailOrPhone: CORREO_MORTY,
      birthDate: '2000-01-01',
      image: personaje.image,
      species: personaje.species,
      gender: personaje.gender,
      status: personaje.status,
    }
  } finally {
    clearTimeout(temporizador) // Libera el temporizador al terminar
  }
}

function contactoValido(contacto) {
  const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contacto) // Comprueba el formato de correo
  const digitos = contacto.replace(/\D/g, '') // Extrae solo numeros
  const telefonoValido =
    /^\+?[\d\s()-]+$/.test(contacto) &&
    digitos.length >= 7 &&
    digitos.length <= 15

  return correoValido || telefonoValido // Acepta un correo o telefono valido
}

function Registro() {
  const navegar = useNavigate() // Permite redirigir despues del registro
  const [error, setError] = useState('') // Guarda mensajes de validacion
  const [cargando, setCargando] = useState(false) // Controla el bloqueo durante el registro

  async function registrarUsuario(evento) {
    evento.preventDefault() // Evita recargar al enviar el formulario
    setError('') // Limpia errores anteriores

    const formulario = new FormData(evento.currentTarget) // Lee los valores del formulario
    const firstName = String(formulario.get('firstName') || '').trim()
    const lastName = String(formulario.get('lastName') || '').trim()
    const emailOrPhone = String(formulario.get('emailOrPhone') || '').trim()
    const password = String(formulario.get('password') || '')
    const birthDate = String(formulario.get('birthDate') || '')
    const gender = String(formulario.get('gender') || '')

    if (!firstName || !lastName || !emailOrPhone || !password || !birthDate || !gender) { // Valida que todos los campos esten completos
      setError('Completa todos los campos.')
      return
    }

    if (!contactoValido(emailOrPhone)) { // Valida el formato del correo o telefono
      setError('Escribe un correo electrónico o teléfono válido.')
      return
    }

    if (password.length < 8) { // Exige una contraseña con longitud suficiente
      setError('La contraseña debe tener al menos 8 caracteres.')
      return
    }

    const fechaNacimiento = new Date(`${birthDate}T00:00:00`) // Convierte la fecha para compararla
    const hoy = new Date()
    hoy.setHours(0, 0, 0, 0) // Compara solo la fecha actual

    if (Number.isNaN(fechaNacimiento.getTime()) || fechaNacimiento > hoy) { // Rechaza fechas invalidas o futuras
      setError('La fecha de nacimiento no es válida.')
      return
    }

    setCargando(true) // Bloquea el registro durante el proceso

    try {
      const sesion = leerSesion() // Lee las cuentas existentes en sessionStorage
      const contactoNormalizado = normalizarContacto(emailOrPhone) // Normaliza el contacto
      const contactoExiste = sesion.usuarios.some(
        (usuario) => normalizarContacto(usuario.emailOrPhone) === contactoNormalizado
      )

      if (contactoExiste) { // Evita cuentas con el mismo contacto
        setError('Ya existe una cuenta con ese correo o teléfono.')
        return
      }

      const id = crypto.randomUUID() // Crea un identificador unico
      const usuario = {
        id,
        routeName: crearRutaUsuario(
          `${firstName}-${lastName}`,
          sesion.usuarios
        ),
        firstName,
        lastName,
        emailOrPhone,
        password,
        birthDate,
        gender,
      }
      const sesionActualizada = {
        ...sesion,
        usuarios: [...sesion.usuarios, usuario],
        usuarioActivoId: usuario.id, // Activa la cuenta creada
      }

      guardarSesion(sesionActualizada) // Guarda la cuenta activa

      let mensajeApi = ''

      if (!sesion.personaje) { // Consulta a Morty solo si no existe
        try {
          const personaje = await obtenerPerfilMorty() // Espera los datos de Morty
          guardarSesion({ ...sesionActualizada, personaje }) // Guarda el perfil de Morty
        } catch {
          mensajeApi = 'No se pudo cargar el perfil de Morty. Tu registro sí se completó.' // Conserva el registro si falla la API
        }
      }

      navegar('/home', {
        replace: true,
        state: mensajeApi ? { mensajeApi } : null,
      }) // Redirige a Inicio con la cuenta registrada
    } catch (errorSesion) {
      setError(errorSesion.message) // Muestra errores de almacenamiento
    } finally {
      setCargando(false) // Reactiva el boton al terminar
    }
  }

  return (
    <main className="page register-page">
      <h1>Registro</h1>
      <form className="form" onSubmit={registrarUsuario} noValidate> {/* Ejecuta el registro y sus validaciones */}
        <div className="field-row">
          <label className="field">
            Nombre
            <input type="text" name="firstName" autoComplete="given-name" required />
          </label>
          <label className="field">
            Apellido
            <input type="text" name="lastName" autoComplete="family-name" required />
          </label>
        </div>

        <label className="field">
          Correo electrónico o teléfono
          <input type="text" name="emailOrPhone" autoComplete="email" required />
        </label>

        <label className="field">
          Contraseña
          <input type="password" name="password" autoComplete="new-password" minLength={8} required />
        </label>

        <label className="field">
          Fecha de nacimiento
          <input type="date" name="birthDate" autoComplete="bday" required />
        </label>

        <fieldset className="gender-field">
          <legend>Género</legend>
          <label><input type="radio" name="gender" value="mujer" required /> Mujer</label>
          <label><input type="radio" name="gender" value="hombre" /> Hombre</label>
          <label><input type="radio" name="gender" value="otro" /> Otro</label>
        </fieldset>

        {error && <p className="form-error" role="alert">{error}</p>} {/* Muestra los datos que deben corregirse */}

        <button className="button button-primary" type="submit" disabled={cargando}> {/* Envia el registro y bloquea repetidos envios */}
          {cargando ? 'Registrando...' : 'Registrarse'}
        </button>
      </form>
      <nav className="navigation-links" aria-label="Navegación">
        <NavLink className="button button-secondary" to="/home">Inicio</NavLink>
        <NavLink className="button button-secondary" to="/login">Iniciar sesión</NavLink>
      </nav>
    </main>
  )
}

export default Registro
