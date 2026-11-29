import { guardarDato, obtenerDato, eliminarDato } from './localStorage.js';

const USUARIOS_KEY = 'usuarios';

const generarId = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
};

export async function obtenerUsuarios() {
  const datos = await obtenerDato(USUARIOS_KEY);
  return Array.isArray(datos) ? datos : [];
}

export async function obtenerUsuarioPorId(id) {
  if (!id) {
    return null;
  }
  const usuarios = await obtenerUsuarios();
  return usuarios.find((usuario) => String(usuario.id) === String(id)) ?? null;
}

export async function agregarUsuario({ nombre, edad }) {
  const usuarios = await obtenerUsuarios();
  const nuevoUsuario = {
    id: generarId(),
    nombre: nombre.trim(),
    edad: Number(edad),
  };
  await guardarDato(USUARIOS_KEY, [...usuarios, nuevoUsuario]);
  return nuevoUsuario;
}

export async function actualizarUsuario(id, { nombre, edad }) {
  const usuarios = await obtenerUsuarios();
  let usuarioActualizado = null;

  const actualizados = usuarios.map((usuario) => {
    if (String(usuario.id) === String(id)) {
      usuarioActualizado = {
        ...usuario,
        nombre: nombre.trim(),
        edad: Number(edad),
      };
      return usuarioActualizado;
    }
    return usuario;
  });

  if (!usuarioActualizado) {
    return null;
  }

  await guardarDato(USUARIOS_KEY, actualizados);
  return usuarioActualizado;
}
  
export async function eliminarUsuario(id) {
  const usuarios = await obtenerUsuarios();
  const restantes = usuarios.filter((usuario) => String(usuario.id) !== String(id));

  if (restantes.length === usuarios.length) {
    return false;
  }

  if (restantes.length === 0) {
    await eliminarDato(USUARIOS_KEY);
  } else {
    await guardarDato(USUARIOS_KEY, restantes);
  }

  return true;
}
