import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, status
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.errors import (
    CineDiscoverException,
    custom_exception_handler,
    global_exception_handler,
)
from app.api.routes.movies import router as movies_router

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("cinediscover.main")


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting CineDiscover API (port %d)", settings.PORT)
    yield
    logger.info("Shutting down CineDiscover API")


app = FastAPI(
    title="CineDiscover Movie API",
    description="REST API layer between CineDiscover discovery frontend and TMDB.",
    version="1.0.0",
    lifespan=lifespan
)

# CORS Middleware setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register Exception Handlers
app.add_exception_handler(CineDiscoverException, custom_exception_handler)
app.add_exception_handler(Exception, global_exception_handler)

# Include API Routers
app.include_router(movies_router, prefix="/api")


@app.get("/api/health", tags=["system"], summary="Health check endpoint")
async def health_check():
    return {
        "status": "healthy",
        "service": "CineDiscover API",
        "tmdb_configured": bool(settings.TMDB_API_KEY)
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host=settings.HOST, port=settings.PORT, reload=settings.DEBUG)
