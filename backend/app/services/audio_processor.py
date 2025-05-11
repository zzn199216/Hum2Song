import os
import tempfile
import librosa
import numpy as np
import soundfile as sf
from typing import Tuple

class AudioProcessor:
    """
    处理音频文件的服务类。
    提供加载、分析和预处理音频的功能。
    """
    
    def __init__(self, target_sr: int = 16000):
        """
        初始化音频处理器
        
        Args:
            target_sr: 目标采样率，默认16kHz (CREPE推荐)
        """
        self.target_sr = target_sr
        
    def load_audio(self, file_path: str) -> Tuple[np.ndarray, int]:
        """
        加载音频文件并转换为单声道、目标采样率
        
        Args:
            file_path: 音频文件路径
            
        Returns:
            Tuple[np.ndarray, int]: 音频数据和采样率
        """
        y, sr = librosa.load(file_path, sr=self.target_sr, mono=True)
        return y, sr
    
    def save_audio(self, y: np.ndarray, sr: int, file_path: str) -> str:
        """
        保存音频数据到文件
        
        Args:
            y: 音频数据
            sr: 采样率
            file_path: 保存路径
            
        Returns:
            str: 保存的文件路径
        """
        sf.write(file_path, y, sr)
        return file_path
    
    def preprocess_for_transcription(self, y: np.ndarray, sr: int) -> np.ndarray:
        """
        预处理音频数据以便进行转录
        
        Args:
            y: 音频数据
            sr: 采样率
            
        Returns:
            np.ndarray: 预处理后的音频数据
        """
        # 确保正确的采样率
        if sr != self.target_sr:
            y = librosa.resample(y, orig_sr=sr, target_sr=self.target_sr)
            
        # 标准化音量
        y = librosa.util.normalize(y)
        
        # 应用预加重滤波器以增强高频
        y = librosa.effects.preemphasis(y)
        
        return y
    
    def get_waveform_data(self, y: np.ndarray, n_points: int = 1000) -> np.ndarray:
        """
        生成波形可视化数据
        
        Args:
            y: 音频数据
            n_points: 返回的数据点数量
            
        Returns:
            np.ndarray: 波形数据点
        """
        if len(y) > n_points:
            # 降采样到所需点数
            y_visual = librosa.resample(y, orig_sr=len(y), target_sr=n_points)
        else:
            # 如果点数不足，复制数据
            y_visual = np.resize(y, n_points)
            
        return y_visual
