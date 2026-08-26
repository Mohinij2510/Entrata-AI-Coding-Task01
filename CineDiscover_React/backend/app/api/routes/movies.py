from typing import List, Optional
from fastapi import APIRouter, Query, Depends, status

from app.schemas.movie import Movie, MovieSearchResponse, ErrorResponse
from app.services.tmdb_service import MovieService

router = APIRouter(prefix="/movies", tags=["movies"])


def get_movie_service() -> MovieService:
    return MovieService()


@router.get(
    "/search",
    response_model=MovieSearchResponse,
    responses={
        400: {"model": ErrorResponse, "description": "Invalid / empty search query"},
        429: {"model": ErrorResponse, "description": "TMDB Rate limit exceeded"},
        502: {"model": ErrorResponse, "description": "TMDB Upstream service failure"},
        504: {"model": ErrorResponse, "description": "TMDB Timeout"}
    },
    summary="Search movies by title"
)
async def search_movies(
    query: Optional[str] = Query(None, description="Movie title search term"),
    page: int = Query(1, ge=1, le=100, description="Page number"),
    service: MovieService = Depends(get_movie_service)
) -> MovieSearchResponse:
    """
    Search movies by title with validation and normalization.
    """
    return await service.search(query=query or "", page=page)


@router.get(
    "/popular",
    response_model=List[Movie],
    summary="Get popular movies"
)
async def get_popular_movies(
    page: int = Query(1, ge=1, le=100, description="Page number"),
    service: MovieService = Depends(get_movie_service)
) -> List[Movie]:
    """
    Get top popular movies for initial discovery screen.
    """
    return await service.get_popular(page=page)


@router.get(
    "/{movie_id}",
    response_model=Movie,
    responses={
        404: {"model": ErrorResponse, "description": "Movie not found"}
    },
    summary="Get movie details"
)
async def get_movie_details(
    movie_id: int,
    service: MovieService = Depends(get_movie_service)
) -> Movie:
    """
    Get detailed information for a specific movie ID.
    """
    return await service.get_details(movie_id=movie_id)
