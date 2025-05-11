<template>
  <main>
    <h1>Hum2Song - 哼唱生成乐曲</h1>
    
    <div class="info-box">
      <p>录制您的哼唱，我们将使用AI技术生成完整的多轨伴奏</p>
    </div>
    
    <RecordingPanel />
    
    <div v-if="segments.length > 0" class="segments-list">
      <h2>您的录制段落</h2>
      <div class="segments-grid">
        <div 
          v-for="segment in segments" 
          :key="segment.segmentId"
          class="segment-item"
          @click="navigateToSegment(segment.segmentId)"
        >
          <div class="segment-status" :class="segment.status">
            {{ getStatusText(segment.status) }}
          </div>
          <div class="segment-meta">
            调性: {{ segment.meta.key || 'C' }}, 
            BPM: {{ segment.meta.bpm || 120 }}
          </div>
          <div class="segment-versions">
            {{ segment.versions.length }} 个版本
          </div>
        </div>
      </div>
    </div>

    <!-- 本地保存的录音 -->
    <div v-if="localRecordings.length > 0" class="local-recordings-section">
      <h2>本地保存的录音</h2>
      <div class="recordings-grid">
        <div v-for="recording in localRecordings" :key="recording.id" class="recording-card">
          <div class="recording-badge">本地录音</div>
          <h3>{{ recording.id.substring(0, 12) }}...</h3>
          <div class="recording-meta">
            调性: {{ recording.meta?.key || 'C' }}, BPM: {{ recording.meta?.bpm || 120 }}
          </div>
          <div class="recording-date">
            录制于: {{ formatDate(recording.timestamp) }}
          </div>
          <div class="recording-actions">
            <router-link 
              :to="{ name: 'segment', params: { segmentId: recording.id }, query: { type: 'local' }}" 
              class="view-button"
            >
              查看
            </router-link>
            <button @click="deleteLocalRecording(recording.id)" class="delete-button">
              删除
            </button>
          </div>
        </div>
      </div>
    </div>

  </main>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useSegmentsStore } from '@/stores/segments'
import RecordingPanel from '@/components/RecordingPanel.vue'
import { localDbService } from '@/services/localDbService'
import { useUserStore } from '@/stores/user'; // Assuming user store is needed for user ID
// Define a type for local recordings, can be refined based on actual data structure
interface LocalRecordingItem {
  id: string;
  name?: string;
  timestamp: number;
  meta?: { key?: string; bpm?: number };
  // blob?: Blob; // Avoid storing full blob in the list if large
}

const router = useRouter()
const segmentsStore = useSegmentsStore()
const userStore = useUserStore();
const localRecordings = ref<LocalRecordingItem[]>([]);

const segments = computed(() => segmentsStore.segments)

function getStatusText(status: string): string {
  const statusMap: Record<string, string> = {
    'recording': '录制中',
    'processing': '处理中',
    'generated': '已生成',
    'error': '错误'
  }
  return statusMap[status] || status
}

function navigateToSegment(segmentId: string, isLocal: boolean = false) {
  if (isLocal) {
    console.log(`Navigating to local segment: ${segmentId}`);
    // 导航到段落详情页，并通过查询参数指明是本地录音
    router.push({ name: 'segment', params: { segmentId: segmentId }, query: { type: 'local' } });
  } else {
    router.push({ name: 'segment', params: { segmentId } });
  }
}

// Original function for reference if needed
/*
function navigateToSegment(segmentId: string) {
  router.push({ name: 'segment', params: { segmentId } })
}
*/

// 这里可以添加获取用户之前录制段落的逻辑
onMounted(async () => {
  // 获取用户之前的段落 (backend segments)
  if (userStore.userId) {
    await segmentsStore.fetchSegments(userStore.userId);
  }
  // 获取本地保存的录音
  try {
    const recordingsFromDb = await localDbService.getAllRecordings();
    localRecordings.value = recordingsFromDb.map(r => ({
      id: r.id,
      name: r.name || `本地录音 - ${new Date(r.timestamp).toLocaleString()}`,
      timestamp: r.timestamp,
      meta: r.meta
    }));
    console.log('Fetched local recordings:', localRecordings.value);
  } catch (error) {
    console.error('获取本地录音失败:', error);
  }
})

// 格式化日期
function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleString();
}

// 删除本地录音
async function deleteLocalRecording(id: string) {
  try {
    await localDbService.deleteRecording(id);
    // 从列表中移除已删除的录音
    localRecordings.value = localRecordings.value.filter(r => r.id !== id);
  } catch (error) {
    console.error('删除本地录音失败:', error);
  }
}
</script>

<style scoped>
main {
  max-width: 1000px;
  margin: 0 auto;
  padding: 20px;
}

h1 {
  text-align: center;
  margin-bottom: 30px;
  color: #333;
}

.info-box {
  background-color: #e3f2fd;
  border-radius: 8px;
  padding: 15px;
  margin-bottom: 30px;
  text-align: center;
}

.segments-list {
  margin-top: 40px;
}

h2 {
  margin-bottom: 20px;
  color: #333;
}

.segments-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 20px;
}

.segment-item {
  background-color: white;
  /* cursor: pointer; already present */
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  padding: 15px;
  cursor: pointer;
  transition: transform 0.2s;
}

.segment-item:hover {
  transform: translateY(-5px);
}

.segment-status {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  color: white;
  margin-bottom: 10px;
}

.segment-status.recording {
  background-color: #FF9800;
}

.segment-status.processing {
  background-color: #2196F3;
}

.segment-status.generated {
  background-color: #4CAF50;
}

.segment-status.error {
  background-color: #F44336;
}

.segment-meta {
  font-size: 14px;
  color: #555;
  margin-bottom: 8px;
}

.segment-versions {
  font-size: 14px;
  color: #777;
}

/* Styles for local recordings list */
.local-recordings-list {
  margin-top: 40px; /* Consistent with .segments-list */
}

.local-recording-item {
  border-left: 5px solid #2196F3; /* Blue accent for local items */
}

.segment-status.local {
  background-color: #00BCD4; /* Cyan for local status */
}

.segment-name {
  font-weight: bold;
  margin-bottom: 5px;
  color: #333;
}

/* Local recordings section styles */
.local-recordings-section {
  margin-top: 40px;
}

.recordings-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 20px;
}

.recording-card {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  padding: 15px;
  position: relative;
  border-left: 4px solid #2196F3;
}

.recording-badge {
  position: absolute;
  top: 10px;
  right: 10px;
  background-color: #00BCD4;
  color: white;
  font-size: 12px;
  padding: 3px 8px;
  border-radius: 12px;
}

.recording-meta {
  font-size: 14px;
  color: #555;
  margin: 10px 0;
}

.recording-date {
  font-size: 12px;
  color: #777;
  margin-bottom: 15px;
}

.recording-actions {
  display: flex;
  justify-content: space-between;
  margin-top: 10px;
}

.view-button, .delete-button {
  padding: 6px 12px;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
}

.view-button {
  background-color: #2196F3;
  color: white;
  text-decoration: none;
}

.delete-button {
  background-color: #F44336;
  color: white;
  border: none;
}
</style>