import httpx
import tempfile
import os
from app.config import get_settings
from app.services.storage_service import upload_mp3
from app.utils.mp3_metadata import tag_mp3_metadata

settings = get_settings()


def generate_music(
    lyrics: str,
    genre: str,
    singer_voice: str,
    language: str,
    song_length: str,
    song_title: str,
    order_id: str,
) -> list[dict]:
    """Generate 2 music versions using Suno AI (FR-019).

    Returns a list of 2 version dicts with keys: version_label, s3_key, mp3_url.
    Uploads to S3, tags metadata (FR-026), no watermark.
    """
    length_map = {"1min": 60, "2min": 120, "3min": 180}
    duration = length_map.get(song_length, 120)

    # Call Suno AI API to generate 2 versions
    try:
        response = httpx.post(
            f"{settings.suno_api_url}/generate",
            json={
                "lyrics": lyrics,
                "genre": genre or "pop",
                "voice_type": singer_voice,
                "language": language,
                "duration": duration,
                "num_outputs": 2,
            },
            headers={"Authorization": f"Bearer {settings.suno_api_key}"},
            timeout=600,  # 10 minute timeout for generation
        )
        response.raise_for_status()
        result = response.json()
    except Exception as e:
        raise RuntimeError(f"Suno AI generation failed: {e}")

    versions = []
    labels = ["A", "B"]

    for i, audio_data in enumerate(result.get("outputs", [])):
        label = labels[i] if i < len(labels) else chr(65 + i)
        audio_url = audio_data.get("audio_url", "")

        if not audio_url:
            continue

        # Download the MP3 from Suno
        with tempfile.NamedTemporaryFile(suffix=".mp3", delete=False) as tmp:
            audio_response = httpx.get(audio_url, timeout=120)
            tmp.write(audio_response.content)
            tmp_path = tmp.name

        try:
            # Tag MP3 metadata (FR-026)
            tag_mp3_metadata(
                file_path=tmp_path,
                title=f"{song_title} (Version {label})",
                year=str(__import__("datetime").datetime.utcnow().year),
                genre=genre or "Pop",
            )

            # Upload to S3
            s3_key = f"songs/{order_id}/version-{label.lower()}.mp3"
            mp3_url = upload_mp3(tmp_path, s3_key)

            versions.append({
                "version_label": label,
                "s3_key": s3_key,
                "mp3_url": mp3_url,
            })
        finally:
            os.unlink(tmp_path)

    return versions
