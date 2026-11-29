import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import {
  obtenerDetalleUsuario,
  editarUsuario,
  validarDatosUsuario,
} from '../services/usuariosService';

export default function ActualizarUsuarioScreen() {
  const params = useLocalSearchParams();
  const idUsuario = Array.isArray(params.id) ? params.id[0] : params.id;
  const nombreInicial = Array.isArray(params.nombre)
    ? params.nombre[0]
    : (params.nombre ?? '');
  const edadInicial = Array.isArray(params.edad)
    ? params.edad[0]
    : (params.edad ?? '');

  const [nombre, setNombre] = useState(String(nombreInicial));
  const [edad, setEdad] = useState(String(edadInicial));
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    let activo = true;

    const cargarDesdeSQLite = async () => {
      if (!idUsuario) return;
      try {
        const encontrado = await obtenerDetalleUsuario(idUsuario);
        if (activo && encontrado) {
          setNombre(encontrado.nombre);
          setEdad(String(encontrado.edad));
        }
      } catch (err) {
        if (activo) {
          setError(
            err?.message || 'No se pudo cargar el usuario desde SQLite.'
          );
        }
      }
    };

    cargarDesdeSQLite();

    return () => {
      activo = false;
    };
  }, [idUsuario]);

  const handleActualizarUsuario = async () => {
    setError('');

    if (!idUsuario) {
      setError('No se identificó el usuario a actualizar.');
      return;
    }

    const validacion = validarDatosUsuario(nombre, edad);
    if (!validacion.valido) {
      setError(validacion.error);
      return;
    }

    setGuardando(true);
    try {
      const actualizado = await editarUsuario(
        idUsuario,
        validacion.datos.nombre,
        validacion.datos.edad
      );
      if (!actualizado) {
        setError('No se encontró el usuario en SQLite.');
        return;
      }

      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace({
          pathname: '/detalle',
          params: {
            id: String(actualizado.id),
            nombre: actualizado.nombre,
            edad: String(actualizado.edad),
          },
        });
      }
    } catch (err) {
      setError(
        err?.message || 'No se pudieron guardar los cambios en SQLite.'
      );
    } finally {
      setGuardando(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.titulo}>Actualizar Usuario</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Nombre</Text>

        <TextInput
          style={styles.input}
          value={nombre}
          onChangeText={(texto) => {
            setNombre(texto);
            if (error) setError('');
          }}
          placeholder="Nombre"
        />

        <Text style={styles.label}>Edad</Text>

        <TextInput
          style={styles.input}
          value={edad}
          onChangeText={(texto) => {
            setEdad(texto);
            if (error) setError('');
          }}
          placeholder="Edad"
          keyboardType="numeric"
        />

        {error ? <Text style={styles.textoError}>{error}</Text> : null}

        <Pressable
          style={[styles.boton, guardando && styles.botonDeshabilitado]}
          onPress={handleActualizarUsuario}
          disabled={guardando}
        >
          <Text style={styles.textoBoton}>
            {guardando ? 'Guardando...' : 'Guardar cambios'}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    padding: 20,
  },

  titulo: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#1F2937',
    marginBottom: 25,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 25,
    elevation: 5,
  },

  label: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#374151',
    marginBottom: 8,
  },

  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 20,
  },

  textoError: {
    color: '#DC2626',
    fontSize: 14,
    marginBottom: 12,
    textAlign: 'center',
  },

  boton: {
    backgroundColor: '#FACC15',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },

  botonDeshabilitado: {
    opacity: 0.65,
  },

  textoBoton: {
    color: '#1F2937',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
