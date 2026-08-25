from fastapi import APIRouter, status
from fastapi.responses import JSONResponse
from typing import Union

from app.models.tts import TTSVoicesResponse
from app.services.tts_service import TTSService, TTSServiceError

router = APIRouter(tags=["voices"])
tts_service = TTSService()


@router.get("/voices", response_model=TTSVoicesResponse)
async def list_voices() -> Union[TTSVoicesResponse, JSONResponse]:
    try:
        voices = await tts_service.list_voices()
        return TTSVoicesResponse(voices=voices)
    except TTSServiceError as e:
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={"error": {"code": e.code, "message": e.message}}
        )
