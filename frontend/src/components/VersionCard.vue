<template>
  <div class="version-card" :class="{ 'selected': version.selected }" style="width: 100%; box-sizing: border-box;">
    <div class="header">
      <div class="mode-badge" :class="version.mode">
        {{ modeName }}
      </div>
      <div class="score">
        乐理分数: {{ formatScore(version.score) }}
      </div>
    </div>
    
    <div class="midi-visualization" ref="pianoRollRef">
      <!-- 钢琴卷帘视图将在这里渲染 -->
      <div v-if="isLoading" class="loading-midi">
        加载MIDI数据...
      </div>
      <div v-else-if="!currentMidiData || !currentMidiData.tracks || currentMidiData.tracks.length === 0" class="no-midi-data">
        暂无MIDI数据
      </div>
      <!-- 钢琴卷帘视图容器 -->
      <div v-else class="piano-roll-container" ref="pianoRollContainerRef">
        <!-- 音符可视化将在这里渲染 -->
      </div>
    </div>
    
    <div class="controls">
      <button @click="togglePlay" class="play-button">
        {{ isPlaying ? '暂停' : '播放' }}
      </button>
      
      <button @click="selectVersion" class="select-button" :disabled="version.selected">
        {{ version.selected ? '已选择' : '选择此版本' }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { useSegmentsStore } from '@/stores/segments'
import type { Version } from '@/types'
import * as Tone from 'tone'
import { Midi } from '@tonejs/midi'

const props = defineProps<{
  version: Version
}>()

const segmentsStore = useSegmentsStore()
const isPlaying = ref(false)
const synth = ref<Tone.PolySynth | null>(null)
const currentMidiData = ref<any>(null)
const pianoRollRef = ref<HTMLElement | null>(null)
const pianoRollContainerRef = ref<HTMLElement | null>(null)
const isLoading = ref(true)

const modeName = computed(() => {
  const modeMap: Record<string, string> = {
    'follow': '跟随模式',
    'imagine': '想象模式',
    'hybrid': '混合模式'
  }
  return modeMap[props.version.mode] || props.version.mode
})

function formatScore(score: number): string {
  return (score * 100).toFixed(0) + '%'
}

// 加载MIDI数据并渲染钢琴卷帘视图
async function loadMidiData() {
  isLoading.value = true
  try {
    console.log('开始加载MIDI数据，URL:', props.version.midiUrl)
    
    // 获取MIDI文件
    const response = await fetch(props.version.midiUrl)
    if (!response.ok) {
      throw new Error(`无法获取MIDI文件: ${response.status} ${response.statusText}`)
    }
    
    // 获取MIDI文件的ArrayBuffer数据
    const arrayBuffer = await response.arrayBuffer()
    console.log('成功获取MIDI文件数据，大小:', arrayBuffer.byteLength, '字节')
    
    // 使用@tonejs/midi解析MIDI数据
    try {
      const midi = new Midi(arrayBuffer)
      console.log('MIDI解析成功:', midi)
      console.log('MIDI包含音轨数量:', midi.tracks.length)
      midi.tracks.forEach((track, index) => {
        console.log(`音轨 ${index + 1} 包含音符数量:`, track.notes ? track.notes.length : 0)
      })
      
      currentMidiData.value = midi
    } catch (parseError) {
      console.error('MIDI解析失败:', parseError)
      throw parseError
    }
    
    // 等待下一个tick，确保DOM已更新
    await nextTick()
    console.log('DOM已更新，准备渲染钢琴卷帘视图')
    
    // 渲染钢琴卷帘视图
    renderPianoRoll()
  } catch (error) {
    console.error('加载MIDI数据失败:', error)
    currentMidiData.value = null
  } finally {
    isLoading.value = false
  }
}

// 渲染钢琴卷帘视图
function renderPianoRoll() {
  console.log('开始渲染钢琴卷帘视图', currentMidiData.value)
  if (!currentMidiData.value) {
    console.error('缺少MIDI数据')
    return
  }
  
  // 使用直接引用获取钢琴卷帘容器
  const container = pianoRollContainerRef.value
  if (!container) {
    console.error('找不到钢琴卷帘容器元素')
    return
  }
  
  console.log('找到钢琴卷帘容器', container)
  container.innerHTML = ''
  
  // 检查MIDI数据中的音符
  let allNotes: any[] = []
  try {
    currentMidiData.value.tracks.forEach((track: any) => {
      console.log('处理音轨:', track)
      if (track.notes && track.notes.length > 0) {
        console.log(`音轨包含 ${track.notes.length} 个音符`)
        track.notes.forEach((note: any) => {
          allNotes.push(note)
        })
      }
    })
    console.log('总共找到音符数量:', allNotes.length)
  } catch (error) {
    console.error('处理MIDI音轨时出错:', error)
  }
  
  // 设置画布尺寸
  const width = container.clientWidth || (pianoRollRef.value ? pianoRollRef.value.clientWidth : 300)
  const height = 120
  
  // 创建SVG元素
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('width', width.toString())
  svg.setAttribute('height', height.toString())
  svg.style.display = 'block'
  
  // 使用上面已经定义的allNotes变量
  // 清空之前收集的音符
  allNotes.length = 0
  currentMidiData.value.tracks.forEach((track: any) => {
    track.notes.forEach((note: any) => {
      allNotes.push(note)
    })
  })
  
  // 如果没有音符，显示提示信息
  if (allNotes.length === 0) {
    const textElement = document.createElementNS('http://www.w3.org/2000/svg', 'text')
    textElement.setAttribute('x', (width / 2).toString())
    textElement.setAttribute('y', (height / 2).toString())
    textElement.setAttribute('text-anchor', 'middle')
    textElement.setAttribute('fill', '#666')
    textElement.textContent = '没有MIDI数据'
    svg.appendChild(textElement)
    container.appendChild(svg)
    return
  }
  
  // 计算时间和音高范围
  const minMidi = Math.min(...allNotes.map((n: any) => n.midi)) - 2
  const maxMidi = Math.max(...allNotes.map((n: any) => n.midi)) + 2
  const midiRange = maxMidi - minMidi
  const duration = currentMidiData.value.duration
  
  // 添加背景网格
  const gridGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g')
  gridGroup.setAttribute('class', 'grid')
  
  // 水平线（音高线）
  const noteLines = 12 // 一个八度有12个半音
  const octaves = Math.ceil(midiRange / noteLines)
  
  for (let i = 0; i <= octaves * noteLines; i++) {
    const y = height - (i / (octaves * noteLines)) * height
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line')
    line.setAttribute('x1', '0')
    line.setAttribute('y1', y.toString())
    line.setAttribute('x2', width.toString())
    line.setAttribute('y2', y.toString())
    line.setAttribute('stroke', i % noteLines === 0 ? '#ddd' : '#f0f0f0')
    line.setAttribute('stroke-width', i % noteLines === 0 ? '0.5' : '0.3')
    gridGroup.appendChild(line)
  }
  
  // 垂直线（时间线）
  const beatCount = Math.ceil(duration * 2) // 每半拍一条线
  for (let i = 0; i <= beatCount; i++) {
    const x = (i / beatCount) * width
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line')
    line.setAttribute('x1', x.toString())
    line.setAttribute('y1', '0')
    line.setAttribute('x2', x.toString())
    line.setAttribute('y2', height.toString())
    line.setAttribute('stroke', i % 2 === 0 ? '#ddd' : '#f0f0f0')
    line.setAttribute('stroke-width', i % 2 === 0 ? '0.5' : '0.3')
    gridGroup.appendChild(line)
  }
  
  svg.appendChild(gridGroup)
  
  // 创建音符组
  const notesGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g')
  notesGroup.setAttribute('class', 'notes')
  
  // 绘制音符
  allNotes.forEach((note: any) => {
    const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
    
    // 计算位置和大小
    const x = (note.time / duration) * width
    const noteWidth = (note.duration / duration) * width
    const y = height - ((note.midi - minMidi) / midiRange) * height
    const noteHeight = Math.max(height / midiRange, 8) // 确保音符高度至少为8px
    
    // 设置矩形属性
    rect.setAttribute('x', x.toString())
    rect.setAttribute('y', (y - noteHeight/2).toString()) // 居中显示
    rect.setAttribute('width', Math.max(noteWidth, 3).toString()) // 确保宽度至少为3px
    rect.setAttribute('height', noteHeight.toString())
    rect.setAttribute('rx', '2') // 圆角
    rect.setAttribute('ry', '2')
    
    // 根据音符力度设置颜色深浅
    const hue = 120 // 绿色色调
    const saturation = 70 + Math.floor(note.velocity * 30) // 根据力度调整饱和度
    const lightness = 50 - Math.floor(note.velocity * 20) // 根据力度调整亮度
    rect.setAttribute('fill', `hsl(${hue}, ${saturation}%, ${lightness}%)`)
    rect.setAttribute('opacity', '0.9')
    
    notesGroup.appendChild(rect)
  })
  
  svg.appendChild(notesGroup)
  container.appendChild(svg)
}

async function togglePlay() {
  if (isPlaying.value) {
    // 停止播放
    Tone.Transport.stop()
    isPlaying.value = false
    return
  }
  
  try {
    // 初始化合成器
    if (!synth.value) {
      synth.value = new Tone.PolySynth(Tone.Synth).toDestination()
    }
    
    // 启动音频上下文
    await Tone.start()
    
    // 如果还没有加载MIDI数据，先加载
    if (!currentMidiData.value) {
      await loadMidiData()
    }
    
    // 设置BPM
    if (currentMidiData.value.header && currentMidiData.value.header.tempos && currentMidiData.value.header.tempos.length > 0) {
      Tone.Transport.bpm.value = currentMidiData.value.header.tempos[0].bpm
    } else {
      Tone.Transport.bpm.value = 120 // 默认BPM
    }
    
    // 清除之前的所有事件
    Tone.Transport.cancel()
    
    // 为每个音符创建播放事件
    currentMidiData.value.tracks.forEach((track: any) => {
      track.notes.forEach((note: any) => {
        Tone.Transport.schedule(time => {
          synth.value?.triggerAttackRelease(
            note.name,
            note.duration,
            time,
            note.velocity
          )
        }, note.time)
      })
    })
    
    // 重置播放位置并开始播放
    Tone.Transport.seconds = 0
    Tone.Transport.start()
    isPlaying.value = true
  } catch (error) {
    console.error('播放MIDI失败:', error)
  }
}

async function selectVersion() {
  if (props.version.selected) return
  
  try {
    await segmentsStore.selectVersion(props.version.versionId)
  } catch (error) {
    console.error('选择版本失败:', error)
  }
}

// 组件挂载后加载MIDI数据
onMounted(() => {
  loadMidiData()
})

// 监听窗口大小变化，重新渲染钢琴卷帘视图
watch(() => currentMidiData.value, (newVal) => {
  if (newVal) {
    renderPianoRoll()
  }
})

</script>

<style scoped>
.version-card {
  width: 100%;
  box-sizing: border-box;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  padding: 16px;
  transition: all 0.3s;
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.midi-visualization {
  width: 100%;
  height: 120px;
  background-color: #f9f9f9;
  border-radius: 4px;
  overflow: hidden;
  position: relative;
}

.loading-midi, .no-midi-data {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  color: #666;
  font-size: 14px;
}

.piano-roll-container {
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.version-card.selected {
  border: 2px solid #4CAF50;
  box-shadow: 0 4px 12px rgba(76, 175, 80, 0.2);
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.mode-badge {
  padding: 4px 10px;
  border-radius: 16px;
  font-size: 12px;
  font-weight: bold;
  color: white;
}

.mode-badge.follow {
  background-color: #2196F3;
}

.mode-badge.imagine {
  background-color: #9C27B0;
}

.mode-badge.hybrid {
  background-color: #FF9800;
}

.score {
  font-size: 14px;
  color: #555;
}

.controls {
  display: flex;
  gap: 10px;
}

.play-button, .select-button {
  flex: 1;
  padding: 8px 12px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.play-button {
  background-color: #f5f5f5;
  color: #333;
}

.select-button {
  background-color: #4CAF50;
  color: white;
}

.select-button:disabled {
  background-color: #A5D6A7;
  cursor: default;
}
</style>
