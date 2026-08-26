# Architecture Notes

## Frontend layers

- `pages/`: composes application screens and owns page-level UI state.
- `components/`: reusable UI/presentation units.
- `hooks/`: server-state/data fetching orchestration.
- `services/`: HTTP boundary; no UI rendering logic.
- `mock/`: temporary development fixtures only.
- `types/`: documented data shape used by the UI.

## Why this structure?

It keeps API details out of presentation components. When TMDB is connected, the backend can normalize TMDB's response and the frontend components can continue to consume the same movie view model.

## Planned full-stack architecture

```text
React/Vite
   |
   v
Backend REST API
   |
   +-- Controller/Route
   +-- Movie Service
   +-- TMDB Client
   +-- Validation / Error Mapping
   |
   v
TMDB API
```

The backend will own the TMDB API key and translate external errors (timeout, rate limit, upstream failure) into safe, user-oriented API responses.
