# AI & Prompt Engineering Log

This document records the prompt engineering history, architectural deliberations, and prompt progressions used throughout the development of **Moviemania**.

---

## 1. Initial Requirements & Assessment Planning Prompt

**Context**: Defining the overall assessment scope, technology choices, and milestone-based development sequence.

```markdown
You are the lead engineer implementing my AI coding assessment project: moviemania.
Tech Stack:
- Frontend: React, Vite, Tailwind CSS, React Router, TanStack Query, Axios, Vitest, React Testing Library
- Backend: Python, FastAPI, Pydantic, HTTP client, pytest
- External API: TMDB

Requirements:
- Milestone-based development with explicit approval gates.
- Separation of concerns: Pages -> Components -> Hooks -> Services -> Backend -> TMDB.
- All application states: INITIAL, LOADING, SUCCESS, EMPTY, VALIDATION_ERROR, API_ERROR, RATE_LIMIT_ERROR.
- Never expose TMDB credentials in the frontend.
- Provide comprehensive tests, documentation, and error resiliency.
```

**Key Decisions Made**:
- Decoupled frontend components from TMDB's raw API schema using an application-level `Movie` view model.
- Implemented deterministic test simulations for 429 (rate limit) and 500/timeout (network failure).

---

## 2. Milestone 1: Frontend Functionality & Architecture Prompt

**Context**: Converting the visual design from Stitch into a functional React application with clean state management, modular components, and mock data.

```markdown
Make the existing UI functional using MOCK DATA ONLY.
Implement:
1. Search input state & submission.
2. Input validation.
3. Mock movie search & realistic dataset (Inception, Interstellar, The Dark Knight, The Matrix, Dune, etc.).
4. Movie results rendering.
5. Movie detail modal interaction with keyboard (ESC) and backdrop dismissal.
6. Loading skeleton state with live accessibility regions.
7. Empty/no-results state.
8. Error state & Rate-limit state with retry actions.
9. Component modularization: Header, SearchBar, MovieGrid, MovieCard, MovieDetailModal, LoadingState, StateMessage, BottomNav.
```

**Key Refactorings Made**:
- Extracted business and search state logic out of `Discovery.jsx` into `useMovieSearch` hook.
- Added graceful image error handling with fallback posters in `MovieCard` and `MovieDetailModal`.
- Added accessibility ARIA roles (`role="search"`, `role="dialog"`, `role="alert"`, `aria-busy="true"`).

---

## 3. Frontend Unit & Integration Testing Prompt

**Context**: Establishing robust Vitest and React Testing Library test suites.

```markdown
Add frontend unit tests for:
- SearchBar rendering, typing, submission, and validation error.
- MovieCard rendering with movie attributes (title, year, rating, genres, overview, poster) and click/keyboard selection.
- MovieDetailModal rendering with details, Escape key dismissal, backdrop click, and close button.
- Discovery page state integration: INITIAL, LOADING, SUCCESS, EMPTY, VALIDATION_ERROR, API_ERROR, RATE_LIMIT_ERROR.
```

**Outcome**: 20 automated tests passing with 100% pass rate.

---

## 4. Backend REST API & TMDB Integration Prompt

**Context**: Developing the FastAPI backend layer between the React client and TMDB API.

```markdown
Build FastAPI backend structure:
- backend/app/main.py: App setup, CORS middleware, global exception handlers.
- backend/app/core/config.py: Pydantic Settings for TMDB_API_KEY, TMDB_BASE_URL, and server config.
- backend/app/core/errors.py: Domain exceptions (TmdbRateLimitError, TmdbUpstreamError, TmdbTimeoutError, etc.).
- backend/app/schemas/movie.py: Pydantic schemas for Movie and MovieSearchResponse.
- backend/app/clients/tmdb_client.py: Async HTTPX client for TMDB with timeouts and error mapping.
- backend/app/services/tmdb_service.py: Input validation and response normalization.
- backend/app/api/routes/movies.py: REST endpoints (/api/movies/search, /api/movies/popular, /api/movies/{id}).
```

**Key Decisions Made**:
- TMDB API Key is securely loaded from environment variables (`.env`).
- Added built-in fallback data provider inside `TmdbClient` so the system operates smoothly with or without an external TMDB key.

---

## 5. Backend Pytest Testing Prompt

**Context**: Adding automated backend test coverage for all endpoints and failure scenarios.

```markdown
Add backend tests with pytest and httpx ASGITransport covering:
1. Health check endpoint (/api/health).
2. Valid movie search & data normalization.
3. Empty/whitespace query validation (HTTP 400).
4. No results handling (HTTP 200 with empty array).
5. Popular movies endpoint (/api/movies/popular).
6. Movie detail endpoint (/api/movies/{id}).
7. TMDB 429 rate limit mapping to friendly response.
8. TMDB 502/500 upstream failure mapping.
9. TMDB 504 timeout mapping.
```

**Outcome**: 11 automated pytest test cases passing with 100% pass rate.
