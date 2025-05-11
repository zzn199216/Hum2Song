import { defineStore } from 'pinia'
// 修改导入语句，明确使用 .js 版本
import { localDbService } from '@/services/localDbService.js'
import { v4 as uuidv4 } from 'uuid';
import { ref, computed } from 'vue'

export const useRecordingStore = defineStore('recording', () => {
  const isRecording = ref(false)
  const audioBlob = ref<Blob | null>(null)
  const audioUrl = ref<string | null>(null)
  const currentRecordingId = ref<string | null>(null) // To store the ID of the current recording in IndexedDB
  const recordingTime = ref(0)
  const recordingInterval = ref<number | null>(null)
  
  const hasRecording = computed(() => audioBlob.value !== null)

  function startRecording() {
    isRecording.value = true
    recordingTime.value = 0
    
    // 开始计时
    recordingInterval.value = window.setInterval(() => {
      recordingTime.value += 0.1
    }, 100)
  }

  async function stopRecording(blob: Blob) {
    isRecording.value = false
    
    // 清除计时器
    if (recordingInterval.value) {
      clearInterval(recordingInterval.value)
      recordingInterval.value = null
    }
    
    // 保存录音数据
    audioBlob.value = blob
    const newId = uuidv4(); // Generate a unique ID for the recording
    currentRecordingId.value = newId;

    try {
      await localDbService.saveRecording(newId, blob, `recording-${newId}`);
      console.log(`Recording ${newId} saved to local DB.`);
    } catch (error) {
      console.error('Failed to save recording to local DB:', error);
      // Handle error appropriately, e.g., notify user
    }
    
    // 如果之前有URL，先释放
    if (audioUrl.value) {
      URL.revokeObjectURL(audioUrl.value)
    }
    
    // 创建新的URL用于即时预览
    audioUrl.value = URL.createObjectURL(blob)
  }

  // The original stopRecording logic is replaced by the async version above
  /*
  function stopRecording(blob: Blob) {
    isRecording.value = false
    
    // 清除计时器
    if (recordingInterval.value) {
      clearInterval(recordingInterval.value)
      recordingInterval.value = null
    }
    
    // 保存录音数据
    audioBlob.value = blob
    
    // 如果之前有URL，先释放
    if (audioUrl.value) {
      URL.revokeObjectURL(audioUrl.value)
    }
    
    // 创建新的URL
    // audioUrl.value = URL.createObjectURL(blob) // This is now handled in the async version
  }
  */

  async function clearRecording() {
    if (audioUrl.value) {
      URL.revokeObjectURL(audioUrl.value)
    }
    audioBlob.value = null
    audioUrl.value = null
    recordingTime.value = 0

    if (currentRecordingId.value) {
      try {
        await localDbService.deleteRecording(currentRecordingId.value);
        console.log(`Recording ${currentRecordingId.value} deleted from local DB.`);
        currentRecordingId.value = null;
      } catch (error) {
        console.error('Failed to delete recording from local DB:', error);
        // Handle error appropriately
      }
    }
  }

  // The original clearRecording logic is replaced by the async version above
  /*
  async function clearRecording() {
    if (audioUrl.value) {
      URL.revokeObjectURL(audioUrl.value)
    }
    audioBlob.value = null
    audioUrl.value = null
    recordingTime.value = 0

    if (currentRecordingId.value) {
      try {
        await localDbService.deleteRecording(currentRecordingId.value);
        console.log(`Recording ${currentRecordingId.value} deleted from local DB.`);
        currentRecordingId.value = null;
      } catch (error) {
        console.error('Failed to delete recording from local DB:', error);
        // Handle error appropriately
      }
    }
  }
  */

  return { 
    isRecording, 
    audioBlob, 
    audioUrl, 
    recordingTime,
    hasRecording,
    currentRecordingId,
    startRecording, 
    stopRecording, 
    clearRecording
  }
})
