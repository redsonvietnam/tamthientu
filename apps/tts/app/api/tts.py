from fastapi import APIRouter, HTTPException, status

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
    }
)
async def synthesize(request: TTSRequest):
    try:
        return await tts_service.synthesize(request)
    except TTSServiceError as e:
        status_code = status.HTTP_500_INTERNAL_SERVER_ERROR
        if e.code == "TTS_BINARY_NOT_FOUND":
            status_code = status.HTTP_503_SERVICE_UNAVAILABLE
        raise HTTPException(
            status_code=status_code,
            detail={"error": {"code": e.code, "message": e.message}}
        ) from None
