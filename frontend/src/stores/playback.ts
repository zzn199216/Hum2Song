import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import * as Tone from 'tone'

export const usePlaybackStore = defineStore('playback', () => {
  const isPlaying = ref(false)
  const currentTime = ref(0)
  const tempo = ref(120)
  const synth = ref<Tone.PolySynth | null>(null)
  const currentMidiData = ref<any>(null) // 将来使用正确的MIDI类型
  
  const formattedTime = computed(() => {
    const minutes = Math.floor(currentTime.value / 60)
    const seconds = Math.floor(currentTime.value % 60)
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  })

  function initSynth() {
    synth.value = new Tone.PolySynth(Tone.Synth).toDestination()
    Tone.Transport.bpm.value = tempo.value
  }

  function updateTempo(newTempo: number) {
    tempo.value = newTempo
    if (Tone.Transport) {
      Tone.Transport.bpm.value = newTempo
    }
  }

  async function play() {
    if (!synth.value) {
      initSynth()
    }
    
    await Tone.start()
    isPlaying.value = true
    
    // 开始播放并更新时间
    Tone.Transport.start()
    
    // 更新当前时间
    const interval = setInterval(() => {
      if (isPlaying.value) {
        currentTime.value = Tone.Transport.seconds
      } else {
        clearInterval(interval)
      }
    }, 100)
  }

  function stop() {
    if (Tone.Transport) {
      Tone.Transport.stop()
    }
    isPlaying.value = false
    currentTime.value = 0
  }

  function pause() {
    if (Tone.Transport) {
      Tone.Transport.pause()
    }
    isPlaying.value = false
  }

  function loadMidiData(midiData: any) {
    // 保存MIDI数据以供钢琴卷帘视图使用
    currentMidiData.value = midiData
    
    // 清除之前的事件
    Tone.Transport.cancel()
    
    // 更新速度
    if (midiData.bpm) {
      updateTempo(midiData.bpm)
    }
    
    // 加载音符事件
    if (midiData && midiData.notes) {
      midiData.notes.forEach((note: any) => {
        Tone.Transport.schedule((time) => {
          synth.value?.triggerAttackRelease(
            note.name, 
            note.duration, 
            time, 
            note.velocity
          )
        }, note.time)
      })
    }
    
    // 重置播放位置
    Tone.Transport.seconds = 0
    currentTime.value = 0
  }

  return {
    isPlaying,
    currentTime,
    tempo,
    formattedTime,
    initSynth,
    updateTempo,
    play,
    stop,
    pause,
    loadMidiData
  }
})
