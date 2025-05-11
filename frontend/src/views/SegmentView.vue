<template>
  <main>
    <div v-if="isLoading" class="loading">
      <p>加载中...</p>
    </div>
    
    <div v-else-if="error" class="error">
      <p>{{ error }}</p>
      <button @click="loadSegmentData">重试</button>
    </div>
    
    <div v-else-if="segment" class="segment-container">
      <div class="left-column">
        <h1>Hum2Song</h1>
        <!-- 原始录音回放区域 -->
        <div class="original-recording">
          <h2>原始哼唱</h2>
          <div class="waveform-container">
            <div id="original-waveform" ref="originalWaveformRef"></div>
          </div>
          <div class="playback-controls">
            <button @click="toggleOriginalPlayback" class="play-button">
              {{ isOriginalPlaying ? '暂停' : '播放' }}
            </button>
          </div>
        </div>
      </div>
      <div class="right-column">
        <h1>段落详情</h1>
        <div class="segment-info">
          <div class="status-badge" :class="segment.status">
            {{ getStatusText(segment.status) }}
          </div>
          <div class="meta-info">
            调性: {{ segment.meta.key || 'C' }}, 
            BPM: {{ segment.meta.bpm || 120 }}
          </div>
        </div>
        <div v-if="segment.status === 'recording' || segment.status === 'processing'" class="waiting-state">
          <p v-if="segment.status === 'recording'">
            您的哼唱已录制完成，正在准备处理。
          </p>
          <p v-else>
            正在处理您的哼唱并生成伴奏，请稍候...
          </p>
          <button 
            v-if="segment.status === 'recording'" 
            @click="generateVersions('follow', 3)"
          >
            开始生成
          </button>
        </div>
        <div v-else-if="segment.versions.length === 0" class="no-versions">
          <p>尚未生成任何版本</p>
          <div class="generation-options">
            <h3>选择生成模式</h3>
            <div class="buttons">
              <button @click="generateVersions('follow', 3)">跟随模式</button>
              <button @click="generateVersions('imagine', 3)">想象模式</button>
              <button @click="generateVersions('hybrid', 3)">混合模式</button>
            </div>
          </div>
        </div>
        <div v-else class="versions-container">
          <h2>生成的版本</h2>
          <div class="versions-grid">
            <VersionCard 
              v-for="version in segment.versions" 
              :key="version.versionId"
              :version="version"
            />
          </div>
          <div class="generation-options">
            <h3>生成更多版本</h3>
            <div class="buttons">
              <button @click="generateVersions('follow', 1)">跟随模式</button>
              <button @click="generateVersions('imagine', 1)">想象模式</button>
              <button @click="generateVersions('hybrid', 1)">混合模式</button>
            </div>
          </div>
          <div v-if="hasSelectedVersion" class="navigation">
            <router-link 
              :to="{ name: 'playback' }" 
              class="next-button"
            >
              下一步：全曲回放
            </router-link>
          </div>
        </div>
      </div>
    </div>
    <div v-else class="not-found">
      <p>找不到请求的段落</p>
      <router-link :to="{ name: 'home' }">返回首页</router-link>
    </div>
  </main>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useSegmentsStore } from '@/stores/segments'
import { segmentService } from '@/services/api';
import { localDbService } from '@/services/localDbService';
import VersionCard from '@/components/VersionCard.vue'
import type { Segment } from '@/types'
import WaveSurfer from 'wavesurfer.js'

const route = useRoute()
const router = useRouter()
const segmentsStore = useSegmentsStore()

const isLoading = ref(true)
const segment = ref<Segment | null>(null);
const localRecordingBlobUrl = ref<string | null>(null); // For local recording blob URL
const isLocalSegment = ref(false);
const error = ref('')

// 原始录音回放相关
const originalWaveformRef = ref<HTMLElement | null>(null)
const originalWavesurfer = ref<WaveSurfer | null>(null)
const isOriginalPlaying = ref(false)

// 获取状态文本
function getStatusText(status: string): string {
  if (isLocalSegment.value && status === 'local_recording') {
    return '本地录音 (未上传)';
  }
  if (isLocalSegment.value && status === 'recording') {
    return '本地已保存';
  }
  const statusMap: Record<string, string> = {
    'recording': '录制完成',
    'processing': '处理中',
    'generated': '伴奏已生成',
    'error': '处理出错'
  }
  return statusMap[status] || status
}

// 加载段落或本地录音数据
async function loadSegmentData() {
  const segmentId = route.params.segmentId as string;
  const type = route.query.type as string;
  isLoading.value = true;
  error.value = '';
  segment.value = null;
  isLocalSegment.value = false;
  if (localRecordingBlobUrl.value) {
    URL.revokeObjectURL(localRecordingBlobUrl.value);
    localRecordingBlobUrl.value = null;
  }

  if (!segmentId) {
    error.value = '未提供段落ID';
    isLoading.value = false;
    return;
  }

  if (type === 'local') {
    isLocalSegment.value = true;
    try {
      const recording = await localDbService.getRecording(segmentId);
      if (recording) {
        segment.value = {
          segmentId: recording.id,
          meta: recording.meta || { key: 'C', bpm: 120 },
          versions: [],
          status: 'local_recording',
          originalRecordingUrl: URL.createObjectURL(recording.blob)
        }
        localRecordingBlobUrl.value = URL.createObjectURL(recording.blob);
        console.log('Loaded local recording:', segment.value, 'Blob URL:', localRecordingBlobUrl.value);
      } else {
        error.value = '找不到本地录音。';
      }
    } catch (e) {
      console.error('加载本地录音失败:', e);
      error.value = '加载本地录音失败。';
    } finally {
      isLoading.value = false;
    }
  } else {
    isLocalSegment.value = false;
    try {
      segment.value = await segmentService.getSegment(segmentId);
    } catch (err) {
      console.error('加载段落失败:', err);
      error.value = '加载段落失败，请重试';
    } finally {
      isLoading.value = false;
    }
  }
}

// 生成版本
async function generateVersions(mode: 'follow' | 'imagine' | 'hybrid', count: number) {
  if (isLocalSegment.value) {
    alert('这是一个本地录音。请先将其上传或与后端同步，才能生成AI伴奏。');
    return;
  }
  if (!segment.value) return
  try {
    isLoading.value = true
    const versions = await segmentService.generateVersions(segment.value.segmentId, mode, count)
    if (segment.value) {
      segment.value.versions = [...segment.value.versions, ...versions]
      segment.value.status = 'generated'
    }
  } catch (err) {
    console.error('生成版本失败:', err)
    error.value = '生成版本失败，请重试'
  } finally {
    isLoading.value = false
  }
}

const hasSelectedVersion = computed(() => {
  if (!segment.value || !segment.value.versions) return false
  return segment.value.versions.some(v => v.selected)
})

// 初始化原始录音波形显示
async function initOriginalWaveform() {
  if (!originalWaveformRef.value || !segment.value) return

  // 销毁旧实例
  if (originalWavesurfer.value) {
    originalWavesurfer.value.destroy()
    originalWavesurfer.value = null
  }

  // 创建WaveSurfer实例
  originalWavesurfer.value = WaveSurfer.create({
    container: originalWaveformRef.value,
    waveColor: '#4F4A85',
    progressColor: '#383351',
    cursorColor: '#383351',
    height: 80,
    barWidth: 2,
    barGap: 1,
    barRadius: 2,
    normalize: true
  })
  
  // 加载原始录音
  try {
    let audioUrlToLoad: string | undefined;
    if (isLocalSegment.value && localRecordingBlobUrl.value) {
      audioUrlToLoad = localRecordingBlobUrl.value;
      console.log("Loading audio from local blob URL for waveform: ", audioUrlToLoad);
    } else if (segment.value && segment.value.segmentId && !isLocalSegment.value) {
      audioUrlToLoad = `/api/segments/${segment.value.segmentId}/audio`;
      console.log("Loading audio from backend API for waveform: ", audioUrlToLoad);
    } else {
      console.error('无法确定音频源。');
      return;
    }
    originalWavesurfer.value.load(audioUrlToLoad);
    originalWavesurfer.value.on('ready', () => {
      console.log('原始录音波形渲染完成')
    })
    originalWavesurfer.value.on('finish', () => {
      isOriginalPlaying.value = false
    })
    originalWavesurfer.value.on('error', (err) => {
      console.error('原始录音波形加载错误:', err)
    })
  } catch (error) {
    console.error('加载原始录音失败:', error)
  }
}

// 切换原始录音播放状态
function toggleOriginalPlayback() {
  if (!originalWavesurfer.value) return
  if (isOriginalPlaying.value) {
    originalWavesurfer.value.pause()
    isOriginalPlaying.value = false
  } else {
    originalWavesurfer.value.play()
    isOriginalPlaying.value = true
  }
}

// 组件挂载时加载段落数据, 并监听路由变化
watch(
  () => route.params.segmentId,
  async (newId, oldId) => {
    if (newId && newId !== oldId) {
      await loadSegmentData();
    }
  },
  { immediate: false }
);

onMounted(() => {
  loadSegmentData();
});

// 监听段落数据变化或本地Blob URL变化，初始化波形显示
watch([() => segment.value, () => localRecordingBlobUrl.value], ([newSegment, newBlobUrl], [oldSegment, oldBlobUrl]) => {
  if (newSegment) {
    console.log('段落数据变化，准备初始化波形', newSegment.status, isLocalSegment.value);
    nextTick(() => {
      initOriginalWaveform();
    });
  } else if (!newSegment && originalWavesurfer.value) {
    originalWavesurfer.value.empty();
  }
}, { immediate: true, deep: true })

onBeforeUnmount(() => {
  if (localRecordingBlobUrl.value) {
    URL.revokeObjectURL(localRecordingBlobUrl.value);
    localRecordingBlobUrl.value = null;
  }
  if (originalWavesurfer.value) {
    originalWavesurfer.value.destroy()
  }
})
</script>

<style scoped>
main {
  max-width: 1000px;
  margin: 0 auto;
  padding: 20px;
  width: 100%;
  box-sizing: border-box;
  overflow-x: hidden;
}

h1, h2, h3 {
  color: #333;
}

.loading, .error, .not-found {
  text-align: center;
  padding: 40px 0;
}

.error {
  color: #f44336;
}

.segment-container {
  display: flex;
  gap: 12px;
  width: 100%;
  flex-wrap: nowrap;
  box-sizing: border-box;
  padding: 10px 0;
  position: relative;
  justify-content: flex-start;
  align-items: flex-start;
}

.left-column {
  width: 240px;
  min-width: 220px;
  max-width: 280px;
  flex: 0 0 240px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  background-color: #f5f5f5;
  height: fit-content;
  align-self: flex-start;
  margin-bottom: 16px;
  border-radius: 8px;
  padding: 18px 14px 18px 14px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  position: relative;
  z-index: 1;
  align-items: stretch;
}

.original-recording-waveform {
  width: 100%;
  min-height: 64px;
  margin: 12px 0;
  background: #fff;
  border-radius: 4px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.04);
  display: flex;
  align-items: center;
  justify-content: center;
}

.right-column {
  flex: 1 1 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 15px;
  overflow: auto;
  box-sizing: border-box;
}

.segment-info {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 10px;
}

.status-badge {
  display: inline-block;
  padding: 6px 12px;
  border-radius: 4px;
  font-size: 14px;
  color: white;
}

.status-badge.recording {
  background-color: #FF9800;
}

.status-badge.processing {
  background-color: #2196F3;
}

.status-badge.generated {
  background-color: #4CAF50;
}

.status-badge.error {
  background-color: #F44336;
}

.meta-info {
  font-size: 16px;
  color: #555;
}

.waiting-state, .no-versions {
  background-color: #f5f5f5;
  border-radius: 8px;
  padding: 20px;
  text-align: center;
}

.waiting-state p, .no-versions p {
  margin-bottom: 20px;
  font-size: 16px;
}

.generation-options {
  margin-top: 30px;
}

.buttons {
  display: flex;
  justify-content: center;
  gap: 15px;
  margin-top: 15px;
}

.buttons button {
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.buttons button:nth-child(1) {
  background-color: #2196F3;
  color: white;
}

.buttons button:nth-child(2) {
  background-color: #9C27B0;
  color: white;
}

.buttons button:nth-child(3) {
  background-color: #FF9800;
  color: white;
}

.buttons button:hover {
  opacity: 0.9;
}

.versions-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 20px;
  margin-top: 20px;
  width: 100%;
  box-sizing: border-box;
}

.navigation {
  margin-top: 30px;
  text-align: center;
}

.next-button {
  display: inline-block;
  padding: 12px 24px;
  background-color: #4CAF50;
  color: white;
  border-radius: 4px;
  text-decoration: none;
  font-size: 16px;
  transition: background-color 0.3s;
}

.next-button:hover {
  background-color: #388E3C;
}

/* 原始录音区域样式 */
.original-recording {
  background-color: white;
  border-radius: 6px;
  padding: 12px;
  margin-bottom: 5px;
  width: 100%;
  box-sizing: border-box;
  max-width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.original-recording h2 {
  font-size: 16px;
  margin: 0 0 8px 0;
  color: #333;
}

.waveform-container {
  background-color: #ffffff;
  border-radius: 4px;
  padding: 6px;
  margin-bottom: 8px;
  width: 100%;
  box-sizing: border-box;
  overflow: hidden;
  border: 1px solid #e0e0e0;
}

#original-waveform {
  width: 100%;
  height: 80px;
}

.playback-controls {
  display: flex;
  justify-content: center;
  width: 100%;
}

.play-button {
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 4px;
  padding: 6px 14px;
  font-size: 13px;
  cursor: pointer;
  transition: background-color 0.3s;
  width: 80%;
  margin: 0 auto;
  display: block;
}

.play-button:hover {
  background-color: #388E3C;
}
</style>