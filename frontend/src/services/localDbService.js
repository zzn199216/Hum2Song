// IndexedDB 数据库操作服务
const DB_NAME = 'hum2song_db';
const DB_VERSION = 1;
const RECORDING_STORE_NAME = 'recordings';

/**
 * 打开数据库连接
 * @returns {Promise<IDBDatabase>}
 */
async function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    
    request.onerror = (event) => {
      reject('数据库打开失败: ' + event.target.errorCode);
    };
    
    request.onsuccess = (event) => {
      resolve(event.target.result);
    };
    
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      
      // 创建录音存储对象
      if (!db.objectStoreNames.contains(RECORDING_STORE_NAME)) {
        db.createObjectStore(RECORDING_STORE_NAME, { keyPath: 'id' });
        console.log('创建录音存储对象成功');
      }
    };
  });
}

/**
 * 保存录音到IndexedDB
 * @param {string} id 录音ID
 * @param {Blob} blob 录音数据
 * @param {string} name 录音名称
 * @param {Object} meta 元数据
 * @returns {Promise<void>}
 */
async function saveRecording(id, blob, name, meta = {}) {
  const db = await openDatabase();
  const tx = db.transaction(RECORDING_STORE_NAME, 'readwrite');
  const store = tx.objectStore(RECORDING_STORE_NAME);
  
  const recording = {
    id,
    blob,
    name,
    timestamp: Date.now(),
    meta
  };
  
  await store.put(recording);
  
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

/**
 * 获取指定ID的录音
 * @param {string} id 录音ID
 * @returns {Promise<Object>}
 */
async function getRecording(id) {
  const db = await openDatabase();
  const tx = db.transaction(RECORDING_STORE_NAME, 'readonly');
  const store = tx.objectStore(RECORDING_STORE_NAME);
  
  const request = store.get(id);
  
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/**
 * 获取所有录音
 * @returns {Promise<Array>}
 */
async function getAllRecordings() {
  const db = await openDatabase();
  const tx = db.transaction(RECORDING_STORE_NAME, 'readonly');
  const store = tx.objectStore(RECORDING_STORE_NAME);
  
  const request = store.getAll();
  
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/**
 * 删除指定ID的录音
 * @param {string} recordingId 录音ID
 * @returns {Promise<void>}
 */
async function deleteRecording(recordingId) {
  const db = await openDatabase();
  const tx = db.transaction(RECORDING_STORE_NAME, 'readwrite');
  const store = tx.objectStore(RECORDING_STORE_NAME);
  
  await store.delete(recordingId);
  
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

// 导出方法
export const localDbService = {
  saveRecording,
  getRecording,
  getAllRecordings,
  deleteRecording
};