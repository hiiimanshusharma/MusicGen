import time
from collections import defaultdict

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.auth import router as auth_router
from app.api.categories import router as categories_router
from app.api.songs import router as songs_router
from app.api.orders import router as orders_router
from app.api.dashboard import router as dashboard_router
from app.api.share import router as share_router

app = FastAPI(
    title="MusicGen API",
    description="AI Custom Song Generator Platform",
    version="1.0.0",
)

# ── CORS middleware ─────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Rate Limiting Middleware (T084) ─────────────────────────────────
# Simple in-memory rate limiter: 60 requests/minute per IP
_rate_limit_store: dict[str, list[float]] = defaultdict(list)
RATE_LIMIT = 60
RATE_WINDOW = 60  # seconds


@app.middleware("http")
async def rate_limit_middleware(request: Request, call_next):
    client_ip = request.client.host if request.client else "unknown"
    now = time.time()

    # Clean old entries
    _rate_limit_store[client_ip] = [
        t for t in _rate_limit_store[client_ip] if now - t < RATE_WINDOW
    ]

    if len(_rate_limit_store[client_ip]) >= RATE_LIMIT:
        return JSONResponse(
            status_code=429,
            content={"detail": "Too many requests. Please try again later."},
        )

    _rate_limit_store[client_ip].append(now)
    response = await call_next(request)
    return response


# ── Global Error Handlers (T083) ────────────────────────────────────
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={
            "detail": "An unexpected error occurred. Please try again.",
            "error_type": type(exc).__name__,
        },
    )


@app.exception_handler(404)
async def not_found_handler(request: Request, exc):
    return JSONResponse(
        status_code=404,
        content={"detail": "The requested resource was not found."},
    )


# ── Register all API routers ────────────────────────────────────────
app.include_router(auth_router)
app.include_router(categories_router)
app.include_router(songs_router)
app.include_router(orders_router)
app.include_router(dashboard_router)
app.include_router(share_router)


@app.get("/api/health")
async def health_check():
    return {"status": "ok", "service": "musicgen-api"}

