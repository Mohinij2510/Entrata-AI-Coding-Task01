import pytest
from httpx import ASGITransport, AsyncClient
from unittest.mock import patch, AsyncMock
import httpx

from app.main import app
from app.core.errors import (
    TmdbRateLimitError,
    TmdbUpstreamError,
    TmdbTimeoutError,
    TmdbNotFoundError,
)


@pytest.fixture
def anyio_backend():
    return "asyncio"


@pytest.fixture
async def client():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac


@pytest.mark.anyio
async def test_health_check(client):
    response = await client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "service" in data


@pytest.mark.anyio
async def test_search_movies_success(client):
    response = await client.get("/api/movies/search?query=Inception")
    assert response.status_code == 200
    data = response.json()

    assert data["query"] == "Inception"
    assert "results" in data
    assert len(data["results"]) >= 1

    first_movie = data["results"][0]
    assert first_movie["title"] == "Inception"
    assert "releaseYear" in first_movie or "release_year" in first_movie
    assert first_movie["rating"] != ""
    assert isinstance(first_movie["genres"], list)
    assert len(first_movie["genres"]) > 0


@pytest.mark.anyio
async def test_search_movies_empty_query_validation(client):
    response = await client.get("/api/movies/search?query=")
    assert response.status_code == 400
    data = response.json()
    assert data["detail"] == "Please enter a movie title to search."
    assert data["status_code"] == 400


@pytest.mark.anyio
async def test_search_movies_whitespace_query_validation(client):
    response = await client.get("/api/movies/search?query=%20%20%20")
    assert response.status_code == 400
    data = response.json()
    assert data["detail"] == "Please enter a movie title to search."


@pytest.mark.anyio
async def test_search_movies_no_results(client):
    response = await client.get("/api/movies/search?query=nonexistent123xyzmoviesearch")
    assert response.status_code == 200
    data = response.json()
    assert data["results"] == []
    assert data["total_results"] == 0


@pytest.mark.anyio
async def test_get_popular_movies(client):
    response = await client.get("/api/movies/popular")
    assert response.status_code == 200
    movies = response.json()
    assert isinstance(movies, list)
    assert len(movies) > 0
    assert any(m["title"] == "Inception" for m in movies)


@pytest.mark.anyio
async def test_get_movie_details_success(client):
    response = await client.get("/api/movies/27205")
    assert response.status_code == 200
    movie = response.json()
    assert movie["id"] == 27205
    assert movie["title"] == "Inception"
    assert "overview" in movie


@pytest.mark.anyio
async def test_get_movie_details_not_found(client):
    response = await client.get("/api/movies/999999999")
    assert response.status_code == 404
    data = response.json()
    assert "not found" in data["detail"].lower()


@pytest.mark.anyio
async def test_tmdb_rate_limit_error_mapping(client):
    with patch("app.clients.tmdb_client.TmdbClient.search_movies", side_effect=TmdbRateLimitError()):
        response = await client.get("/api/movies/search?query=Inception")
        assert response.status_code == 429
        data = response.json()
        assert "Too many requests" in data["detail"]


@pytest.mark.anyio
async def test_tmdb_upstream_error_mapping(client):
    with patch("app.clients.tmdb_client.TmdbClient.search_movies", side_effect=TmdbUpstreamError()):
        response = await client.get("/api/movies/search?query=Inception")
        assert response.status_code == 502
        data = response.json()
        assert "Unable to load movies" in data["detail"]


@pytest.mark.anyio
async def test_tmdb_timeout_error_mapping(client):
    with patch("app.clients.tmdb_client.TmdbClient.search_movies", side_effect=TmdbTimeoutError()):
        response = await client.get("/api/movies/search?query=Inception")
        assert response.status_code == 504
        data = response.json()
        assert "timed out" in data["detail"]
