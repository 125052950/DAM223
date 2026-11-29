import React, { useState } from 'react';
import {
  View,
  SafeAreaView,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
} from 'react-native';
import {
  crearUsuario,
  validarDatosUsuario,
} from '../services/usuariosService';

export default function AltaUsuariosScreen() {
  const [nombre, setNombre] = useState('');
  const [edad, setEdad] = useState('');
  const [error, setError] = useState('');
  const [mensajeExito, setMensajeExito] = useState('');
  const [guardando, setGuardando] = useState(false);

  const handleAgregarUsuario = async () => {
    setError('');
    setMensajeExito('');

    const validacion = validarDatosUsuario(nombre, edad);
    if (!validacion.valido) {
      setError(validacion.error);
      return;
    }

    setGuardando(true);
    try {
      await crearUsuario(validacion.datos.nombre, validacion.datos.edad);
      setNombre('');
      setEdad('');
      setMensajeExito('Usuario registrado correctamente en SQLite.');
    } catch (err) {
      setError(err?.message || 'No se pudo guardar el usuario en SQLite.');
    } finally {
      setGuardando(false);
    }
  };

  const handleCambioNombre = (texto) => {
    setNombre(texto);
    if (error) setError('');
    if (mensajeExito) setMensajeExito('');
  };

  const handleCambioEdad = (texto) => {
    setEdad(texto);
    if (error) setError('');
    if (mensajeExito) setMensajeExito('');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.titulo}>Registro de Usuarios</Text>

        <TextInput
          style={styles.input}
          placeholder="Nombre del usuario"
          value={nombre}
          onChangeText={handleCambioNombre}
        />

        <TextInput
          style={styles.input}
          placeholder="Edad del usuario"
          keyboardType="numeric"
          value={edad}
          onChangeText={handleCambioEdad}
        />

        {error ? <Text style={styles.textoError}>{error}</Text> : null}
        {mensajeExito ? <Text style={styles.textoExito}>{mensajeExito}</Text> : null}

        <Pressable
          style={[styles.boton, guardando && styles.botonDeshabilitado]}
          onPress={handleAgregarUsuario}
          disabled={guardando}
        >
          <Text style={styles.textoBoton}>
            {guardando ? 'Guardando...' : 'Agregar Usuario'}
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
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },

  card: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    padding: 25,
    borderRadius: 15,
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 3,
    },
  },

  titulo: {
    fontSize: 26,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 25,
    color: '#1F2937',
  },

  input: {
    height: 50,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 15,
    marginBottom: 18,
    backgroundColor: '#F9FAFB',
    fontSize: 16,
  },

  textoError: {
    color: '#DC2626',
    fontSize: 14,
    marginBottom: 12,
    textAlign: 'center',
  },

  textoExito: {
    color: '#15803D',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
    textAlign: 'center',
  },

  boton: {
    backgroundColor: '#29bb0c',
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },

  botonDeshabilitado: {
    opacity: 0.65,
  },

  textoBoton: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },
});
