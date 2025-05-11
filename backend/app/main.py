from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.endpoints import audio, transcription, segments

app = FastAPI(title="Hum2Song API", description="API for Hum2Song application")

# 设置CORS，允许前端访问
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Vue开发服务器默认端口
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 包含API路由
app.include_router(audio.router, prefix="/api/audio", tags=["audio"])
app.include_router(transcription.router, prefix="/api/transcription", tags=["transcription"])
app.include_router(segments.router, prefix="/api/segments", tags=["segments"])

@app.get("/")
async def root():
    return {"message": "Welcome to Hum2Song API!"}
