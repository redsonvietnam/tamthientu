from unittest.mock import AsyncMock, patch

import pytest
from httpx import ASGITransport, AsyncClient

from app.main import app
from app.models.tts import TTSResponse


@pytest.mark.asyncio
async def test_tts_endpoint_validation():
    """Test request validation"""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Empty text should fail validation
        response = await client.post("/api/tts", json={"text": ""})
        assert response.status_code == 422

        # Missing text should fail
        response = await client.post("/api/tts", json={})
        assert response.status_code == 422


@pytest.mark.asyncio
async def test_tts_endpoint_with_mock():
    mock_response = TTSResponse(audio="base64audio", format="mp3")
    with patch("app.api.tts.tts_service.synthesize", new=AsyncMock(return_value=mock_response)):
        transport = ASGITransport(app=app)
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            response = await client.post("/api/tts", json={
                "text": "Thiên. Trời.",
                "voice": "vi-VN-HoaiMyNeural"
            })
            assert response.status_code == 200
            data = response.json()
            assert data["audio"] == "base64audio"
            assert data["format"] == "mp3"


@pytest.mark.asyncio
async def test_tts_endpoint_error_handling():
    from app.services.tts_service import TTSServiceError
    with patch("app.api.tts.tts_service.synthesize", new=AsyncMock(
        side_effect=TTSServiceError("TTS_FAILED", "Synthesis failed")
    )):
        transport = ASGITransport(app=app)
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            response = await client.post("/api/tts", json={
                "text": "Test",
                "voice": "vi-VN-HoaiMyNeural"
            })
            assert response.status_code == 500
            data = response.json()
            assert "error" in data
            assert data["error"]["code"] == "TTS_FAILED"


@pytest.mark.asyncio
async def test_tts_invalid_voice():
    """Test that invalid voice returns 400 with VOICE_NOT_SUPPORTED error"""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.post("/api/tts", json={
            "text": "Test",
            "voice": "invalid-voice"
        })
        assert response.status_code == 400
        data = response.json()
        assert "error" in data
        assert data["error"]["code"] == "VOICE_NOT_SUPPORTED"
        assert "invalid-voice" in data["error"]["message"]
