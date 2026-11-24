const CLAVE_SESION = 'proyecto3.sesion' // Define la clave de sesion temporal
export const CORREO_MORTY = 'morty@mail.com'

function crearSesionVacia() {
  return {
    usuarios: [], // Inicia sin cuentas registradas
    usuarioActivoId: null, // Indica que no hay sesion activa
    personaje: null, // Inicia sin el perfil de Morty
  }
}

export function crearRutaUsuario(nombre, usuarios) {
  const nombreNormalizado = nombre
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'usuario' // Normaliza el nombre de la ruta
  const rutasOcupadas = new Set([
    'morty-smith',
    ...usuarios.map((usuario) => usuario.routeName),
  ])
  let ruta = nombreNormalizado
  let numero = 2

  while (rutasOcupadas.has(ruta)) { // Busca una ruta disponible
    ruta = `${nombreNormalizado}-${numero}`
    numero += 1
  }

  return ruta // Devuelve la ruta unica del perfil
}

export function leerSesion() {
  const contenido = sessionStorage.getItem(CLAVE_SESION) // Lee la sesion temporal

  if (!contenido) {
    return crearSesionVacia() // Crea una sesion vacia
  }

  let sesion

  try {
    sesion = JSON.parse(contenido) // Convierte el texto almacenado
  } catch {
    throw new Error('Los datos temporales no se pudieron leer. Cierra la pestaña e inténtalo de nuevo.') // Valida los datos guardados
  }

  if ( // Valida la estructura de la sesion
    !sesion ||
    !Array.isArray(sesion.usuarios) ||
    (sesion.usuarioActivoId !== null && typeof sesion.usuarioActivoId !== 'string') ||
    (sesion.personaje !== null && typeof sesion.personaje !== 'object')
  ) {
    throw new Error('Los datos temporales de esta sesión no son válidos.') // Rechaza datos incompletos
  }

  const usuariosActualizados = [] // Prepara las cuentas validadas

  for (const usuario of sesion.usuarios) { // Revisa cada cuenta guardada
    if ( // Valida los datos basicos de la cuenta
      !usuario ||
      typeof usuario.id !== 'string' ||
      typeof usuario.firstName !== 'string' ||
      typeof usuario.lastName !== 'string'
    ) {
      throw new Error('Los datos de una cuenta de esta sesión no son válidos.') // Rechaza cuentas incompletas
    }

    usuariosActualizados.push({
      ...usuario,
      routeName: crearRutaUsuario(
        `${usuario.firstName}-${usuario.lastName}`,
        usuariosActualizados
      ),
    }) // Actualiza la ruta de la cuenta
  }

  const rutasActualizadas = usuariosActualizados.some( // Detecta rutas antiguas
    (usuario, indice) => usuario.routeName !== sesion.usuarios[indice].routeName
  )
  const correoMortyActualizado = // Detecta el correo anterior de Morty
    sesion.personaje?.id === 'morty-smith' &&
    sesion.personaje.emailOrPhone !== CORREO_MORTY

  if (!rutasActualizadas && !correoMortyActualizado) { // Conserva los datos sin cambios
    return sesion
  }

  const sesionActualizada = { // Prepara los datos actualizados
    ...sesion,
    usuarios: usuariosActualizados,
    personaje: correoMortyActualizado
      ? { ...sesion.personaje, emailOrPhone: CORREO_MORTY }
      : sesion.personaje,
  }
  guardarSesion(sesionActualizada)
  return sesionActualizada
}

export function guardarSesion(sesion) {
  try {
    sessionStorage.setItem(CLAVE_SESION, JSON.stringify(sesion)) // Guarda la sesion temporal
  } catch {
    throw new Error('No se pudieron guardar los datos temporales en este navegador.') // Informa cuando falla el almacenamiento
  }
}

export function obtenerUsuarioActivo(sesion) {
  if (!sesion.usuarioActivoId) {
    return null // Indica que no hay usuario activo
  }

  return sesion.usuarios.find((usuario) => usuario.id === sesion.usuarioActivoId) || null // Busca la cuenta activa
}

export function normalizarContacto(contacto) {
  const valor = contacto.trim() // Elimina espacios externos

  if (valor.includes('@')) {
    return valor.toLowerCase().replace(/\s/g, '') // Normaliza correos
  }

  return valor.replace(/[^\d+]/g, '') // Normaliza telefonos
}
