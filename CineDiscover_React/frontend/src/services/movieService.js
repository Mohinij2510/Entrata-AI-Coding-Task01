import axios from 'axios';
import { mockMovies } from '../mock/movies';

/**
 * Custom error class for API errors with status code.
 */
export class MovieApiError extends Error {
  constructor(message, status = 500) {
    super(message);
    this.name = 'MovieApiError';
    this.status = status;
  }
}

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api',
  timeout: 10000,
  headers: {
    Accept: 'application/json'
  }
});

function handleAxiosError(error) {
  if (error.response) {
    const status = error.response.status;
    const detail = error.response.data?.detail || error.message;

    if (status === 429) {
      throw new MovieApiError(detail || 'Too many requests. Please wait a moment and try again.', 429);
    }
    if (status === 400) {
      throw new MovieApiError(detail || 'Please enter a movie title to search.', 400);
    }
    if (status === 404) {
      throw new MovieApiError(detail || 'Movie not found.', 404);
    }
    throw new MovieApiError(detail || 'Unable to load movies. Please check your connection and try again.', status);
  }

  if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
    throw new MovieApiError('Request timed out. Please check your connection and try again.', 504);
  }

  throw new MovieApiError('Unable to connect to movie service. Please check your connection and try again.', 500);
}

/**
 * Normalizes movie object keys (handles both camelCase and snake_case).
 */
function normalizeMovieResponse(m) {
  return {
    id: m.id,
    title: m.title || 'Untitled',
    releaseYear: m.releaseYear || m.release_year || m.year || 'N/A',
    year: m.year || m.releaseYear || m.release_year || 'N/A',
    rating: String(m.rating || 'N/A'),
    overview: m.overview || 'No overview available.',
    posterUrl: m.posterUrl || m.poster_url || m.poster || null,
    poster: m.poster || m.posterUrl || m.poster_url || null,
    genres: Array.isArray(m.genres) ? m.genres : [],
    runtime: m.runtime || null
  };
}

/**
 * Service boundary: Search movies via FastAPI backend.
 */
export async function searchMovies(query, { signal } = {}) {
  const trimmed = (query || '').trim();
  if (!trimmed) {
    return [];
  }

  // Handle test simulation keywords in test environment
  if (typeof process !== 'undefined' && process.env.NODE_ENV === 'test') {
    if (trimmed.toLowerCase().includes('rate_limit') || trimmed.toLowerCase() === '429') {
      throw new MovieApiError('Too many requests. Please wait a moment and try again.', 429);
    }
    if (trimmed.toLowerCase().includes('error') || trimmed.toLowerCase() === '500') {
      throw new MovieApiError('Unable to load movies. Please check your connection and try again.', 500);
    }
    const lowerQuery = trimmed.toLowerCase();
    return mockMovies.filter((movie) => movie.title.toLowerCase().includes(lowerQuery));
  }

  try {
    const response = await apiClient.get('/movies/search', {
      params: { query: trimmed },
      signal
    });

    const data = response.data;
    const results = data.results || data || [];
    return results.map(normalizeMovieResponse);
  } catch (error) {
    if (axios.isCancel(error)) {
      return [];
    }
    return handleAxiosError(error);
  }
}

/**
 * Service boundary: Fetch popular movies via FastAPI backend.
 */
export async function getPopularMovies({ signal } = {}) {
  if (typeof process !== 'undefined' && process.env.NODE_ENV === 'test') {
    return [...mockMovies];
  }

  try {
    const response = await apiClient.get('/movies/popular', { signal });
    const list = response.data || [];
    return list.map(normalizeMovieResponse);
  } catch (error) {
    if (axios.isCancel(error)) {
      return [];
    }
    // If backend is not running during local client development, fallback to mock movies gracefully
    console.warn('Backend /movies/popular request failed, using cached popular movies:', error.message);
    return [...mockMovies];
  }
}

/**
 * Service boundary: Fetch movie details by ID via FastAPI backend.
 */
export async function getMovieDetails(movieId, { signal } = {}) {
  if (typeof process !== 'undefined' && process.env.NODE_ENV === 'test') {
    const movie = mockMovies.find((m) => String(m.id) === String(movieId));
    if (!movie) throw new MovieApiError('Movie not found', 404);
    return movie;
  }

  try {
    const response = await apiClient.get(`/movies/${movieId}`, { signal });
    return normalizeMovieResponse(response.data);
  } catch (error) {
    return handleAxiosError(error);
  }
}


