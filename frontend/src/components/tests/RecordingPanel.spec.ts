import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import RecordingPanel from '../RecordingPanel.vue'

// 模拟MediaRecorder
vi.mock('wavesurfer.js', () => {
  return {
    default: {
      create: () => ({
        load: vi.fn(),
        empty: vi.fn(),
        destroy: vi.fn()
      })
    }
  }
})

// 模拟浏览器APIs
global.MediaRecorder = vi.fn().mockImplementation(() => {
  return {
    start: vi.fn(),
    stop: vi.fn(),
    state: 'inactive',
    ondataavailable: vi.fn(),
    onstop: vi.fn()
  }
})

global.navigator.mediaDevices = {
  getUserMedia: vi.fn().mockResolvedValue({})
}

describe('RecordingPanel', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('renders properly', () => {
    const wrapper = mount(RecordingPanel)
    expect(wrapper.find('.record-button').exists()).toBe(true)
    expect(wrapper.find('.record-button').text()).toContain('开始录音')
  })

  it('changes button text when recording', async () => {
    const wrapper = mount(RecordingPanel)
    await wrapper.find('.record-button').trigger('click')
    expect(wrapper.find('.record-button').text()).toContain('停止录音')
  })
})
