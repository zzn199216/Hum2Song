from fastapi import APIRouter, UploadFile, File, HTTPException, BackgroundTasks
from fastapi.responses import JSONResponse
import tempfile
import os
import uuid
from ...services.audio_processor import AudioProcessor

router = APIRouter()
audio_processor = AudioProcessor()

@router.post("/upload/")
async def upload_audio(file: UploadFile = File(...)):
    """
    上传音频文件并返回其临时存储路径
    """
    # 检查文件类型
    if not file.filename.endswith(('.wav', '.mp3', '.m4a', '.ogg')):
        raise HTTPException(
            status_code=400, 
            detail="Unsupported file format. Please upload WAV, MP3, M4A, or OGG file."
        )
    
    # 创建临时文件
    temp_dir = tempfile.gettempdir()
    file_id = str(uuid.uuid4())
    file_extension = os.path.splitext(file.filename)[1]
    file_path = os.path.join(temp_dir, f"{file_id}{file_extension}")
    
    # 保存上传的文件
    with open(file_path, "wb") as buffer:
        buffer.write(await file.read())
    
    try:
        # 读取音频文件获取波形数据
        audio, sr = audio_processor.load_audio(file_path)
        waveform_data = audio_processor.get_waveform_data(audio).tolist()
        
        return {
            "file_id": file_id,
            "file_path": file_path,
            "duration": len(audio) / sr,
            "sample_rate": sr,
            "waveform": waveform_data
        }
    except Exception as e:
        # 发生错误时删除临时文件
        if os.path.exists(file_path):
            os.remove(file_path)
        raise HTTPException(status_code=500, detail=f"Error processing audio: {str(e)}")

@router.delete("/files/{file_id}")
async def delete_audio_file(file_id: str):
    """
    删除临时音频文件
    """
    temp_dir = tempfile.gettempdir()
    
    # 查找指定ID的文件
    for ext in ['.wav', '.mp3', '.m4a', '.ogg']:
        file_path = os.path.join(temp_dir, f"{file_id}{ext}")
        if os.path.exists(file_path):
            os.remove(file_path)
            return {"message": f"File {file_id} deleted successfully"}
    
    raise HTTPException(status_code=404, detail=f"File {file_id} not found")
