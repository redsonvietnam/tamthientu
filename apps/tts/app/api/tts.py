from fastapi import APIRouter, status
from fastapi.responses import JSONResponse
from typing import Union

from app.models.tts import TTSErrorResponse, TTSRequest, TTSResponse
from app.services.tts_service import TTSService, TTSServiceError

router = APIRouter(tags=["tts"])
tts_service = TTSService()


@router.post(
    "/tts",
    response_model=TTSResponse,
    responses={
        400: {"model": TTSErrorResponse},
        500: {"model": TTSErrorResponse},
        503: {"model": TTSErrorResponse},
    }
)
async def synthesize(request: TTSRequest) -> Union[TTSResponse, JSONResponse]:
    try:
        return await tts_service.synthesize(request)
    except TTSServiceError as e:
        status_code = status.HTTP_500_INTERNAL_SERVER_ERROR
        if e.code == "TTS_BINARY_NOT_FOUND":
            status_code = status.HTTP_503_SERVICE_UNAVAILABLE
        elif e.code == "VOICE_NOT_SUPPORTED":
            status_code = status.HTTP_400_BAD_REQUEST
        return JSONResponse(
            status_code=status_code,
            content={"error": {"code": e.code, "message": e.message}}
        )
