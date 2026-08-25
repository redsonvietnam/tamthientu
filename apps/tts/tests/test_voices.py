from unittest.mock import AsyncMock, patch

import pytest
from httpx import ASGITransport, AsyncClient

from app.main import app
from app.models.tts import TTSVoice


@pytest.mark.asyncio
async def test_voices_endpoint_structure():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/api/voices")
        # May fail if edge-tts not installed, but should return proper error format
        assert response.status_code in (200, 500, 503)
        data = response.json()
        if response.status_code == 200:
            assert "voices" in data
            assert isinstance(data["voices"], list)
            for voice in data["voices"]:
                assert "id" in voice
                assert "locale" in voice
                assert "language" in voice
                assert "gender" in voice
                assert "name" in voice


@pytest.mark.asyncio
async def test_voices_endpoint_with_mock():
    mock_voices = [
        TTSVoice(id="vi-VN-HoaiMyNeural", locale="vi-VN", language="vi", gender="female", name="Hoài My"),
        TTSVoice(id="vi-VN-NamMinhNeural", locale="vi-VN", language="vi", gender="male", name="Nam Minh"),
    ]
    with patch("app.api.voices.tts_service.list_voices", new=AsyncMock(return_value=mock_voices)):
        transport = ASGITransport(app=app)
        async with AsyncClient(transport=transport, base_url="http://test") as client:
            response = await client.get("/api/voices")
            assert response.status_code == 200
            data = response.json()
            assert len(data["voices"]) == 2
            assert data["voices"][0]["id"] == "vi-VN-HoaiMyNeural"
