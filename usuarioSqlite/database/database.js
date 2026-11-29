import * as SQLite from 'expo-sqlite';
import { Platform } from 'react-native';

const DATABASE_NAME = 'usuarios.db';

let dbInstance = null;
let initializationPromise = null;

async function crearTablas(db) {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS usuarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      edad INTEGER NOT NULL
    );
  `);
}

export async function initDatabase() {
  if (Platform.OS === 'web') {
    throw new Error(
      'Esta aplicación está diseñada exclusivamente para ejecutarse en un dispositivo móvil (Android o iOS).'
    );
  }

  if (dbInstance) {
    return dbInstance;
  }

  if (!initializationPromise) {
    initializationPromise = (async () => {
      const db = await SQLite.openDatabaseAsync(DATABASE_NAME);
      await crearTablas(db);
      dbInstance = db;
      return dbInstance;
    })().catch((error) => {
      initializationPromise = null;
      throw error;
    });
  }

  return initializationPromise;
}

export async function getDatabase() {
  return initDatabase();
}
