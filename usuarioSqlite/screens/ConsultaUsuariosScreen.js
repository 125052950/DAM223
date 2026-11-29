import React, { useState, useCallback } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  FlatList,
  StyleSheet,
  Pressable,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { listarUsuarios } from '../services/usuariosService';

export default function ConsultaUsuariosScreen() {
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useFocusEffect(
    useCallback(() => {
      let activo = true;

      const cargarUsuarios = async () => {
        setCargando(true);
        setError('');
        try {
          const lista = await listarUsuarios();
          if (activo) {
            setUsuarios(lista);
          }
        } catch (err) {
          if (activo) {
            setError(
              err?.message || 'No se pudieron recuperar los usuarios de SQLite.'
            );
          }
        } finally {
          if (activo) {
            setCargando(false);
          }
        }
      };

      cargarUsuarios();

      return () => {
        activo = false;
      };
    }, [])
  );

  const renderTarjeta = ({ item }) => (
    <Pressable
      onPress={() =>
        router.push({
          pathname: '/detalle',
          params: {
            id: String(item.id),
            nombre: item.nombre,
            edad: String(item.edad),
          },
        })
      }
    >
      <View style={styles.card}>
        <Text style={styles.nombre}>{item.nombre}</Text>

        <View style={styles.linea} />

        <Text style={styles.info}>Edad: {item.edad} años</Text>
      </View>
    </Pressable>
  );

  const renderVacio = () => {
    if (cargando) {
      return <Text style={styles.estadoTexto}>Cargando usuarios...</Text>;
    }

    return (
      <View style={styles.vacioCard}>
        <Text style={styles.estadoTexto}>
          No hay usuarios registrados todavía.
        </Text>
        <Pressable
          style={styles.botonIrFormulario}
          onPress={() => router.navigate('/alta')}
        >
          <Text style={styles.textoBotonFormulario}>Registrar usuario</Text>
        </Pressable>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.titulo}>Lista de Usuarios</Text>

      {error ? <Text style={styles.textoError}>{error}</Text> : null}

      <FlatList
        data={usuarios}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderTarjeta}
        ListEmptyComponent={renderVacio}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
      />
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
    marginBottom: 20,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 18,
    marginBottom: 15,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 5,
    shadowOffset: {
      width: 0,
      height: 3,
    },
  },

  nombre: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2563EB',
  },

  linea: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 10,
  },

  info: {
    fontSize: 16,
    color: '#4B5563',
  },

  vacioCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 24,
    alignItems: 'center',
    marginTop: 10,
  },

  estadoTexto: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
  },

  botonIrFormulario: {
    marginTop: 16,
    backgroundColor: '#29bb0c',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 8,
  },

  textoBotonFormulario: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },

  textoError: {
    color: '#DC2626',
    textAlign: 'center',
    marginBottom: 12,
    fontSize: 14,
  },
});
