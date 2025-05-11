from fastapi import APIRouter, HTTPException, Body, UploadFile, File
from typing import Dict, Any, List
import tempfile
import os
import uuid
from ...services.audio_processor import AudioProcessor

router = APIRouter()
audio_processor = AudioProcessor()

# 模拟数据存储 - 实际应用中应使用数据库
segments_db = {}

@router.post("/")
async def create_segment(data: Dict[str, Any] = Body(...)):
    """
    创建新的段落（segment），接收 userId 和 meta 信息
    """
    user_id = data.get("userId")
    meta = data.get("meta")
    if not user_id or not meta:
        raise HTTPException(status_code=400, detail="userId 和 meta 字段为必填项")
    
    # 生成唯一的段落ID
    segment_id = f"seg_{uuid.uuid4().hex[:8]}"
    
    # 存储段落信息
    segments_db[segment_id] = {
        "segmentId": segment_id,
        "status": "recording",  # 初始状态为录制
        "versions": [],
        "meta": meta,
        "userId": user_id
    }
    
    return {"segmentId": segment_id}

@router.post("/{segment_id}/audio")
async def upload_segment_audio(segment_id: str, file: UploadFile = File(...)):
    """
    为特定段落上传音频文件
    """
    # 检查段落是否存在
    if segment_id not in segments_db:
        raise HTTPException(status_code=404, detail="段落不存在")
        
    # 检查文件类型
    if not file.filename.endswith(('.wav', '.mp3', '.m4a', '.ogg')):
        raise HTTPException(
            status_code=400, 
            detail="不支持的文件格式。请上传 WAV、MP3、M4A 或 OGG 文件。"
        )
    
    # 创建临时文件
    temp_dir = tempfile.gettempdir()
    file_id = str(uuid.uuid4())
    file_extension = os.path.splitext(file.filename)[1]
    file_path = os.path.join(temp_dir, f"{segment_id}_{file_id}{file_extension}")
    
    # 保存上传的文件
    with open(file_path, "wb") as buffer:
        buffer.write(await file.read())
    
    try:
        # 读取音频文件获取波形数据
        audio, sr = audio_processor.load_audio(file_path)
        waveform_data = audio_processor.get_waveform_data(audio).tolist()
        
        # 更新段落状态
        segments_db[segment_id]["status"] = "recording"
        segments_db[segment_id]["audio_path"] = file_path
        segments_db[segment_id]["waveform"] = waveform_data
        segments_db[segment_id]["duration"] = len(audio) / sr
        
        return {
            "segment_id": segment_id,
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
        raise HTTPException(status_code=500, detail=f"处理音频时出错: {str(e)}")

@router.get("/{segment_id}")
async def get_segment(segment_id: str):
    """
    获取段落详情
    """
    if segment_id not in segments_db:
        raise HTTPException(status_code=404, detail="段落不存在")
    
    return segments_db[segment_id]

@router.post("/{segment_id}/generate")
async def generate_versions(segment_id: str, data: Dict[str, Any] = Body(...)):
    """
    为段落生成伴奏版本
    """
    if segment_id not in segments_db:
        raise HTTPException(status_code=404, detail="段落不存在")
    
    requested_mode = data.get("mode", "follow")
    count = data.get("count", 3)
    
    # 检查段落是否有音频
    if "audio_path" not in segments_db[segment_id]:
        raise HTTPException(status_code=400, detail="段落没有音频，无法生成伴奏")
    
    # 更新段落状态为处理中
    segments_db[segment_id]["status"] = "processing"
    
    # 模拟生成伴奏版本
    versions = []
    
    # 根据请求的模式生成版本
    if requested_mode == "follow" and count >= 3:
        # 如果请求的是跟随模式且数量>=3，生成一个每种模式的版本
        modes = ["follow", "imagine", "hybrid"]
        for i, mode in enumerate(modes):
            version_id = f"ver_{uuid.uuid4().hex[:8]}"
            versions.append({
                "versionId": version_id,
                "mode": mode,
                "score": 80 + i * 5,  # 模拟评分
                "midiUrl": f"/api/segments/versions/{version_id}/download?format=mid",
                "selected": i == 0  # 默认选中第一个
            })
    else:
        # 否则按照请求的模式和数量生成版本
        for i in range(count):
            version_id = f"ver_{uuid.uuid4().hex[:8]}"
            versions.append({
                "versionId": version_id,
                "mode": requested_mode,
                "score": 80 + i * 5,  # 模拟评分
                "midiUrl": f"/api/segments/versions/{version_id}/download?format=mid",
                "selected": i == 0  # 默认选中第一个
            })
    
    
    # 添加到段落的版本列表
    if "versions" not in segments_db[segment_id]:
        segments_db[segment_id]["versions"] = []
    
    segments_db[segment_id]["versions"].extend(versions)
    segments_db[segment_id]["status"] = "generated"
    
    return versions

@router.get("/{segment_id}/versions")
async def get_versions(segment_id: str):
    """
    获取段落的所有伴奏版本
    """
    if segment_id not in segments_db:
        raise HTTPException(status_code=404, detail="段落不存在")
    
    if "versions" not in segments_db[segment_id]:
        return []
    
    return segments_db[segment_id]["versions"]

@router.post("/versions/{version_id}/select")
async def select_version(version_id: str):
    """
    选择特定版本作为最终版本
    """
    # 查找包含此版本的段落
    for segment_id, segment in segments_db.items():
        if "versions" not in segment:
            continue
            
        for version in segment["versions"]:
            if version.get("versionId") == version_id:
                # 取消其他版本的选中状态
                for v in segment["versions"]:
                    v["selected"] = False
                # 选中当前版本
                version["selected"] = True
                return {"message": f"版本 {version_id} 已被选中"}
    
    raise HTTPException(status_code=404, detail=f"版本 {version_id} 不存在")

@router.get("/versions/{version_id}/download")
async def download_version(version_id: str, format: str = "mid"):
    """
    下载特定版本的伴奏文件
    """
    from fastapi.responses import FileResponse, Response
    
    # 检查格式是否支持
    if format not in ["mid", "mp3"]:
        raise HTTPException(status_code=400, detail=f"不支持的格式: {format}")
    
    # 查找包含此版本的段落
    for segment_id, segment in segments_db.items():
        if "versions" not in segment:
            continue
            
        for version in segment["versions"]:
            if version.get("versionId") == version_id:
                # 模拟文件生成
                temp_dir = tempfile.gettempdir()
                file_path = os.path.join(temp_dir, f"{version_id}.{format}")
                
                # 创建一个有效的MIDI文件作为示例
                with open(file_path, "wb") as f:
                    # 如果是MIDI文件，写入一个简单但有效的MIDI文件
                    if format == "mid":
                        # 标准MIDI文件头
                        f.write(b'MThd\x00\x00\x00\x06\x00\x01\x00\x01\x00\x60')
                        # 轨道开始
                        f.write(b'MTrk\x00\x00\x00\x3C')
                        # 设置乐器 (钢琴)
                        f.write(b'\x00\xC0\x00')
                        # 音符事件 - 几个简单的音符
                        f.write(b'\x00\x90\x3C\x40')
                        f.write(b'\x60\x80\x3C\x40')
                        f.write(b'\x00\x90\x3E\x40')
                        f.write(b'\x60\x80\x3E\x40')
                        f.write(b'\x00\x90\x40\x40')
                        f.write(b'\x60\x80\x40\x40')
                        # 结束轨道
                        f.write(b'\x00\xFF\x2F\x00')
                    # 如果是MP3文件，写入一些示例MP3头数据
                    else:
                        f.write(b'ID3\x03\x00\x00\x00\x00\x00\x00')
                        # 注意：这不是一个有效的MP3文件，仅用于测试
                
                # 返回文件的二进制内容
                content_type = "audio/midi" if format == "mid" else "audio/mpeg"
                return FileResponse(
                    path=file_path,
                    media_type=content_type,
                    filename=f"{version_id}.{format}"
                )
    
    raise HTTPException(status_code=404, detail=f"版本 {version_id} 不存在")

@router.get("/{segment_id}/export")
async def export_segment(segment_id: str, format: str = "mid"):
    """
    导出段落的选中版本
    """
    if segment_id not in segments_db:
        raise HTTPException(status_code=404, detail="段落不存在")
    
    # 检查格式是否支持
    if format not in ["mid", "mp3"]:
        raise HTTPException(status_code=400, detail=f"不支持的格式: {format}")
    
    segment = segments_db[segment_id]
    if "versions" not in segment or not segment["versions"]:
        raise HTTPException(status_code=400, detail="段落没有可导出的版本")
    
    # 查找选中的版本
    selected_version = None
    for version in segment["versions"]:
        if version.get("selected"):
            selected_version = version
            break
    
    if not selected_version:
        # 如果没有选中的版本，默认使用第一个
        selected_version = segment["versions"][0]
    
    # 调用版本下载接口
    return await download_version(selected_version["versionId"], format)

@router.get("/{segment_id}/audio")
async def get_segment_audio(segment_id: str):
    """
    获取段落的音频文件
    """
    from fastapi.responses import FileResponse
    
    if segment_id not in segments_db:
        raise HTTPException(status_code=404, detail="段落不存在")
    
    if "audio_path" not in segments_db[segment_id]:
        raise HTTPException(status_code=404, detail="段落没有音频文件")
    
    audio_path = segments_db[segment_id]["audio_path"]
    if not os.path.exists(audio_path):
        raise HTTPException(status_code=404, detail="音频文件不存在")
    
    return FileResponse(audio_path)

@router.get("/")
async def get_segments(userId: str = None):
    """
    获取段落列表，可选择按用户ID过滤
    """
    if userId:
        # 过滤特定用户的段落
        filtered_segments = [
            segment for segment_id, segment in segments_db.items()
            if segment.get("userId") == userId
        ]
        return filtered_segments
    else:
        # 返回所有段落
        return list(segments_db.values())