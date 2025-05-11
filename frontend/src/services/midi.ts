import { Midi } from '@tonejs/midi'
import type { Note } from '@tonejs/midi/dist/Note'
import type { Track } from '@tonejs/midi/dist/Track'

// MIDI数据服务
export const midiService = {
  /**
   * 解析MIDI文件URL并返回解析后的数据
   */
  async parseMidiUrl(url: string): Promise<Midi> {
    try {
      const response = await fetch(url)
      if (!response.ok) {
        throw new Error(`HTTP错误: ${response.status}`)
      }
      const arrayBuffer = await response.arrayBuffer()
      return new Midi(arrayBuffer)
    } catch (error) {
      console.error('解析MIDI文件失败:', error)
      throw error
    }
  },

  /**
   * 将MIDI数据转换为PianoRoll可视化所需的格式
   */
  convertMidiToRollData(midi: Midi) {
    const notes: Array<{
      note: number,
      time: number,
      duration: number,
      velocity: number,
      name: string
    }> = []

    // 合并所有轨道的音符
    midi.tracks.forEach((track: Track) => {
      if (track.notes.length > 0) {
        track.notes.forEach((note: Note) => {
          notes.push({
            note: note.midi, // MIDI音符号码 (0-127)
            time: note.time, // 开始时间（秒）
            duration: note.duration, // 持续时间（秒）
            velocity: note.velocity, // 力度 (0-1)
            name: note.name // 音符名称 (e.g., "C4")
          })
        })
      }
    })

    return {
      notes,
      duration: midi.duration,
      bpm: midi.header.tempos[0]?.bpm || 120
    }
  },

  /**
   * 获取MIDI音符的颜色（基于音高）
   */
  getNoteColor(midiNote: number): string {
    // 简单的颜色映射算法，可以根据需要调整
    const hue = (midiNote % 12) * 30
    return `hsl(${hue}, 70%, 60%)`
  }
}