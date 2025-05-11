import crepe
import numpy as np
import librosa
from typing import List, Dict, Any, Optional, Tuple

class MelodyTranscriber:
    """旋律转录服务，从音频中提取旋律"""
    
    def __init__(self, 
                 sample_rate: int = 16000, 
                 hop_length: int = 160,  # 10ms at 16kHz
                 confidence_threshold: float = 0.5):
        """
        初始化转录器
        
        Args:
            sample_rate: 采样率
            hop_length: 帧移，影响时间精度
            confidence_threshold: 置信度阈值，低于此值的预测将被忽略
        """
        self.sample_rate = sample_rate
        self.hop_length = hop_length
        self.confidence_threshold = confidence_threshold
        
    def transcribe(self, audio: np.ndarray) -> List[Dict[str, Any]]:
        """
        将音频转录为音符序列
        
        Args:
            audio: 音频数据(numpy数组)
            
        Returns:
            List[Dict]: 转录结果，每个音符为一个字典
        """
        # 1. 使用CREPE提取音高
        time, frequency, confidence, _ = crepe.predict(
            audio, 
            self.sample_rate,
            viterbi=True,
            step_size=int(1000 * self.hop_length / self.sample_rate),  # 步长(毫秒)
            verbose=0
        )
        
        # 2. 过滤低置信度预测
        mask = confidence > self.confidence_threshold
        filtered_time = time[mask]
        filtered_freq = frequency[mask]
        
        # 如果没有足够可信的预测，返回空列表
        if len(filtered_time) < 2:
            return []
        
        # 3. 将频率转换为MIDI音符
        midi_notes = librosa.hz_to_midi(filtered_freq)
        
        # 4. 量化音符(分段)
        notes = self._segment_notes(filtered_time, midi_notes)
        
        return notes
    
    def _segment_notes(self, times: np.ndarray, pitches: np.ndarray) -> List[Dict[str, Any]]:
        """
        将连续的音高数据分段为离散音符
        
        Args:
            times: 时间点数组(秒)
            pitches: 对应的MIDI音高数组
            
        Returns:
            List[Dict]: 音符列表
        """
        notes = []
        if len(times) == 0:
            return notes
            
        # 初始化第一个音符
        current_pitch = int(round(pitches[0]))
        note_start = times[0]
        last_time = times[0]
        
        for i in range(1, len(times)):
            current_time = times[i]
            new_pitch = int(round(pitches[i]))
            
            # 如果音高变化超过半音或有时间间隔，创建新音符
            if (abs(new_pitch - current_pitch) >= 1 or 
                current_time - last_time > 0.1):  # 100ms间隔视为分隔
                
                # 完成当前音符
                duration = last_time - note_start
                if duration > 0.1:  # 忽略非常短的音符(<100ms)
                    notes.append({
                        "id": str(len(notes)),
                        "pitch": current_pitch,
                        "start_time": float(note_start),
                        "duration": float(duration),
                        "velocity": 80  # 默认力度
                    })
                
                # 开始新音符
                current_pitch = new_pitch
                note_start = current_time
            
            last_time = current_time
        
        # 添加最后一个音符
        duration = last_time - note_start
        if duration > 0.1:
            notes.append({
                "id": str(len(notes)),
                "pitch": current_pitch,
                "start_time": float(note_start),
                "duration": float(duration),
                "velocity": 80
            })
        
        return notes
        
    def post_process(self, notes: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """
        对转录结果进行后处理，如合并相邻同音高音符等
        
        Args:
            notes: 原始转录音符
            
        Returns:
            List[Dict]: 处理后的音符
        """
        if not notes:
            return []
            
        # 按开始时间排序
        sorted_notes = sorted(notes, key=lambda x: x["start_time"])
        result = [sorted_notes[0]]
        
        # 合并相邻同音高音符
        for i in range(1, len(sorted_notes)):
            curr = sorted_notes[i]
            prev = result[-1]
            
            # 如果音高相同且间隔很小(<50ms)，合并音符
            if (curr["pitch"] == prev["pitch"] and 
                curr["start_time"] - (prev["start_time"] + prev["duration"]) < 0.05):
                # 更新持续时间
                prev["duration"] = (curr["start_time"] + curr["duration"]) - prev["start_time"]
            else:
                # 添加为新音符
                result.append(curr)
        
        # 重新分配ID
        for i, note in enumerate(result):
            note["id"] = str(i)
            
        return result
