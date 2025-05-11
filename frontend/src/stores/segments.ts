import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Segment, Version } from '@/types'
import { segmentService } from '@/services/api'

export const useSegmentsStore = defineStore('segments', () => {
  const segments = ref<Segment[]>([])
  const currentSegment = ref<Segment | null>(null)
  
  async function createSegment(userId: string, meta: { key?: string, bpm?: number }) {
    try {
      const response = await segmentService.createSegment(userId, meta)
      
      const newSegment: Segment = {
        segmentId: response.segmentId,
        status: 'recording',
        versions: [],
        meta
      }
      
      segments.value.push(newSegment)
      return newSegment
    } catch (error) {
      console.error('创建段落失败:', error)
      throw error
    }
  }
  
  async function getSegment(segmentId: string) {
    try {
      const segment = await segmentService.getSegment(segmentId)
      currentSegment.value = segment
      return segment
    } catch (error) {
      console.error('获取段落失败:', error)
      throw error
    }
  }

  async function fetchSegment(segmentId: string) {
    return await getSegment(segmentId)
  }
  
  async function fetchSegments(userId: string) {
    try {
      const response = await segmentService.getUserSegments(userId)
      segments.value = response
      return response
    } catch (error) {
      console.error('获取用户段落列表失败:', error)
      throw error
    }
  }
  
  async function generateVersions(segmentId: string, mode: 'follow' | 'imagine' | 'hybrid', count: number) {
    try {
      const versions = await segmentService.generateVersions(segmentId, mode, count)
      
      // 更新当前段落的版本列表
      if (currentSegment.value && currentSegment.value.segmentId === segmentId) {
        currentSegment.value.versions = [...currentSegment.value.versions, ...versions]
        currentSegment.value.status = 'generated'
      }
      
      return versions
    } catch (error) {
      console.error('生成版本失败:', error)
      throw error
    }
  }
  
  const selectedVersions: Record<string, Version> = {}
  
  function selectVersion(versionId: string) {
    // 查找包含此版本的段落
    for (const segment of segments.value) {
      const version = segment.versions.find(v => v.versionId === versionId)
      if (version) {
        // 取消该段落中其他版本的选择
        segment.versions.forEach(v => v.selected = v.versionId === versionId)
        // 更新选中版本记录
        selectedVersions[segment.segmentId] = version
        return
      }
    }
  }
  
  return {
    segments,
    currentSegment,
    selectedVersions,
    createSegment,
    getSegment,
    fetchSegment,
    fetchSegments,
    generateVersions,
    selectVersion
  }
})
