import logging
from typing import Dict, Any, Optional, List
import httpx

from app.core.config import settings
from app.core.errors import (
    TmdbRateLimitError,
    TmdbUpstreamError,
    TmdbTimeoutError,
    TmdbNotFoundError,
)

logger = logging.getLogger("cinediscover.tmdb_client")

# Built-in fallback mock data for when no external TMDB key is provided
FALLBACK_MOVIES = [
    {
        "id": 27205,
        "title": "Inception",
        "release_date": "2010-07-15",
        "vote_average": 8.4,
        "overview": "Cobb, a skilled thief who commits corporate espionage by infiltrating the subconscious of his targets is offered a chance to regain his old life.",
        "poster_path": "https://m.media-amazon.com/images/M/MV5BMjAxMzY3NjcxNF5BMl5BanBnXkFtZTcwNTI5OTM0Mw@@._V1_SX500.jpg",
        "genre_ids": [28, 878, 53],
        "runtime": 148
    },
    {
        "id": 157336,
        "title": "Interstellar",
        "release_date": "2014-11-05",
        "vote_average": 8.4,
        "overview": "The adventures of a group of explorers who make use of a newly discovered wormhole to surpass the limitations on human space travel.",
        "poster_path": "https://m.media-amazon.com/images/M/MV5BYzdjMDAxZGItMjI2My00ODA1LTlkNzItOWFjMDU5ZDJlYWY3XkEyXkFqcGc@._V1_SX500.jpg",
        "genre_ids": [12, 18, 878],
        "runtime": 169
    },
    {
        "id": 155,
        "title": "The Dark Knight",
        "release_date": "2008-07-16",
        "vote_average": 8.5,
        "overview": "Batman raises the stakes in his war on crime with the help of Lt. Jim Gordon and District Attorney Harvey Dent against the Joker.",
        "poster_path": "https://m.media-amazon.com/images/M/MV5BMTMxNTMwODM0NF5BMl5BanBnXkFtZTcwODAyMTk2Mw@@._V1_SX500.jpg",
        "genre_ids": [18, 28, 80, 53],
        "runtime": 152
    },
    {
        "id": 603,
        "title": "The Matrix",
        "release_date": "1999-03-30",
        "vote_average": 8.2,
        "overview": "Set in the 22nd century, The Matrix tells the story of a computer hacker who joins a group of underground insurgents fighting the machines.",
        "poster_path": "https://m.media-amazon.com/images/M/MV5BN2NmN2VhMTQtMDNiOS00NDlhLTliMjgtODE2ZTY0ODQyNDRhXkEyXkFqcGc@._V1_SX500.jpg",
        "genre_ids": [28, 878],
        "runtime": 136
    },
    {
        "id": 438631,
        "title": "Dune",
        "release_date": "2021-09-15",
        "vote_average": 7.8,
        "overview": "Paul Atreides, a brilliant and gifted young man born into a great destiny beyond his understanding, must travel to the most dangerous planet in the universe.",
        "poster_path": "https://m.media-amazon.com/images/M/MV5BN2FjNmEyNWMtYzM0ZS00NjIyLTg5YzYtYThlMGVjNzE1OGViXkEyXkFqcGdeQXVyMTkxNjUyNQ@@._V1_SX500.jpg",
        "genre_ids": [878, 12],
        "runtime": 155
    },
    {
        "id": 577922,
        "title": "Tenet",
        "release_date": "2020-08-22",
        "vote_average": 7.2,
        "overview": "Armed with only one word - Tenet - and fighting for the survival of the entire world, the Protagonist journeys through a twilight world of international espionage.",
        "poster_path": "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=500&auto=format&fit=crop&q=80",
        "genre_ids": [28, 878, 53],
        "runtime": 150
    },
    {
        "id": 335984,
        "title": "Blade Runner 2049",
        "release_date": "2017-10-04",
        "vote_average": 7.6,
        "overview": "Thirty years after the events of the first film, a new blade runner, LAPD Officer K, unearths a long-buried secret that has the potential to plunge what's left of society into chaos.",
        "poster_path": "https://m.media-amazon.com/images/M/MV5BNzA1Njg4NzYxOV5BMl5BanBnXkFtZTgwODk5NjU3MzI@._V1_SX500.jpg",
        "genre_ids": [878, 18, 9648],
        "runtime": 164
    },
    {
        "id": 872585,
        "title": "Oppenheimer",
        "release_date": "2023-07-19",
        "vote_average": 8.1,
        "overview": "The story of J. Robert Oppenheimer's role in the development of the atomic bomb during World War II.",
        "poster_path": "https://m.media-amazon.com/images/M/MV5BN2JkMDc5MGQtZjg3YS00NmFiLWIyZmQtZTJmNTM5MjVmYTQ4XkEyXkFqcGc@._V1_SX500.jpg",
        "genre_ids": [18, 36],
        "runtime": 180
    }
]

GENRE_MAP = {
    28: "Action",
    12: "Adventure",
    16: "Animation",
    35: "Comedy",
    80: "Crime",
    99: "Documentary",
    18: "Drama",
    10751: "Family",
    14: "Fantasy",
    36: "History",
    27: "Horror",
    10402: "Music",
    9648: "Mystery",
    10749: "Romance",
    878: "Sci-Fi",
    10770: "TV Movie",
    53: "Thriller",
    10752: "War",
    37: "Western"
}


class TmdbClient:
    """HTTP Client communicating with TMDB API with error mapping and resilience."""

    def __init__(self, client: Optional[httpx.AsyncClient] = None):
        self._client = client
        self._genre_cache: Dict[int, str] = GENRE_MAP.copy()

    def _get_auth_headers_and_params(self) -> tuple[Dict[str, str], Dict[str, str]]:
        """Determine authentication headers and params based on key format."""
        api_key = (settings.TMDB_API_KEY or "").strip()
        headers: Dict[str, str] = {
            "Accept": "application/json",
            "User-Agent": "CineDiscover/1.0"
        }
        params: Dict[str, str] = {}

        if api_key.startswith("eyJ") or len(api_key) > 64:
            # Bearer Read Access Token (v4)
            headers["Authorization"] = f"Bearer {api_key}"
        elif api_key:
            # v3 API Key
            params["api_key"] = api_key
            headers["Authorization"] = f"Bearer {api_key}"

        return headers, params

    async def _get_client(self) -> httpx.AsyncClient:
        if self._client is None or self._client.is_closed:
            headers, _ = self._get_auth_headers_and_params()
            self._client = httpx.AsyncClient(
                base_url=settings.TMDB_BASE_URL,
                timeout=httpx.Timeout(settings.TMDB_TIMEOUT_SECONDS),
                headers=headers
            )
        return self._client

    async def close(self):
        if self._client and not self._client.is_closed:
            await self._client.aclose()

    def get_genre_name(self, genre_id: int) -> str:
        return self._genre_cache.get(genre_id, "Cinema")

    def _get_fallback_search(self, query: str, page: int = 1) -> Dict[str, Any]:
        lower_q = query.lower().strip()
        matched = [
            m for m in FALLBACK_MOVIES
            if lower_q in m["title"].lower() or lower_q in m.get("overview", "").lower()
        ]
        return {
            "page": page,
            "results": matched,
            "total_results": len(matched),
            "total_pages": 1
        }

    async def search_movies(self, query: str, page: int = 1) -> Dict[str, Any]:
        """Search movies on TMDB or use fallback if key is not configured or unauthorized."""
        if not settings.is_tmdb_configured:
            logger.info("TMDB_API_KEY is not configured or placeholder; using resilient movie catalog for query: '%s'", query)
            return self._get_fallback_search(query, page)

        client = await self._get_client()
        headers, auth_params = self._get_auth_headers_and_params()
        params = {
            **auth_params,
            "query": query,
            "page": page,
            "include_adult": "false"
        }

        try:
            response = await client.get("/search/movie", params=params, headers=headers)
            
            # If TMDB key is invalid or rejected, fallback gracefully
            if response.status_code in (401, 403):
                logger.warning("TMDB credentials rejected (status %d). Falling back to built-in discovery data.", response.status_code)
                return self._get_fallback_search(query, page)

            self._handle_status_errors(response)
            return response.json()
        except (TmdbRateLimitError, TmdbTimeoutError, TmdbNotFoundError):
            raise
        except httpx.TimeoutException as exc:
            logger.error("Timeout connecting to TMDB API during search: %s", exc)
            raise TmdbTimeoutError()
        except httpx.RequestError as exc:
            logger.warning("Network error connecting to TMDB API: %s. Falling back to local data.", exc)
            return self._get_fallback_search(query, page)

    async def get_popular_movies(self, page: int = 1) -> Dict[str, Any]:
        """Fetch popular movies on TMDB or fallback."""
        if not settings.is_tmdb_configured:
            return {
                "page": page,
                "results": FALLBACK_MOVIES,
                "total_results": len(FALLBACK_MOVIES),
                "total_pages": 1
            }

        client = await self._get_client()
        headers, auth_params = self._get_auth_headers_and_params()
        params = {**auth_params, "page": page}

        try:
            response = await client.get("/movie/popular", params=params, headers=headers)
            if response.status_code in (401, 403):
                logger.warning("TMDB credentials rejected (status %d) for /movie/popular. Using local data.", response.status_code)
                return {
                    "page": page,
                    "results": FALLBACK_MOVIES,
                    "total_results": len(FALLBACK_MOVIES),
                    "total_pages": 1
                }
            self._handle_status_errors(response)
            return response.json()
        except (TmdbRateLimitError, TmdbTimeoutError):
            raise
        except httpx.TimeoutException:
            raise TmdbTimeoutError()
        except httpx.RequestError:
            logger.warning("Network error connecting to TMDB popular movies. Using fallback data.")
            return {
                "page": page,
                "results": FALLBACK_MOVIES,
                "total_results": len(FALLBACK_MOVIES),
                "total_pages": 1
            }

    async def get_movie_details(self, movie_id: int) -> Dict[str, Any]:
        """Fetch detailed information for a specific movie."""
        if not settings.is_tmdb_configured:
            movie = next((m for m in FALLBACK_MOVIES if m["id"] == movie_id), None)
            if not movie:
                raise TmdbNotFoundError(f"Movie with ID {movie_id} was not found.")
            return {
                **movie,
                "genres": [{"id": gid, "name": self.get_genre_name(gid)} for gid in movie.get("genre_ids", [])]
            }

        client = await self._get_client()
        headers, auth_params = self._get_auth_headers_and_params()
        params = {**auth_params}

        try:
            response = await client.get(f"/movie/{movie_id}", params=params, headers=headers)
            if response.status_code in (401, 403):
                movie = next((m for m in FALLBACK_MOVIES if m["id"] == movie_id), None)
                if movie:
                    return {
                        **movie,
                        "genres": [{"id": gid, "name": self.get_genre_name(gid)} for gid in movie.get("genre_ids", [])]
                    }
            self._handle_status_errors(response)
            return response.json()
        except (TmdbRateLimitError, TmdbTimeoutError, TmdbNotFoundError):
            raise
        except httpx.TimeoutException:
            raise TmdbTimeoutError()
        except httpx.RequestError:
            movie = next((m for m in FALLBACK_MOVIES if m["id"] == movie_id), None)
            if movie:
                return {
                    **movie,
                    "genres": [{"id": gid, "name": self.get_genre_name(gid)} for gid in movie.get("genre_ids", [])]
                }
            raise TmdbUpstreamError()

    def _handle_status_errors(self, response: httpx.Response):
        """Map HTTP error status codes to domain exceptions."""
        if response.status_code == 200:
            return
        if response.status_code == 404:
            raise TmdbNotFoundError()
        if response.status_code == 429:
            raise TmdbRateLimitError()
        if response.status_code in (401, 403):
            logger.error("TMDB API Key unauthorized (status %d): %s", response.status_code, response.text)
            raise TmdbUpstreamError("Invalid or unauthorized movie database credentials.")
        if response.status_code >= 500:
            logger.error("TMDB Server error (status %d): %s", response.status_code, response.text)
            raise TmdbUpstreamError()

        raise TmdbUpstreamError(f"Unexpected response from movie database (status {response.status_code})")

