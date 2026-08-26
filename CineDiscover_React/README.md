# CineDiscover — Movie Discovery Application

CineDiscover is a full-stack movie discovery application built with **React/Vite**, **FastAPI**, and **TMDB (The Movie Database)**. It provides a discovery experience for exploring popular movies, searching titles, viewing rich movie details, and handling all real-world edge cases (loading skeletons, empty results, input validation, network errors, and rate limits).

---

## Features

- 🔍 **Title Search**: Search thousands of movies with real-time feedback.
- 🎬 **Popular Movies**: Explore top-rated discoveries on initial load.
- 📱 **Movie Details Modal**: Full details including high-res poster, release year, rating, runtime, genres, and storyline overview.
- 🛡️ **Comprehensive Application States**:
  - `INITIAL`: Prominent search bar, helper hints, and popular movies grid.
  - `LOADING`: Responsive animated skeleton cards with accessibility live-regions.
  - `SUCCESS`: Search results with query header and count summary.
  - `EMPTY`: Friendly "No movies found" message with guidance and search reset action.
  - `VALIDATION_ERROR`: Inline ARIA alert ("Please enter a movie title to search.") preventing unnecessary network requests.
  - `API_ERROR`: Friendly network/server error with "Try again" retry mechanism.
  - `RATE_LIMIT_ERROR`: Dedicated rate-limit message ("Too many requests. Please wait a moment and try again.") with retry capability.
- 🎨 **Responsive Dark Mode UI**: Mobile, tablet, and desktop layout matching the Stitch glassmorphism visual design.
- 🔒 **Secure Architecture**: Server-side TMDB API key isolation. The API key is never exposed to the client browser.
- 🧪 **Comprehensive Automated Testing**: 100% passing test suites across frontend (Vitest + React Testing Library) and backend (Pytest + AsyncClient).

---

## Tech Stack

### Frontend
- **React 19** & **Vite 7**
- **Tailwind CSS 3** (Custom dark glassmorphic theme)
- **React Router 7**
- **Axios** & **TanStack Query**
- **Lucide React** (Icons)
- **Vitest** & **React Testing Library**

### Backend
- **Python 3.11+**
- **FastAPI**
- **Pydantic v2** & **pydantic-settings**
- **HTTPX** (Async client for TMDB)
- **Uvicorn**
- **Pytest** & **pytest-asyncio**

### External API
- **The Movie Database (TMDB) API v3** & TMDB Image Service

---

## Architecture

```text
React Frontend (Port 5173)
      │
      │  HTTP REST (Axios / TanStack Query)
      ▼
FastAPI Backend (Port 8000)
      │
      ├── API Router (/api/movies)
      │      └── /search, /popular, /{movie_id}, /health
      ├── Movie Service
      │      └── Input validation, business logic, normalization
      ├── TMDB Client
      │      └── Async HTTPX client, timeouts, error & status mapping
      ▼
TMDB REST API (api.themoviedb.org/3)
```

### Why this architecture?
1. **Security**: The TMDB API key is kept strictly server-side in environment variables and never leaked to the client browser.
2. **Separation of Concerns**: Frontend components consume a normalized application `Movie` model (`id`, `title`, `releaseYear`, `rating`, `overview`, `posterUrl`, `genres`, `runtime`) and remain decoupled from TMDB's raw payload format.
3. **Resilience**: The backend client catches upstream TMDB timeouts, 429 rate limits, and 500 server errors, converting them into standardized, user-friendly responses.

---

## Project Structure

```text
CineDiscover_React/
├── backend/                     # FastAPI Backend
│   ├── app/
│   │   ├── api/
│   │   │   └── routes/
│   │   │       └── movies.py    # Route handlers for search, popular, details
│   │   ├── clients/
│   │   │   └── tmdb_client.py   # Async HTTP client communicating with TMDB
│   │   ├── core/
│   │   │   ├── config.py        # Pydantic Settings & environment config
│   │   │   └── errors.py        # Custom exceptions and exception handlers
│   │   ├── schemas/
│   │   │   └── movie.py         # Pydantic Movie models and response schemas
│   │   ├── services/
│   │   │   └── tmdb_service.py  # Business logic & TMDB response normalization
│   │   └── main.py              # FastAPI app initialization, CORS, lifespan
│   ├── tests/
│   │   └── test_movies_api.py   # Pytest API integration and error mapping tests
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/                    # React / Vite Frontend
│   ├── src/
│   │   ├── components/          # Reusable presentation components
│   │   │   ├── Header.jsx
│   │   │   ├── SearchBar.jsx
│   │   │   ├── MovieGrid.jsx
│   │   │   ├── MovieCard.jsx
│   │   │   ├── MovieDetailModal.jsx
│   │   │   ├── LoadingState.jsx
│   │   │   ├── StateMessage.jsx
│   │   │   └── BottomNav.jsx
│   │   ├── hooks/
│   │   │   └── useMovieSearch.js# Orchestrates search state and transitions
│   │   ├── pages/
│   │   │   └── Discovery.jsx    # Main discovery screen composition
│   │   ├── services/
│   │   │   └── movieService.js  # Frontend HTTP boundary (Axios)
│   │   ├── mock/
│   │   │   └── movies.js        # Fallback/test movie dataset
│   │   ├── types/
│   │   │   └── movie.js         # Movie model documentation
│   │   └── index.css
│   └── package.json
│
├── prompt.md                    # AI Prompt Engineering Documentation
└── README.md
```

---

## Environment Variables

### Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env`:
```bash
cp backend/.env.example backend/.env
```
Configure:
```env
TMDB_API_KEY=your_tmdb_api_key_here
TMDB_BASE_URL=https://api.themoviedb.org/3
TMDB_IMAGE_BASE_URL=https://image.tmdb.org/t/p/w500
HOST=127.0.0.1
PORT=8000
ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

> **Note:** If `TMDB_API_KEY` is not provided, the backend seamlessly uses realistic built-in fallback data (including *Inception*, *Interstellar*, *The Dark Knight*, *The Matrix*, *Dune*, *Tenet*, *Blade Runner 2049*, and *Oppenheimer*) so the application runs immediately.

### Frontend (`frontend/.env`)
Copy `frontend/.env.example` to `frontend/.env`:
```env
VITE_API_BASE_URL=http://localhost:8000/api
```

---

## Running the Application

### 1. Start the Backend API
```bash
# From project root
npm run backend:dev

# Or directly with uvicorn
uvicorn app.main:app --app-dir backend --reload --port 8000
```
Backend API will be accessible at: `http://localhost:8000`  
Interactive API Docs (Swagger): `http://localhost:8000/docs`

### 2. Start the Frontend Application
```bash
# From project root
npm run frontend:dev

# Or from frontend folder
cd frontend
npm run dev
```
Frontend will be accessible at: `http://localhost:5173`

---

## API Documentation

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/movies/search?query=Inception&page=1` | `GET` | Search movies by title |
| `/api/movies/popular?page=1` | `GET` | Fetch popular movies |
| `/api/movies/{movie_id}` | `GET` | Fetch detailed movie metadata |
| `/api/health` | `GET` | System health check and TMDB status |

---

## Running Tests

### Run all tests (Frontend + Backend)
```bash
npm test
```

### Run Frontend Unit Tests
```bash
npm run frontend:test
```
*Runs 20 unit tests across components, hooks, and page integration.*

### Run Backend Pytest Tests
```bash
npm run backend:test
```
*Runs 11 async integration and error mapping tests.*

---

## Error Handling & Edge Cases

| Scenario | Handled By | User Feedback |
| :--- | :--- | :--- |
| Empty / whitespace search | `useMovieSearch` & Backend Route | "Please enter a movie title to search." (Inline ARIA alert) |
| No movies matched | Backend & `StateMessage` | "No movies found" with "Try another search" button |
| TMDB 429 Rate Limit | `TmdbClient` / `errors.py` | "Too many requests. Please wait a moment and try again." |
| Upstream TMDB failure | `TmdbClient` / `errors.py` | "Unable to load movies. Please check your connection and try again." |
| Network Timeout | `TmdbClient` / `errors.py` | "Request timed out. Please check your connection and try again." |
| Broken poster image | `MovieCard` / `MovieDetailModal` | Graceful fallback placeholder card with title & film icon |

---

## AI Implementation

This project was developed with **Google DeepMind Antigravity** using a milestone-driven engineering approach. See [`prompt.md`](./prompt.md) for the complete prompt engineering log.

---

## Trade-offs & Future Work

- **Prioritized**: Robust error handling, accessible UX states, test coverage, resilient responsive design, clean separation of layers.
- **Future Enhancements**:
  - Server-side response caching with Redis for high-traffic movie queries.
  - Infinite scroll / pagination UI for browsing thousands of search results.
  - User watchlists and favoriting stored in a database (e.g. PostgreSQL).
