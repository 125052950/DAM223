import {
  obtenerUsuarios,
  obtenerUsuarioPorId,
  agregarUsuario,
  actualizarUsuario,
  eliminarUsuario,
} from '../storage/usuariosStorage.js';

const EDAD_MINIMA = 1;
const EDAD_MAXIMA = 120;

export function validarNombre(nombre) {
  const nombreLimpio = String(nombre ?? '').trim();
  if (!nombreLimpio) {
    return { valido: false, error: 'Por favor ingresa un nombre válido.' };
  }
  if (nombreLimpio.length < 2) {
    return {
      valido: false,
      error: 'El nombre debe tener al menos 2 caracteres.',
    };
  }
  return { valido: true, valor: nombreLimpio };
}

export function validarEdad(edad) {
  const edadTexto = String(edad ?? '').trim();
  const edadNumero = Number(edadTexto);

  if (
    !edadTexto ||
    !Number.isInteger(edadNumero) ||
    edadNumero < EDAD_MINIMA ||
    edadNumero > EDAD_MAXIMA
  ) {
    return {
      valido: false,
      error: `Por favor ingresa una edad válida (entero entre ${EDAD_MINIMA} y ${EDAD_MAXIMA}).`,
    };
  }

  return { valido: true, valor: edadNumero };
}

export function validarDatosUsuario(nombre, edad) {
  const validacionNombre = validarNombre(nombre);
  if (!validacionNombre.valido) {
    return { valido: false, error: validacionNombre.error };
  }

  const validacionEdad = validarEdad(edad);
  if (!validacionEdad.valido) {
    return { valido: false, error: validacionEdad.error };
  }

  return {
    valido: true,
    datos: {
      nombre: validacionNombre.valor,
      edad: validacionEdad.valor,
    },
  };
}

export async function listarUsuarios() {
  return obtenerUsuarios();
}

export async function obtenerDetalleUsuario(id) {
  if (!id) {
    return null;
  }
  return obtenerUsuarioPorId(id);
}

export async function crearUsuario(nombre, edad) {
  const validacion = validarDatosUsuario(nombre, edad);
  if (!validacion.valido) {
    throw new Error(validacion.error);
  }
  return agregarUsuario(validacion.datos);
}

export async function editarUsuario(id, nombre, edad) {
  if (!id) {
    throw new Error('No se identificó el usuario a actualizar.');
  }

  const validacion = validarDatosUsuario(nombre, edad);
  if (!validacion.valido) {
    throw new Error(validacion.error);
  }

  return actualizarUsuario(id, validacion.datos);
}

export async function borrarUsuario(id) {
  if (!id) {
    return false;
  }
  return eliminarUsuario(id);
}