from fastapi import APIRouter
from app.api.endpoints import audio, transcription, segments

api_router = APIRouter()

api_router.include_router(audio.router, prefix="/audio", tags=["audio"])
api_router.include_router(transcription.router, prefix="/transcription", tags=["transcription"])
api_router.include_router(segments.router, prefix="/segments", tags=["segments"])
