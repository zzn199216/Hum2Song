import { openDB } from 'idb';
import type { DBSchema, IDBPDatabase } from 'idb';

const DB_NAME = 'Hum2SongDB';
const DB_VERSION = 1;
const RECORDING_STORE_NAME = 'recordings';

interface Hum2SongDB extends DBSchema {
  [RECORDING_STORE_NAME]: {
    key: string; // segmentId or a unique ID for the recording
    value: {
      id: string;
      blob: Blob;
      timestamp: number;
      name?: string;
      // Add other relevant metadata here, e.g., duration, basic analysis results
      meta?: { key?: string; bpm?: number };
    };
    indexes: { 'timestamp': number };
  };
}

let dbPromise: Promise<IDBPDatabase<Hum2SongDB>> | null = null;

function getDb(): Promise<IDBPDatabase<Hum2SongDB>> {
  if (!dbPromise) {
    dbPromise = openDB<Hum2SongDB>(DB_NAME, DB_VERSION, {
      upgrade(db, oldVersion, newVersion, transaction) {
        console.log(`Upgrading DB from version ${oldVersion} to ${newVersion}`);
        if (!db.objectStoreNames.contains(RECORDING_STORE_NAME)) {
          const store = db.createObjectStore(RECORDING_STORE_NAME, { keyPath: 'id' });
          store.createIndex('timestamp', 'timestamp');
          console.log(`Object store '${RECORDING_STORE_NAME}' created.`);
        }
        // Handle other version upgrades here if needed
      },
    });
  }
  return dbPromise;
}

export const localDbService = {
  async saveRecording(id: string, blob: Blob, name?: string, meta?: { key?: string; bpm?: number }): Promise<string> {
    const db = await getDb();
    const recordingData = {
      id,
      blob,
      timestamp: Date.now(),
      name: name || `recording-${id}`,
      meta: meta || { key: 'C', bpm: 120 } // Default meta
    };
    await db.put(RECORDING_STORE_NAME, recordingData);
    console.log(`Recording ${id} saved to IndexedDB.`);
    return id;
  },

  async getRecording(id: string): Promise<{
    id: string;
    blob: Blob;
    timestamp: number;
    name?: string;
    meta?: { key?: string; bpm?: number };
  } | undefined> {
    const db = await getDb();
    const recording = await db.get(RECORDING_STORE_NAME, id);
    if (recording) {
      console.log(`Recording ${id} retrieved from IndexedDB.`);
    }
    return recording;
  },

  async getAllRecordings(): Promise<Array<{
    id: string;
    blob: Blob;
    timestamp: number;
    name?: string;
    meta?: { key?: string; bpm?: number };
  }>> {
    const db = await getDb();
    const recordings = await db.getAllFromIndex(RECORDING_STORE_NAME, 'timestamp');
    console.log('All recordings retrieved from IndexedDB, sorted by timestamp desc:', recordings.reverse());
    return recordings.reverse(); // Return newest first
  },

  async deleteRecording(id: string): Promise<void> {
    const db = await getDb();
    await db.delete(RECORDING_STORE_NAME, id);
    console.log(`Recording ${id} deleted from IndexedDB.`);
  }

  async clearAllRecordings(): Promise<void> {
    const db = await getDb();
    await db.clear(RECORDING_STORE_NAME);
    console.log('All recordings cleared from IndexedDB.');
  }
};

// Initialize DB connection on load
getDb().then(() => {
  console.log('Hum2SongDB initialized successfully.');
}).catch(error => {
  console.error('Failed to initialize Hum2SongDB:', error);
});