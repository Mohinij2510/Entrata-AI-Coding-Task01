from typing import List, Optional
from pydantic import BaseModel, ConfigDict, Field


class Movie(BaseModel):
    """Standardized application Movie view model consumed by frontend."""
    id: int
    title: str
    release_year: Optional[str] = Field(default="N/A", serialization_alias="releaseYear")
    year: Optional[str] = Field(default="N/A")
    rating: str = Field(default="N/A")
    overview: str = Field(default="")
    poster_url: Optional[str] = Field(default=None, serialization_alias="posterUrl")
    poster: Optional[str] = Field(default=None)
    genres: List[str] = Field(default_factory=list)
    runtime: Optional[str] = Field(default=None)

    model_config = ConfigDict(populate_by_name=True)


class MovieSearchResponse(BaseModel):
    """Paginated search response."""
    query: str
    page: int = 1
    total_results: int = 0
    total_pages: int = 1
    results: List[Movie] = Field(default_factory=list)


class ErrorResponse(BaseModel):
    """Standard error response."""
    detail: str
    status_code: int
