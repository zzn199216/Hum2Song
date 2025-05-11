<template>
  <div class="piano-roll-container">
    <div class="piano-roll" ref="pianoRollRef"></div>
    <div class="controls">
      <button @click="playback.play()" :disabled="playback.isPlaying">
        播放
      </button>
      <button @click="playback.pause()" :disabled="!playback.isPlaying">
        暂停
      </button>
      <button @click="playback.stop()">
        停止
      </button>
      <div class="tempo-control">
        <label>BPM:</label>
        <input 
          type="number" 
          :value="playback.tempo" 
          @input="e => playback.updateTempo(parseInt((e.target as HTMLInputElement).value))" 
          min="60" 
          max="200"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch, computed } from 'vue'
import { usePlaybackStore } from '@/stores/playback'
import { midiService } from '@/services/midi'
import { useRoute } from 'vue-router'
import { useSegmentsStore } from '@/stores/segments'

const playback = usePlaybackStore()
const segmentsStore = useSegmentsStore()
const route = useRoute()
const pianoRollRef = ref<HTMLElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)
const ctx = ref<CanvasRenderingContext2D | null>(null)
const isLoading = ref(false)
const error = ref('')

// 钢琴卷帘视图配置
const config = {
  noteHeight: 10,      // 音符高度
  pixelsPerSecond: 100, // 每秒的像素数
  whiteKeyWidth: 20,    // 白键宽度
  blackKeyWidth: 12,    // 黑键宽度
  keyboardWidth: 80,    // 键盘宽度
  minNote: 21,          // 最低音符 (A0)
  maxNote: 108,         // 最高音符 (C8)
  gridColor: '#ddd',    // 网格颜色
  backgroundColor: '#fff', // 背景颜色
  playheadColor: '#f00'  // 播放头颜色
}

// 计算总音符数
const totalNotes = computed(() => config.maxNote - config.minNote + 1)

// 计算画布高度
const canvasHeight = computed(() => totalNotes.value * config.noteHeight)

onMounted(() => {
  // 初始化钢琴卷帘视图
  initPianoRoll()
  
  // 初始化合成器
  playback.initSynth()
  
  // 加载当前段落的MIDI数据（如果有）
  loadCurrentSegmentMidi()
  
  // 监听播放状态变化，更新播放头位置
  watch(() => playback.currentTime, () => {
    if (canvas.value && ctx.value) {
      drawPianoRoll()
    }
  })
})

onBeforeUnmount(() => {
  // 清理资源
  playback.stop()
})

async function loadCurrentSegmentMidi() {
  // 检查是否有选中的版本
  const segmentId = route.params.segmentId as string
  if (!segmentId) return
  
  try {
    isLoading.value = true
    error.value = ''
    
    // 获取段落数据
    const segment = await segmentsStore.fetchSegment(segmentId)
    
    // 查找选中的版本
    const selectedVersion = segmentsStore.selectedVersions[segmentId]
    
    if (selectedVersion && selectedVersion.midiUrl) {
      await loadMidi(selectedVersion.midiUrl)
    } else if (segment.versions.length > 0) {
      // 如果没有选中的版本，使用第一个版本
      await loadMidi(segment.versions[0].midiUrl)
    }
  } catch (err) {
    console.error('加载MIDI数据失败:', err)
    error.value = '加载MIDI数据失败'
  } finally {
    isLoading.value = false
  }
}

function initPianoRoll() {
  if (!pianoRollRef.value) return
  
  // 创建画布
  canvas.value = document.createElement('canvas')
  pianoRollRef.value.appendChild(canvas.value)
  
  // 设置画布大小
  canvas.value.width = pianoRollRef.value.clientWidth
  canvas.value.height = 300 // 初始高度，可以根据需要调整
  
  // 获取绘图上下文
  ctx.value = canvas.value.getContext('2d')
  
  if (!ctx.value) return
  
  // 绘制初始空白钢琴卷帘
  drawEmptyPianoRoll()
  
  // 添加窗口大小变化监听
  window.addEventListener('resize', handleResize)
}

function handleResize() {
  if (!canvas.value || !pianoRollRef.value) return
  
  canvas.value.width = pianoRollRef.value.clientWidth
  drawPianoRoll()
}

function drawEmptyPianoRoll() {
  if (!ctx.value || !canvas.value) return
  
  // 清空画布
  ctx.value.fillStyle = config.backgroundColor
  ctx.value.fillRect(0, 0, canvas.value.width, canvas.value.height)
  
  // 绘制键盘
  drawKeyboard()
  
  // 绘制网格
  drawGrid()
}

function drawKeyboard() {
  if (!ctx.value || !canvas.value) return
  
  const keyboardWidth = config.keyboardWidth
  
  // 绘制白键和黑键
  for (let i = config.minNote; i <= config.maxNote; i++) {
    const noteIndex = i - config.minNote
    const y = canvas.value.height - (noteIndex + 1) * config.noteHeight
    
    // 确定是白键还是黑键 (C, D, E, F, G, A, B)
    const noteType = [0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0][i % 12]
    
    if (noteType === 0) { // 白键
      ctx.value.fillStyle = '#fff'
      ctx.value.fillRect(0, y, keyboardWidth, config.noteHeight)
      ctx.value.strokeStyle = '#ddd'
      ctx.value.strokeRect(0, y, keyboardWidth, config.noteHeight)
    } else { // 黑键
      ctx.value.fillStyle = '#333'
      ctx.value.fillRect(0, y, keyboardWidth * 0.6, config.noteHeight)
    }
  }
}

function drawGrid() {
  if (!ctx.value || !canvas.value) return
  
  const width = canvas.value.width
  const height = canvas.value.height
  
  ctx.value.strokeStyle = config.gridColor
  ctx.value.lineWidth = 0.5
  
  // 绘制水平线（音符分隔线）
  for (let i = 0; i <= totalNotes.value; i++) {
    const y = i * config.noteHeight
    ctx.value.beginPath()
    ctx.value.moveTo(config.keyboardWidth, y)
    ctx.value.lineTo(width, y)
    ctx.value.stroke()
  }
  
  // 绘制垂直线（时间分隔线，每秒一条）
  const secondsVisible = (width - config.keyboardWidth) / config.pixelsPerSecond
  for (let i = 0; i <= secondsVisible; i++) {
    const x = config.keyboardWidth + i * config.pixelsPerSecond
    ctx.value.beginPath()
    ctx.value.moveTo(x, 0)
    ctx.value.lineTo(x, height)
    ctx.value.stroke()
  }
}

// 绘制音符
function drawNotes(midiData: any) {
  if (!ctx.value || !canvas.value) return
  
  const notes = midiData.notes
  
  // 为不同音高定义不同颜色
  const noteColors = [
    { fill: '#4CAF50', stroke: '#388E3C' }, // 绿色 (C)
    { fill: '#8BC34A', stroke: '#689F38' }, // 浅绿色 (C#)
    { fill: '#2196F3', stroke: '#1976D2' }, // 蓝色 (D)
    { fill: '#03A9F4', stroke: '#0288D1' }, // 浅蓝色 (D#)
    { fill: '#9C27B0', stroke: '#7B1FA2' }, // 紫色 (E)
    { fill: '#673AB7', stroke: '#512DA8' }, // 深紫色 (F)
    { fill: '#3F51B5', stroke: '#303F9F' }, // 靛蓝色 (F#)
    { fill: '#FF9800', stroke: '#F57C00' }, // 橙色 (G)
    { fill: '#FF5722', stroke: '#E64A19' }, // 深橙色 (G#)
    { fill: '#F44336', stroke: '#D32F2F' }, // 红色 (A)
    { fill: '#E91E63', stroke: '#C2185B' }, // 粉色 (A#)
    { fill: '#009688', stroke: '#00796B' }  // 青色 (B)
  ];
  
  notes.forEach((note: any) => {
    const noteIndex = note.note - config.minNote
    const y = canvas.value!.height - (noteIndex + 1) * config.noteHeight
    const x = config.keyboardWidth + note.time * config.pixelsPerSecond
    const width = Math.max(note.duration * config.pixelsPerSecond, 3) // 确保宽度至少为3像素
    
    // 根据音符的音高选择颜色
    const colorIndex = note.note % 12 // 12个音符一个循环
    const noteColor = noteColors[colorIndex]
    
    // 绘制音符矩形
    ctx.value!.fillStyle = noteColor.fill
    ctx.value!.fillRect(x, y, width, config.noteHeight)
    
    // 绘制音符边框
    ctx.value!.strokeStyle = noteColor.stroke
    ctx.value!.strokeRect(x, y, width, config.noteHeight)
    
    // 添加音符名称提示（仅当宽度足够时）
    if (width > 20) {
      ctx.value!.fillStyle = '#fff'
      ctx.value!.font = '8px Arial'
      ctx.value!.fillText(midiService.getNoteNameFromNumber(note.note), x + 2, y + config.noteHeight - 2)
    }
  })
}

// 绘制播放头
function drawPlayhead() {
  if (!ctx.value || !canvas.value) return
  
  const x = config.keyboardWidth + playback.currentTime * config.pixelsPerSecond
  
  // 绘制播放头线
  ctx.value.strokeStyle = config.playheadColor
  ctx.value.lineWidth = 2
  ctx.value.beginPath()
  ctx.value.moveTo(x, 0)
  ctx.value.lineTo(x, canvas.value.height)
  ctx.value.stroke()
  
  // 添加播放头顶部指示器
  ctx.value.fillStyle = config.playheadColor
  ctx.value.beginPath()
  ctx.value.moveTo(x - 5, 0)
  ctx.value.lineTo(x + 5, 0)
  ctx.value.lineTo(x, 10)
  ctx.value.closePath()
  ctx.value.fill()
  
  // 显示当前时间
  ctx.value.fillStyle = '#333'
  ctx.value.font = '10px Arial'
  ctx.value.fillText(
    `${playback.currentTime.toFixed(1)}s`, 
    x + 8, 
    15
  )
}

// 绘制整个钢琴卷帘
function drawPianoRoll() {
  if (!ctx.value || !canvas.value) return
  
  // 清空画布
  ctx.value.clearRect(0, 0, canvas.value.width, canvas.value.height)
  
  // 绘制背景
  drawEmptyPianoRoll()
  
  // 如果有MIDI数据，绘制音符
  if (playback.currentMidiData) {
    drawNotes(playback.currentMidiData)
  }
  
  // 绘制播放头
  if (playback.isPlaying) {
    drawPlayhead()
  }
}

// 加载MIDI数据
async function loadMidi(midiUrl: string) {
  try {
    isLoading.value = true
    
    // 解析MIDI文件
    const midi = await midiService.parseMidiUrl(midiUrl)
    
    // 转换为钢琴卷帘数据格式
    const rollData = midiService.convertMidiToRollData(midi)
    
    // 更新播放器的MIDI数据
    playback.loadMidiData(rollData)
    
    // 更新播放器的速度
    playback.updateTempo(rollData.bpm)
    
    // 重绘钢琴卷帘
    drawPianoRoll()
    
    return rollData
  } catch (error) {
    console.error('加载MIDI文件失败:', error)
    throw error
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
.piano-roll-container {
  display: flex;
  flex-direction: column;
  gap: 15px;
  width: 100%;
  background-color: #f5f5f5;
  border-radius: 8px;
  padding: 15px;
}

.piano-roll {
  width: 100%;
  height: 300px;
  background-color: white;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.controls {
  display: flex;
  gap: 10px;
  align-items: center;
}

.controls button {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  background-color: #2196F3;
  color: white;
  cursor: pointer;
}

.controls button:disabled {
  background-color: #90CAF9;
  cursor: default;
}

.tempo-control {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-left: auto;
}

.tempo-control input {
  width: 60px;
  padding: 4px;
  border: 1px solid #ddd;
  border-radius: 4px;
}
</style>
