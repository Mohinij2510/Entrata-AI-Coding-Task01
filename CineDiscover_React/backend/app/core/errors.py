from fastapi import Request, status
from fastapi.responses import JSONResponse
import logging

logger = logging.getLogger("cinediscover.errors")


class CineDiscoverException(Exception):
    """Base exception class for application."""
    def __init__(self, message: str, status_code: int = 500):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


class QueryValidationError(CineDiscoverException):
    def __init__(self, message: str = "Please enter a movie title to search."):
        super().__init__(message=message, status_code=status.HTTP_400_BAD_REQUEST)


class TmdbNotFoundError(CineDiscoverException):
    def __init__(self, message: str = "Movie not found."):
        super().__init__(message=message, status_code=status.HTTP_404_NOT_FOUND)


class TmdbRateLimitError(CineDiscoverException):
    def __init__(self, message: str = "Too many requests. Please wait a moment and try again."):
        super().__init__(message=message, status_code=status.HTTP_429_TOO_MANY_REQUESTS)


class TmdbUpstreamError(CineDiscoverException):
    def __init__(self, message: str = "Unable to load movies. Please check your connection and try again."):
        super().__init__(message=message, status_code=status.HTTP_502_BAD_GATEWAY)


class TmdbTimeoutError(CineDiscoverException):
    def __init__(self, message: str = "Request to movie service timed out. Please try again."):
        super().__init__(message=message, status_code=status.HTTP_504_GATEWAY_TIMEOUT)


async def custom_exception_handler(request: Request, exc: CineDiscoverException):
    """Formats CineDiscover exceptions into user-friendly JSON error responses."""
    logger.warning("Handled CineDiscoverException: %s (status: %d)", exc.message, exc.status_code)
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.message, "status_code": exc.status_code}
    )


async def global_exception_handler(request: Request, exc: Exception):
    """Catches unhandled errors and returns friendly safe error without leaking internal traces."""
    logger.error("Unhandled Exception: %s", str(exc), exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "detail": "An unexpected error occurred while processing your request. Please try again.",
            "status_code": 500
        }
    )
