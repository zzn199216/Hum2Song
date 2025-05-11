<template>
  <div class="recording-panel">
    <div class="controls">
      <button 
        class="record-button" 
        :class="{ 'recording': isRecording }"
        @click="toggleRecording"
      >
        {{ isRecording ? '停止录音' : '开始录音' }}
      </button>
      
      <div v-if="recordingTime > 0" class="timer">
        {{ formattedTime }}
      </div>
    </div>
    
    <div class="visualization">
      <div class="visualization-header">
        <span>录音波形</span>
        <div class="visualization-status" :class="{ 'active': isRecording || hasRecording }">
          {{ isRecording ? '正在录制...' : hasRecording ? '录音已完成' : '等待录音' }}
        </div>
      </div>
      <!-- 分离实时波形和回放波形容器 -->
      <div id="live-waveform" ref="liveWaveformRef" v-show="isRecording"></div>
      <div id="waveform" ref="waveformRef" v-show="!isRecording && hasRecording"></div>
    </div>
    
    <div v-if="hasRecording" class="actions">
      <button @click="saveRecording" class="save-button">保存录音</button>
      <button @click="clearRecording" class="clear-button">清除录音</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { useRecordingStore } from '@/stores/recording'
import { useSegmentsStore } from '@/stores/segments'
import { useUserStore } from '@/stores/user'
import { useRouter } from 'vue-router'
import WaveSurfer from 'wavesurfer.js'
import { useNotification } from '@/composables/useNotification'

const recordingStore = useRecordingStore()
const segmentsStore = useSegmentsStore()
const userStore = useUserStore()
const router = useRouter()
const { showNotification } = useNotification()

// 录音相关
const mediaRecorder = ref<MediaRecorder | null>(null)
const audioChunks = ref<BlobPart[]>([])
const isRecording = computed(() => recordingStore.isRecording)
const hasRecording = computed(() => recordingStore.hasRecording)
const recordingTime = computed(() => recordingStore.recordingTime)

// 波形显示相关
const waveformRef = ref<HTMLElement | null>(null)
const liveWaveformRef = ref<HTMLElement | null>(null)
const wavesurfer = ref<WaveSurfer | null>(null)
const analyser = ref<AnalyserNode | null>(null)
const dataArray = ref<Uint8Array | null>(null)
const animationId = ref<number | null>(null)

// 格式化时间显示
const formattedTime = computed(() => {
  const minutes = Math.floor(recordingTime.value / 60)
  const seconds = Math.floor(recordingTime.value % 60)
  const tenths = Math.floor((recordingTime.value * 10) % 10)
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${tenths}`
})

// 初始化
onMounted(async () => {
  try {
    // 初始化WaveSurfer
    if (waveformRef.value) {
      wavesurfer.value = WaveSurfer.create({
        container: waveformRef.value,
        waveColor: '#4caf50',
        progressColor: '#1e88e5',
        cursorColor: '#999',
        height: 80,
        responsive: true,
        normalize: true,
        barWidth: 2,
        barGap: 1,
        // 禁用 Web Worker 以避免 CSP 问题
        backend: 'MediaElement'
      })
      
      console.log('WaveSurfer初始化成功')
    }
    
    // 请求麦克风权限
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    console.log('麦克风权限获取成功')
    
    // 设置MediaRecorder
    mediaRecorder.value = new MediaRecorder(stream)
    
    // 设置音频分析器
    setupAudioAnalyser(stream)
    
    // 录音完成事件
    mediaRecorder.value.addEventListener('dataavailable', (event) => {
      if (event.data.size > 0) {
        audioChunks.value.push(event.data)
      }
    })
    
    // 录音停止事件
    mediaRecorder.value.addEventListener('stop', async () => {
      const audioBlob = new Blob(audioChunks.value, { type: 'audio/wav' })
      await recordingStore.stopRecording(audioBlob)
      
      // 显示录音波形
      if (wavesurfer.value && recordingStore.audioUrl) {
        try {
          wavesurfer.value.load(recordingStore.audioUrl)
          console.log('录音波形加载成功')
        } catch (error) {
          console.error('加载录音波形失败:', error)
        }
      }
    })
    
    // 如果已经有录音，加载波形
    if (recordingStore.audioUrl && wavesurfer.value) {
      wavesurfer.value.load(recordingStore.audioUrl)
    }
  } catch (error) {
    console.error('初始化录音功能失败:', error)
    showNotification('无法访问麦克风，请检查权限设置', 'error')
  }
})

// 监听录音状态变化
watch(() => recordingStore.audioUrl, (newUrl) => {
  if (newUrl && wavesurfer.value) {
    wavesurfer.value.load(newUrl)
  }
})

// 设置音频分析器
function setupAudioAnalyser(stream: MediaStream) {
  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
    const source = audioContext.createMediaStreamSource(stream)
    analyser.value = audioContext.createAnalyser()
    
    analyser.value.fftSize = 2048
    const bufferLength = analyser.value.frequencyBinCount
    dataArray.value = new Uint8Array(bufferLength)
    
    source.connect(analyser.value)
    // 不连接到destination，避免回声
    // analyser.value.connect(audioContext.destination)
    
    console.log('音频分析器设置成功')
    
    // 预先创建Canvas元素
    if (liveWaveformRef.value) {
      const canvas = document.createElement('canvas')
      canvas.width = liveWaveformRef.value.clientWidth || 300
      canvas.height = liveWaveformRef.value.clientHeight || 80
      canvas.style.width = '100%'
      canvas.style.height = '100%'
      liveWaveformRef.value.innerHTML = ''
      liveWaveformRef.value.appendChild(canvas)
    }
  } catch (error) {
    console.error('设置音频分析器失败:', error)
    showNotification('实时波形分析器初始化失败', 'error')
  }
}

// 绘制波形
// 绘制波形
function drawWaveform() {
  if (!analyser.value || !dataArray.value || !liveWaveformRef.value || !isRecording.value) {
    console.error('绘制波形所需的组件不完整', {
      analyser: !!analyser.value,
      dataArray: !!dataArray.value,
      liveWaveformRef: !!liveWaveformRef.value,
      isRecording: isRecording.value
    })
    return
  }
  
  // 获取Canvas元素
  const canvas = liveWaveformRef.value.querySelector('canvas')
  if (!canvas) {
    console.error('找不到Canvas元素')
    return
  }
  
  const canvasCtx = canvas.getContext('2d')
  if (!canvasCtx) {
    console.error('无法获取Canvas上下文')
    return
  }
  
  const width = canvas.width
  const height = canvas.height
  
  // 使用requestAnimationFrame而不是setTimeout/setInterval
  function draw() {
    if (!analyser.value || !dataArray.value || !canvasCtx || !isRecording.value) {
      if (animationId.value) {
        cancelAnimationFrame(animationId.value)
        animationId.value = null
      }
      return
    }
    
    animationId.value = requestAnimationFrame(draw)
    
    analyser.value.getByteTimeDomainData(dataArray.value)
    
    canvasCtx.fillStyle = 'rgb(255, 255, 255)'
    canvasCtx.fillRect(0, 0, width, height)
    
    canvasCtx.lineWidth = 2
    canvasCtx.strokeStyle = 'rgb(76, 175, 80)'
    canvasCtx.beginPath()
    
    const sliceWidth = width / dataArray.value.length
    let x = 0
    
    for (let i = 0; i < dataArray.value.length; i++) {
      const v = dataArray.value[i] / 128.0
      const y = v * height / 2
      
      if (i === 0) {
        canvasCtx.moveTo(x, y)
      } else {
        canvasCtx.lineTo(x, y)
      }
      
      x += sliceWidth
    }
    
    canvasCtx.lineTo(width, height / 2)
    canvasCtx.stroke()
  }
  
  // 开始绘制
  console.log('开始绘制波形')
  draw()
}

// 切换录音状态
function toggleRecording() {
  if (isRecording.value) {
    // 停止录音
    if (mediaRecorder.value && mediaRecorder.value.state === 'recording') {
      mediaRecorder.value.stop()
    }
    recordingStore.isRecording = false
    
    // 停止波形动画
    if (animationId.value) {
      cancelAnimationFrame(animationId.value)
      animationId.value = null
    }
    
    console.log('停止录音和波形绘制')
  } else {
    // 开始录音
    if (mediaRecorder.value && mediaRecorder.value.state !== 'recording') {
      audioChunks.value = []
      mediaRecorder.value.start()
      recordingStore.startRecording()
      
      // 开始绘制波形
      console.log('开始录音，准备绘制波形')
      drawWaveform()
    }
  }
}

// 保存录音
async function saveRecording() {
  if (!recordingStore.audioBlob || !recordingStore.currentRecordingId) {
    console.warn('没有有效的录音数据可供保存')
    showNotification('没有有效的录音数据可供保存', 'error')
    return
  }

  // 录音已通过recordingStore.stopRecording保存到IndexedDB
  console.log(`录音 ${recordingStore.currentRecordingId} 已保存在本地`)
  
  // 显示成功通知
  showNotification('录音已保存在本地！', 'success')
  
  if (!recordingStore.audioBlob) return

  try {
    // 1. 创建段落 - 确保传递正确的参数格式
    const segment = await segmentsStore.createSegment(userStore.userId, {
      key: 'C', // 默认值
      bpm: 120  // 默认值
    })
    
    // 2. 上传录音 - 确保正确处理Blob数据
    if (segment && segment.segmentId) {
      await segmentsStore.uploadRecording(segment.segmentId, recordingStore.audioBlob)
      
      // 3. 导航到段落页面
      router.push({ name: 'segment', params: { segmentId: segment.segmentId } })
    } else {
      throw new Error('创建段落失败，未返回有效的segmentId')
    }
  } catch (error) {
    console.error('保存录音失败:', error)
    showNotification('保存录音失败，请重试', 'error')
  }
}

// 清除录音
function clearRecording() {
  recordingStore.clearRecording()
  if (wavesurfer.value) {
    wavesurfer.value.empty()
  }
  
  showNotification('录音已清除', 'info')
}

// 组件销毁前清理资源
onBeforeUnmount(() => {
  // 清理资源
  if (mediaRecorder.value && mediaRecorder.value.state === 'recording') {
    mediaRecorder.value.stop()
  }
  
  // 清理WaveSurfer
  if (wavesurfer.value) {
    try {
      // 使用destroy方法而不是unAll
      wavesurfer.value.destroy()
    } catch (error) {
      console.error('清理WaveSurfer资源失败:', error)
    }
  }
  
  // 停止动画
  if (animationId.value) {
    cancelAnimationFrame(animationId.value)
    animationId.value = null
  }
})
</script>

<style scoped>
.recording-panel {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 20px;
  background-color: #f5f5f5;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.controls {
  display: flex;
  align-items: center;
  gap: 20px;
}

.record-button {
  background-color: #4caf50;
  color: white;
  border: none;
  border-radius: 50px;
  padding: 12px 24px;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.3s;
}

.record-button.recording {
  background-color: #f44336;
  animation: pulse 1.5s infinite;
}

.timer {
  font-size: 24px;
  font-weight: bold;
  color: #333;
}

.visualization {
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  padding: 10px;
  background-color: white;
}

.visualization-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  font-weight: bold;
  color: #333;
}

.visualization-status {
  font-size: 12px;
  padding: 4px 8px;
  border-radius: 12px;
  background-color: #e0e0e0;
  color: #666;
}

.visualization-status.active {
  background-color: #4caf50;
  color: white;
}

#waveform, #live-waveform {
  width: 100%;
  height: 80px;
  background-color: white;
  border-radius: 4px;
  padding: 10px;
}

.actions {
  display: flex;
  gap: 10px;
}

.save-button, .clear-button {
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
}

.save-button {
  background-color: #2196f3;
  color: white;
}

.clear-button {
  background-color: #f5f5f5;
  color: #333;
  border: 1px solid #ddd;
}

/* 删除或修改可能有问题的动画 */
@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(244, 67, 54, 0.4);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(244, 67, 54, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(244, 67, 54, 0);
  }
}
</style>