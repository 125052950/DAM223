const getStorage = () => {
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage;
  }
  return null;
};

export async function guardarDato(clave, valor) {
  const storage = getStorage();
  if (!storage) {
    return false;
  }

  try {
    const serializado = JSON.stringify(valor);
    storage.setItem(clave, serializado);
    return true;
  } catch (error) {
    console.error(`Error al guardar en LocalStorage (${clave}):`, error);
    throw error;
  }
}

export async function obtenerDato(clave) {
  const storage = getStorage();
  if (!storage) {
    return null;
  }

  try {
    const raw = storage.getItem(clave);
    if (raw === null) {
      return null;
    }
    return JSON.parse(raw);
  } catch (error) {
    console.error(`Error al recuperar de LocalStorage (${clave}):`, error);
    return null;
  }
}

export async function eliminarDato(clave) {
  const storage = getStorage();
  if (!storage) {
    return false;
  }

  try {
    storage.removeItem(clave);
    return true;
  } catch (error) {
    console.error(`Error al eliminar de LocalStorage (${clave}):`, error);
    throw error;
  }
}