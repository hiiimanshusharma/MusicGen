from google.auth.transport import requests as google_requests
from google.oauth2 import id_token
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from jose import jwt

from app.database import get_db
from app.config import get_settings
from app.models.user import User

router = APIRouter(prefix="/api/auth", tags=["Authentication"])
settings = get_settings()


class GoogleAuthRequest(BaseModel):
    id_token: str


class AuthResponse(BaseModel):
    user: dict
    access_token: str


def create_access_token(user_id: str) -> str:
    """Create JWT access token for authenticated user."""
    expires = datetime.utcnow() + timedelta(hours=settings.jwt_expiration_hours)
    payload = {"sub": str(user_id), "exp": expires}
    return jwt.encode(payload, settings.jwt_secret, algorithm=settings.jwt_algorithm)


from fastapi.security import OAuth2PasswordBearer

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/google")

def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
) -> User:
    """Dependency to extract and verify the current user from JWT."""
    import uuid
    try:
        payload = jwt.decode(
            token, settings.jwt_secret, algorithms=[settings.jwt_algorithm]
        )
        user_id_str = payload.get("sub")
        if not user_id_str:
            raise HTTPException(status_code=401, detail="Invalid token")
        
        try:
            user_id = uuid.UUID(user_id_str)
        except ValueError:
            raise HTTPException(status_code=401, detail="Invalid user ID format")
            
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except Exception as e:
        if isinstance(e, HTTPException):
            raise
        raise HTTPException(status_code=401, detail="Authentication required")


@router.post("/google", response_model=AuthResponse)
async def google_auth(request: GoogleAuthRequest, db: Session = Depends(get_db)):
    """Authenticate user via Google SSO (FR-010).

    Verifies Google ID token, creates or retrieves user, returns JWT.
    """
    try:
        # Verify Google ID token
        idinfo = id_token.verify_oauth2_token(
            request.id_token,
            google_requests.Request(),
            settings.google_client_id,
        )

        google_id = idinfo["sub"]
        email = idinfo["email"]
        name = idinfo.get("name", email.split("@")[0])

        # Find or create user
        user = db.query(User).filter(User.google_id == google_id).first()
        if not user:
            user = User(
                google_id=google_id,
                name=name,
                email=email,
            )
            db.add(user)
            db.commit()
            db.refresh(user)

        # Generate JWT
        access_token = create_access_token(str(user.id))

        return AuthResponse(
            user={"id": str(user.id), "name": user.name, "email": user.email},
            access_token=access_token,
        )

    except ValueError:
        raise HTTPException(status_code=401, detail="Invalid Google ID token")
