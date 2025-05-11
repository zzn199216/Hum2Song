import axios from 'axios'
import type { 
  Segment, 
  Version, 
  CreateSegmentResponse, 
  GenerateVersionsRequest 
} from '@/types'

// 创建axios实例
const apiClient = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  }
})

// 段落服务
export const segmentService = {
  async createSegment(userId: string, meta: { key?: string, bpm?: number }): Promise<CreateSegmentResponse> {
    const response = await apiClient.post('/segments', { userId, meta })
    return response.data
  },
  
  async getSegment(segmentId: string): Promise<Segment> {
    const response = await apiClient.get(`/segments/${segmentId}`)
    return response.data
  },
  
  async uploadRecording(segmentId: string, audioBlob: Blob): Promise<any> {
    const formData = new FormData()
    formData.append('file', audioBlob, 'recording.wav')
    
    const response = await apiClient.post(`/segments/${segmentId}/audio`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
    return response.data
  },
  
  async generateVersions(segmentId: string, mode: 'follow' | 'imagine' | 'hybrid', count: number = 3): Promise<Version[]> {
    try {
      const request: GenerateVersionsRequest = { mode, count }
      const response = await apiClient.post(`/segments/${segmentId}/generate`, request)
      return response.data
    } catch (error) {
      console.error('生成伴奏失败:', error)
      throw error
    }
  },
  
  async selectVersion(versionId: string): Promise<void> {
    try {
      await apiClient.post(`/versions/${versionId}/select`)
    } catch (error) {
      console.error('选择版本失败:', error)
      throw error
    }
  },
  
  getExportUrl(segmentId: string, format: 'mid' | 'mp3'): string {
    return `/api/segments/${segmentId}/export?format=${format}`
  },
  
  async getVersions(segmentId: string): Promise<Version[]> {
    try {
      const response = await apiClient.get(`/segments/${segmentId}/versions`)
      return response.data
    } catch (error) {
      console.error('获取版本列表失败:', error)
      throw error
    }
  },
  
  async getUserSegments(userId: string): Promise<Segment[]> {
    try {
      const response = await apiClient.get(`/segments?userId=${userId}`)
      return response.data
    } catch (error) {
      console.error('获取用户段落列表失败:', error)
      throw error
    }
  },
  
  async downloadVersion(versionId: string, format: 'mid' | 'mp3'): Promise<Blob> {
    try {
      const response = await apiClient.get(`/segments/versions/${versionId}/download?format=${format}`, {
        responseType: 'blob'
      })
      return response.data
    } catch (error) {
      console.error('下载版本失败:', error)
      throw error
    }
  }
}

// 配置全局错误处理
apiClient.interceptors.response.use(
  response => response,
  error => {
    console.error('API Error:', error.response || error)
    return Promise.reject(error)
  }
)
