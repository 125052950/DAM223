import { useEffect, useState } from 'react';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { initDatabase } from '../database/database';

export default function RootLayout() {
  const [dbError, setDbError] = useState('');

  useEffect(() => {
    let activo = true;

    const inicializar = async () => {
      try {
        await initDatabase();
      } catch (error) {
        if (activo) {
          setDbError(
            error?.message ||
              'No se pudo inicializar la base de datos SQLite en este dispositivo.'
          );
        }
      }
    };

    inicializar();

    return () => {
      activo = false;
    };
  }, []);

  if (dbError) {
    return (
      <SafeAreaView style={styles.errorContainer}>
        <View style={styles.errorCard}>
          <Text style={styles.errorTitulo}>Plataforma no compatible</Text>
          <Text style={styles.errorMensaje}>{dbError}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen
        name="detalle"
        options={{ title: 'Detalle de usuario' }}
      />
      <Stack.Screen
        name="actualiza"
        options={{ title: 'Correciones del usuario' }}
      />
    </Stack>
  );
}

const styles = StyleSheet.create({
  errorContainer: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 24,
    elevation: 4,
  },
  errorTitulo: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#DC2626',
    marginBottom: 10,
    textAlign: 'center',
  },
  errorMensaje: {
    fontSize: 15,
    color: '#374151',
    textAlign: 'center',
    lineHeight: 22,
  },
});
