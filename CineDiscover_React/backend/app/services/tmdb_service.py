import logging
from typing import Dict, Any, List, Optional

from app.core.config import settings
from app.core.errors import QueryValidationError
from app.clients.tmdb_client import TmdbClient
from app.schemas.movie import Movie, MovieSearchResponse

logger = logging.getLogger("cinediscover.service")


class MovieService:
    """Business logic and normalization layer for movies."""

    def __init__(self, tmdb_client: Optional[TmdbClient] = None):
        self.client = tmdb_client or TmdbClient()

    def validate_query(self, query: Optional[str]) -> str:
        """Validate search query before making external requests."""
        if not query or not query.strip():
            raise QueryValidationError("Please enter a movie title to search.")

        cleaned = query.strip()
        if len(cleaned) > 200:
            cleaned = cleaned[:200]
        return cleaned

    def normalize_movie(self, raw: Dict[str, Any]) -> Movie:
        """Transform raw TMDB response object into standardized application Movie view model."""
        movie_id = raw.get("id", 0)
        title = raw.get("title") or raw.get("name") or "Untitled Movie"

        # Release year extraction
        release_date = raw.get("release_date") or raw.get("first_air_date") or ""
        release_year = release_date.split("-")[0] if release_date else "N/A"

        # Rating formatting
        vote_avg = raw.get("vote_average")
        if vote_avg is not None and vote_avg > 0:
            rating = f"{float(vote_avg):.1f}"
        else:
            rating = "N/A"

        # Poster URL formatting
        poster_path = raw.get("poster_path")
        if poster_path:
            if poster_path.startswith("http"):
                poster_url = poster_path
            else:
                poster_url = f"{settings.TMDB_IMAGE_BASE_URL}{poster_path}"
        else:
            poster_url = None

        # Genres resolution
        genres: List[str] = []
        if "genres" in raw and isinstance(raw["genres"], list):
            for g in raw["genres"]:
                if isinstance(g, dict) and "name" in g:
                    genres.append(g["name"])
                elif isinstance(g, str):
                    genres.append(g)
        elif "genre_ids" in raw and isinstance(raw["genre_ids"], list):
            for gid in raw["genre_ids"]:
                genre_name = self.client.get_genre_name(gid)
                if genre_name:
                    genres.append(genre_name)

        if not genres:
            genres = ["Cinema"]

        # Runtime formatting
        runtime_min = raw.get("runtime")
        if runtime_min and isinstance(runtime_min, (int, float)) and runtime_min > 0:
            hours = int(runtime_min) // 60
            mins = int(runtime_min) % 60
            runtime_str = f"{hours}h {mins}m" if hours > 0 else f"{mins}m"
        else:
            runtime_str = None

        overview = raw.get("overview") or "No overview available for this movie."

        return Movie(
            id=movie_id,
            title=title,
            release_year=release_year,
            year=release_year,
            rating=rating,
            overview=overview,
            poster_url=poster_url,
            poster=poster_url,
            genres=genres,
            runtime=runtime_str
        )

    async def search(self, query: str, page: int = 1) -> MovieSearchResponse:
        """Validate input, query TMDB, and return normalized search response."""
        valid_query = self.validate_query(query)
        raw_response = await self.client.search_movies(valid_query, page=page)

        raw_results = raw_response.get("results", [])
        normalized_movies = [self.normalize_movie(item) for item in raw_results]

        return MovieSearchResponse(
            query=valid_query,
            page=raw_response.get("page", page),
            total_results=raw_response.get("total_results", len(normalized_movies)),
            total_pages=raw_response.get("total_pages", 1),
            results=normalized_movies
        )

    async def get_popular(self, page: int = 1) -> List[Movie]:
        """Fetch and normalize popular movies."""
        raw_response = await self.client.get_popular_movies(page=page)
        raw_results = raw_response.get("results", [])
        return [self.normalize_movie(item) for item in raw_results]

    async def get_details(self, movie_id: int) -> Movie:
        """Fetch and normalize movie details by ID."""
        raw_movie = await self.client.get_movie_details(movie_id)
        return self.normalize_movie(raw_movie)
