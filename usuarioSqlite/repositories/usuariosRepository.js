import { getDatabase } from '../database/database';

export async function obtenerUsuarios() {
  const db = await getDatabase();
  return db.getAllAsync(
    'SELECT id, nombre, edad FROM usuarios ORDER BY id DESC;'
  );
}

export async function obtenerUsuarioPorId(id) {
  const db = await getDatabase();
  const usuario = await db.getFirstAsync(
    'SELECT id, nombre, edad FROM usuarios WHERE id = ?;',
    [id]
  );
  return usuario ?? null;
}

export async function agregarUsuario({ nombre, edad }) {
  const db = await getDatabase();
  const resultado = await db.runAsync(
    'INSERT INTO usuarios (nombre, edad) VALUES (?, ?);',
    [nombre, edad]
  );

  return {
    id: resultado.lastInsertRowId,
    nombre,
    edad,
  };
}

export async function actualizarUsuario(id, { nombre, edad }) {
  const db = await getDatabase();
  const resultado = await db.runAsync(
    'UPDATE usuarios SET nombre = ?, edad = ? WHERE id = ?;',
    [nombre, edad, id]
  );

  if (resultado.changes === 0) {
    return null;
  }

  return obtenerUsuarioPorId(id);
}

export async function eliminarUsuario(id) {
  const db = await getDatabase();
  const resultado = await db.runAsync(
    'DELETE FROM usuarios WHERE id = ?;',
    [id]
  );

  return resultado.changes > 0;
}
