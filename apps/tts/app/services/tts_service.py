import asyncio
import base64
import os
import tempfile
from typing import Literal

from app.config import get_settings
from app.models.tts import (
    SUPPORTED_VOICES,
    TTSHealthResponse,
    TTSRequest,
    TTSResponse,
    TTSVoice,
)


class TTSServiceError(Exception):
    def __init__(self, code: str, message: str):
        self.code = code
        self.message = message
        super().__init__(message)


class TTSService:
    def __init__(self) -> None:
        self.settings = get_settings()
        self._voices_cache: list[TTSVoice] | None = None

    def _validate_voice(self, voice: str) -> None:
        """Validate that the voice is supported."""
        if voice not in SUPPORTED_VOICES:
            raise TTSServiceError(
                "VOICE_NOT_SUPPORTED",
                f"Voice '{voice}' is not supported. Supported voices: {', '.join(sorted(SUPPORTED_VOICES))}"
            )

    async def synthesize(self, request: TTSRequest) -> TTSResponse:
        """Synthesize text to speech using edge-tts CLI"""
        # Validate voice before calling edge-tts
        self._validate_voice(request.voice)

        tmp_path = None
        try:
            # Create temp file
            with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as f:
                tmp_path = f.name

            # Run edge-tts
            proc = await asyncio.create_subprocess_exec(
                "edge-tts",
                "--voice", request.voice,
                "--text", request.text,
                "--write-media", tmp_path,
                stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.PIPE
            )

            try:
                stdout, stderr = await asyncio.wait_for(
                    proc.communicate(),
                    timeout=self.settings.edge_tts_timeout
                )
            except TimeoutError:
                proc.kill()
                await proc.communicate()
                raise TTSServiceError("TTS_TIMEOUT", "Edge TTS synthesis timed out") from None

            if proc.returncode != 0:
                error_msg = stderr.decode() if stderr else "Unknown error"
                raise TTSServiceError("TTS_FAILED", f"Edge TTS failed: {error_msg}") from None

            # Read and encode audio
            with open(tmp_path, "rb") as wf:
                audio_b64 = base64.b64encode(wf.read()).decode()

            return TTSResponse(audio=audio_b64, format="mp3")

        except TTSServiceError:
            raise
        except FileNotFoundError:
            raise TTSServiceError("TTS_BINARY_NOT_FOUND", "edge-tts not installed. Run: pip install edge-tts") from None
        except Exception as e:
            raise TTSServiceError("TTS_INTERNAL_ERROR", f"Internal error: {str(e)}") from None
        finally:
            if tmp_path and os.path.exists(tmp_path):
                try:
                    os.unlink(tmp_path)
                except OSError:
                    pass

    async def list_voices(self) -> list[TTSVoice]:
        """List available Vietnamese voices from edge-tts"""
        if self._voices_cache is not None:
            return self._voices_cache

        try:
            proc = await asyncio.create_subprocess_exec(
                "edge-tts", "--list-voices",
                stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.PIPE
            )
            stdout, stderr = await proc.communicate()

            if proc.returncode != 0:
                raise TTSServiceError("TTS_LIST_FAILED", f"Failed to list voices: {stderr.decode()}")

            output = stdout.decode()
            voices = self._parse_voices_output(output)

            # Filter Vietnamese voices
            vi_voices = [v for v in voices if v.locale.startswith("vi-")]

            if not vi_voices:
                # Fallback to default voices if parsing fails
                vi_voices = [
                    TTSVoice(
                        id="vi-VN-HoaiMyNeural",
                        locale="vi-VN",
                        language="vi",
                        gender="female",
                        name="Hoài My (Female)"
                    ),
                    TTSVoice(
                        id="vi-VN-NamMinhNeural",
                        locale="vi-VN",
                        language="vi",
                        gender="male",
                        name="Nam Minh (Male)"
                    ),
                ]

            self._voices_cache = vi_voices
            return vi_voices

        except FileNotFoundError:
            raise TTSServiceError("TTS_BINARY_NOT_FOUND", "edge-tts not installed") from None
        except TTSServiceError:
            raise
        except Exception as e:
            raise TTSServiceError("TTS_INTERNAL_ERROR", f"Failed to list voices: {str(e)}") from None

    def _parse_voices_output(self, output: str) -> list[TTSVoice]:
        """Parse edge-tts --list-voices output"""
        voices: list[TTSVoice] = []
        lines = output.strip().split('\n')

        for line in lines:
            if not line.strip() or 'vi-' not in line:
                continue

            # Format: "vi-VN-HoaiMyNeural (vi-VN, Female)"
            parts = line.strip().split()
            if len(parts) < 2:
                continue

            voice_id = parts[0]
            # Parse locale and gender from parentheses
            locale = "vi-VN"
            gender: Literal["female", "male", "neutral"] = "neutral"
            name = voice_id

            # Try to extract more info from the line
            if "(" in line and ")" in line:
                meta = line[line.index("(")+1:line.index(")")]
                meta_parts = [p.strip() for p in meta.split(",")]
                if meta_parts:
                    locale = meta_parts[0]
                if len(meta_parts) > 1:
                    gender_str = meta_parts[1].lower()
                    if "female" in gender_str:
                        gender = "female"
                    elif "male" in gender_str:
                        gender = "male"

                # Generate friendly name
                if "HoaiMy" in voice_id or "Hoài My" in line:
                    name = "Hoài My (Female)"
                elif "NamMinh" in voice_id or "Nam Minh" in line:
                    name = "Nam Minh (Male)"
                else:
                    name = voice_id

            voices.append(TTSVoice(
                id=voice_id,
                locale=locale,
                language="vi",
                gender=gender,
                name=name
            ))

        return voices

    def health_check(self) -> TTSHealthResponse:
        return TTSHealthResponse(
            status="ok",
            service="tts",
            default_voice=self.settings.default_voice,
        )
