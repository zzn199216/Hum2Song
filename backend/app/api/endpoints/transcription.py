from fastapi import APIRouter, HTTPException, Body
from typing import Dict, List, Any
import os
from ...services.audio_processor import AudioProcessor
from ...services.transcription import MelodyTranscriber

router = APIRouter()
audio_processor = AudioProcessor()
transcriber = MelodyTranscriber()

@router.post("/")
async def transcribe_audio(data: Dict[str, str] = Body(...)):
    """
    转录指定音频文件的旋律
    """
    file_path = data.get("file_path")
    
    if not file_path or not os.path.exists(file_path):
        raise HTTPException(
            status_code=404, 
            detail="Audio file not found. Please upload the file first."
        )
    
    try:
        # 加载音频并预处理
        audio, sr = audio_processor.load_audio(file_path)
        preprocessed_audio = audio_processor.preprocess_for_transcription(audio, sr)
        
        # 转录旋律
        notes = transcriber.transcribe(preprocessed_audio)
        
        # 后处理优化音符
        processed_notes = transcriber.post_process(notes)
        
        if not processed_notes:
            return {"message": "No clear melody detected", "notes": []}
        
        return {"notes": processed_notes}
    except Exception as e:
        raise HTTPException(
            status_code=500, 
            detail=f"Error transcribing audio: {str(e)}"
        )

@router.post("/update_notes/")
async def update_notes(notes: List[Dict[str, Any]] = Body(...)):
    """
    更新已转录的音符
    """
    # 这是一个简单的端点，只返回客户端发送的更新后的音符
    # 在实际应用中，您可能会在此处添加验证或持久化存储
    return {"notes": notes}
