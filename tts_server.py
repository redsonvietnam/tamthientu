# tts_server.py - Edge TTS (Microsoft Neural Voices)
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import base64
import tempfile
import os
import asyncio

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class TTSRequest(BaseModel):
    text: str
    voice: str = "vi-VN-HoaiMyNeural"  # vi-VN-HoaiMyNeural (nữ), vi-VN-NamMinhNeural (nam)

@app.post("/tts")
async def synthesize(req: TTSRequest):
    with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as f:
        tmp_path = f.name
    try:
        proc = await asyncio.create_subprocess_exec(
            "edge-tts",
            "--voice", req.voice,
            "--text", req.text,
            "--write-media", tmp_path,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE
        )
        await proc.communicate()
        
        with open(tmp_path, "rb") as wf:
            audio_b64 = base64.b64encode(wf.read()).decode()
        return {"audio": audio_b64, "format": "mp3"}
    finally:
        if os.path.exists(tmp_path):
            os.unlink(tmp_path)

@app.get("/voices")
async def list_voices():
    proc = await asyncio.create_subprocess_exec(
        "edge-tts", "--list-voices",
        stdout=asyncio.subprocess.PIPE
    )
    out, _ = await proc.communicate()
    return {"voices": out.decode()}

@app.get("/health")
async def health():
    return {"status": "ok", "engine": "edge-tts", "default_voice": "vi-VN-HoaiMyNeural"}