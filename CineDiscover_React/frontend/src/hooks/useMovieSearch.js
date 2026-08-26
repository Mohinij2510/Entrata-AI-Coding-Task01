import { useState, useCallback, useEffect } from 'react';
import { searchMovies, getPopularMovies, MovieApiError } from '../services/movieService';

export const SEARCH_STATES = {
  INITIAL: 'INITIAL',
  LOADING: 'LOADING',
  SUCCESS: 'SUCCESS',
  EMPTY: 'EMPTY',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  API_ERROR: 'API_ERROR',
  RATE_LIMIT_ERROR: 'RATE_LIMIT_ERROR'
};

export function useMovieSearch(initialQuery = '') {
  const [query, setQuery] = useState(initialQuery);
  const [submittedQuery, setSubmittedQuery] = useState('');
  const [status, setStatus] = useState(SEARCH_STATES.INITIAL);
  const [results, setResults] = useState([]);
  const [popularMovies, setPopularMovies] = useState([]);
  const [validationError, setValidationError] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Load popular movies for the initial screen
  useEffect(() => {
    let isMounted = true;
    getPopularMovies().then((movies) => {
      if (isMounted) {
        setPopularMovies(movies);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const handleQueryChange = useCallback((newQuery) => {
    setQuery(newQuery);
    if (validationError) {
      setValidationError('');
      if (status === SEARCH_STATES.VALIDATION_ERROR) {
        setStatus(submittedQuery ? (results.length > 0 ? SEARCH_STATES.SUCCESS : SEARCH_STATES.EMPTY) : SEARCH_STATES.INITIAL);
      }
    }
  }, [validationError, status, submittedQuery, results.length]);

  const search = useCallback(async (searchQuery) => {
    const targetQuery = typeof searchQuery === 'string' ? searchQuery : query;
    const trimmed = targetQuery.trim();

    if (!trimmed) {
      setValidationError('Please enter a movie title to search.');
      setStatus(SEARCH_STATES.VALIDATION_ERROR);
      return;
    }

    setValidationError('');
    setErrorMessage('');
    setSubmittedQuery(trimmed);
    setStatus(SEARCH_STATES.LOADING);

    try {
      const data = await searchMovies(trimmed);
      if (data && data.length > 0) {
        setResults(data);
        setStatus(SEARCH_STATES.SUCCESS);
      } else {
        setResults([]);
        setStatus(SEARCH_STATES.EMPTY);
      }
    } catch (err) {
      setResults([]);
      if (err instanceof MovieApiError && err.status === 429) {
        setErrorMessage('Too many requests. Please wait a moment and try again.');
        setStatus(SEARCH_STATES.RATE_LIMIT_ERROR);
      } else {
        setErrorMessage('Unable to load movies. Please check your connection and try again.');
        setStatus(SEARCH_STATES.API_ERROR);
      }
    }
  }, [query]);

  const retry = useCallback(() => {
    if (submittedQuery) {
      search(submittedQuery);
    }
  }, [search, submittedQuery]);

  const reset = useCallback(() => {
    setQuery('');
    setSubmittedQuery('');
    setResults([]);
    setValidationError('');
    setErrorMessage('');
    setStatus(SEARCH_STATES.INITIAL);
  }, []);

  return {
    query,
    setQuery: handleQueryChange,
    submittedQuery,
    status,
    results,
    popularMovies,
    validationError,
    errorMessage,
    search,
    retry,
    reset,
    // Convenience booleans for clean UI conditionals
    isInitial: status === SEARCH_STATES.INITIAL,
    isLoading: status === SEARCH_STATES.LOADING,
    isSuccess: status === SEARCH_STATES.SUCCESS,
    isEmpty: status === SEARCH_STATES.EMPTY,
    isValidationError: status === SEARCH_STATES.VALIDATION_ERROR,
    isApiError: status === SEARCH_STATES.API_ERROR,
    isRateLimitError: status === SEARCH_STATES.RATE_LIMIT_ERROR
  };
}

