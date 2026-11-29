import React, { useState, useCallback } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  Pressable,
  Modal,
} from 'react-native';
import { useLocalSearchParams, router, useFocusEffect } from 'expo-router';
import {
  obtenerDetalleUsuario,
  borrarUsuario,
} from '../services/usuariosService';

export default function DetalleUsuarioScreen() {
  const { id, nombre, edad } = useLocalSearchParams();
  const idUsuario = Array.isArray(id) ? id[0] : id;

  const [usuario, setUsuario] = useState(
    idUsuario
      ? {
          id: idUsuario,
          nombre: Array.isArray(nombre) ? nombre[0] : (nombre ?? ''),
          edad: Array.isArray(edad) ? edad[0] : (edad ?? ''),
        }
      : null
  );
  const [cargando, setCargando] = useState(true);
  const [eliminando, setEliminando] = useState(false);
  const [error, setError] = useState('');
  const [modalVisible, setModalVisible] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let activo = true;

      const cargarDetalle = async () => {
        if (!idUsuario) {
          if (activo) {
            setUsuario(null);
            setCargando(false);
          }
          return;
        }

        setCargando(true);
        setError('');
        try {
          const encontrado = await obtenerDetalleUsuario(idUsuario);
          if (activo) {
            setUsuario(encontrado);
          }
        } catch (err) {
          if (activo) {
            setError(
              err?.message || 'No se pudo cargar la información del usuario.'
            );
          }
        } finally {
          if (activo) {
            setCargando(false);
          }
        }
      };

      cargarDetalle();

      return () => {
        activo = false;
      };
    }, [idUsuario])
  );

  const irAActualizar = () => {
    if (!usuario) return;
    router.push({
      pathname: '/actualiza',
      params: {
        id: String(usuario.id),
        nombre: usuario.nombre,
        edad: String(usuario.edad),
      },
    });
  };

  const confirmarEliminacion = async () => {
    if (!usuario) return;

    setEliminando(true);
    setError('');
    try {
      const eliminado = await borrarUsuario(usuario.id);
      setModalVisible(false);

      if (!eliminado) {
        setError('No se encontró el usuario en SQLite para eliminar.');
        return;
      }

      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace('/consulta');
      }
    } catch (err) {
      setModalVisible(false);
      setError(err?.message || 'No se pudo eliminar el usuario de SQLite.');
    } finally {
      setEliminando(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.titulo}>Detalles del Usuario</Text>

      {error ? <Text style={styles.textoError}>{error}</Text> : null}

      {cargando && !usuario ? (
        <View style={styles.card}>
          <Text style={styles.valor}>Cargando...</Text>
        </View>
      ) : !usuario ? (
        <View style={styles.card}>
          <Text style={styles.valor}>Usuario no encontrado</Text>
          <Pressable
            style={[
              styles.botonActualizar,
              { marginTop: 20, alignSelf: 'center' },
            ]}
            onPress={() => router.replace('/consulta')}
          >
            <Text style={styles.textoBotonActualizar}>Volver al listado</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.card}>
          <Text style={styles.label}>Nombre</Text>
          <Text style={styles.valor}>{usuario.nombre}</Text>

          <View style={styles.linea} />

          <Text style={styles.label}>Edad</Text>
          <Text style={styles.valor}>{usuario.edad} años</Text>

          <View style={styles.linea} />

          <View style={styles.contenedorBotones}>
            <Pressable style={styles.botonActualizar} onPress={irAActualizar}>
              <Text style={styles.textoBotonActualizar}>Actualizar</Text>
            </Pressable>

            <Pressable
              style={styles.botonEliminar}
              onPress={() => setModalVisible(true)}
            >
              <Text style={styles.textoBotonEliminar}>Eliminar</Text>
            </Pressable>
          </View>
        </View>
      )}

      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalFondo}>
          <View style={styles.modalContenido}>
            <Text style={styles.modalTitulo}>Confirmar eliminación</Text>

            <Text style={styles.modalTexto}>
              ¿Estás seguro de que deseas eliminar al usuario {usuario?.nombre}?
            </Text>

            <View style={styles.modalBotones}>
              <Pressable
                style={styles.botonCancelar}
                onPress={() => setModalVisible(false)}
                disabled={eliminando}
              >
                <Text style={styles.textoCancelar}>Cancelar</Text>
              </Pressable>

              <Pressable
                style={styles.botonConfirmar}
                onPress={confirmarEliminacion}
                disabled={eliminando}
              >
                <Text style={styles.textoConfirmar}>
                  {eliminando ? 'Eliminando...' : 'Sí, eliminar'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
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

  textoError: {
    color: '#DC2626',
    textAlign: 'center',
    marginBottom: 12,
    fontSize: 14,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 25,
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 5,
    shadowOffset: {
      width: 0,
      height: 3,
    },
  },

  label: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 5,
  },

  valor: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },

  linea: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 18,
  },

  contenedorBotones: {
    marginTop: 25,
    alignItems: 'center',
    gap: 10,
  },

  botonActualizar: {
    backgroundColor: '#FACC15',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    width: 140,
  },

  textoBotonActualizar: {
    color: '#1F2937',
    fontSize: 14,
    fontWeight: 'bold',
  },

  botonEliminar: {
    backgroundColor: '#DC2626',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    width: 140,
  },

  textoBotonEliminar: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },

  modalFondo: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  modalContenido: {
    width: '85%',
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 25,
    alignItems: 'center',
  },

  modalTitulo: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#DC2626',
    marginBottom: 15,
  },

  modalTexto: {
    fontSize: 16,
    color: '#4B5563',
    textAlign: 'center',
    marginBottom: 25,
  },

  modalBotones: {
    flexDirection: 'row',
    gap: 15,
  },

  botonCancelar: {
    backgroundColor: '#E5E7EB',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },

  textoCancelar: {
    color: '#1F2937',
    fontWeight: 'bold',
  },

  botonConfirmar: {
    backgroundColor: '#DC2626',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },

  textoConfirmar: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});
