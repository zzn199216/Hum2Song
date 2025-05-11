<template>
  <main>
    <h1>全曲回放与导出</h1>
    
    <div v-if="selectedVersions.length === 0" class="no-selections">
      <p>您尚未选择任何伴奏版本</p>
      <router-link :to="{ name: 'home' }">返回录制页面</router-link>
    </div>
    
    <div v-else class="playback-container">
      <div class="playback-info">
        <p>已选择 {{ selectedVersions.length }} 个段落</p>
      </div>
      
      <PianoRoll />
      
      <div class="export-options">
        <h2>导出选项</h2>
        <div class="export-buttons">
          <button @click="exportMidi" class="export-button midi">
            导出为MIDI
          </button>
          <button @click="exportMp3" class="export-button mp3">
            导出为MP3
          </button>
          <button @click="generateShareLink" class="export-button share">
            生成分享链接
          </button>
        </div>
      </div>
      
      <div v-if="shareLink" class="share-link">
        <p>分享链接已生成:</p>
        <div class="link-box">
          <input type="text" readonly :value="shareLink" />
          <button @click="copyLink">复制</button>
        </div>
      </div>
    </div>
  </main>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useSegmentsStore } from '@/stores/segments'
import PianoRoll from '@/components/PianoRoll.vue'
import { segmentService } from '@/services/api'

const segmentsStore = useSegmentsStore()
const shareLink = ref('')

const selectedVersions = computed(() => {
  const selected = []
  for (const segmentId in segmentsStore.selectedVersions) {
    selected.push(segmentsStore.selectedVersions[segmentId])
  }
  return selected
})

function exportMidi() {
  if (selectedVersions.value.length === 0) return
  
  // 获取第一个段落的ID作为示例
  // 实际可能需要合并多个段落
  const firstSegmentId = Object.keys(segmentsStore.selectedVersions)[0]
  const url = segmentService.getExportUrl(firstSegmentId, 'mid')
  
  // 创建一个隐藏的a标签并触发下载
  const a = document.createElement('a')
  a.href = url
  a.download = `hum2song_${new Date().getTime()}.mid`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
}

function exportMp3() {
  if (selectedVersions.value.length === 0) return
  
  // 与MIDI导出逻辑类似
  const firstSegmentId = Object.keys(segmentsStore.selectedVersions)[0]
  const url = segmentService.getExportUrl(firstSegmentId, 'mp3')
  
  const a = document.createElement('a')
  a.href = url
  a.download = `hum2song_${new Date().getTime()}.mp3`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
}

function generateShareLink() {
  // 这里应该调用后端API生成短链，这里简单模拟
  const baseUrl = window.location.origin
  const randomId = Math.random().toString(36).substring(2, 10)
  shareLink.value = `${baseUrl}/share/${randomId}`
}

function copyLink() {
  if (!shareLink.value) return
  
  navigator.clipboard.writeText(shareLink.value)
    .then(() => {
      alert('链接已复制到剪贴板')
    })
    .catch(err => {
      console.error('复制链接失败:', err)
    })
}
</script>

<style scoped>
main {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

h1, h2 {
  color: #333;
}

.no-selections {
  text-align: center;
  padding: 40px 0;
}

.no-selections a {
  display: inline-block;
  margin-top: 20px;
  color: #2196F3;
  text-decoration: none;
}

.playback-container {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.playback-info {
  background-color: #e3f2fd;
  border-radius: 8px;
  padding: 15px;
  text-align: center;
}

.export-options {
  margin-top: 10px;
}

.export-buttons {
  display: flex;
  gap: 15px;
  margin-top: 15px;
}

.export-button {
  flex: 1;
  padding: 12px 0;
  border: none;
  border-radius: 4px;
  color: white;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.export-button.midi {
  background-color: #673AB7;
}

.export-button.mp3 {
  background-color: #2196F3;
}

.export-button.share {
  background-color: #4CAF50;
}

.export-button:hover {
  opacity: 0.9;
}

.share-link {
  background-color: #f5f5f5;
  border-radius: 8px;
  padding: 15px;
}

.link-box {
  display: flex;
  margin-top: 10px;
}

.link-box input {
  flex: 1;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px 0 0 4px;
  font-size: 14px;
}

.link-box button {
  padding: 0 15px;
  background-color: #2196F3;
  color: white;
  border: none;
  border-radius: 0 4px 4px 0;
  cursor: pointer;
}
</style>
