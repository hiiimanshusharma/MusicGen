import boto3
from botocore.exceptions import ClientError
from app.config import get_settings

settings = get_settings()

s3_client = boto3.client(
    "s3",
    aws_access_key_id=settings.aws_access_key_id,
    aws_secret_access_key=settings.aws_secret_access_key,
    region_name=settings.aws_region,
)


def upload_mp3(file_path: str, s3_key: str) -> str:
    """Upload an MP3 file to S3 and return the public URL.

    Args:
        file_path: Local path to the MP3 file
        s3_key: S3 object key (e.g., 'songs/ORD-2026-000384/version-a.mp3')

    Returns:
        Public URL of the uploaded file
    """
    s3_client.upload_file(
        file_path,
        settings.s3_bucket_name,
        s3_key,
        ExtraArgs={"ContentType": "audio/mpeg"},
    )
    return f"https://{settings.s3_bucket_name}.s3.{settings.aws_region}.amazonaws.com/{s3_key}"


def download_mp3(s3_key: str, local_path: str) -> None:
    """Download an MP3 file from S3 to a local path."""
    s3_client.download_file(settings.s3_bucket_name, s3_key, local_path)


def generate_presigned_url(s3_key: str, expiration: int = 3600) -> str:
    """Generate a presigned URL for secure MP3 download.

    Args:
        s3_key: S3 object key
        expiration: URL expiration in seconds (default 1 hour)

    Returns:
        Presigned download URL
    """
    try:
        url = s3_client.generate_presigned_url(
            "get_object",
            Params={"Bucket": settings.s3_bucket_name, "Key": s3_key},
            ExpiresIn=expiration,
        )
        return url
    except ClientError:
        return ""
