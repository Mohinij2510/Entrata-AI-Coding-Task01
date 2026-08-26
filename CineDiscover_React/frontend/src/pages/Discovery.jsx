import { useState } from 'react';
import Header from '../components/Header';
import SearchBar from '../components/SearchBar';
import MovieGrid from '../components/MovieGrid';
import LoadingState from '../components/LoadingState';
import StateMessage from '../components/StateMessage';
import MovieDetailModal from '../components/MovieDetailModal';
import BottomNav from '../components/BottomNav';
import { useMovieSearch } from '../hooks/useMovieSearch';

export default function Discovery() {
  const {
    query,
    setQuery,
    submittedQuery,
    results,
    popularMovies,
    validationError,
    errorMessage,
    search,
    retry,
    reset,
    isInitial,
    isLoading,
    isSuccess,
    isEmpty,
    isValidationError,
    isApiError,
    isRateLimitError
  } = useMovieSearch();

  const [selectedMovie, setSelectedMovie] = useState(null);

  const handleSubmit = (event) => {
    event.preventDefault();
    search(query);
  };

  return (
    <div id="discover" className="page-grid min-h-screen bg-surface pb-24 text-on-surface">
      <Header onNavigateHome={reset} />

      <main className="mx-auto max-w-container-max px-5 py-8 md:px-16 md:py-16">
        {/* Hero & Search Section */}
        <section className="flex flex-col items-center text-center">
          <div className="pointer-events-none absolute h-72 w-72 rounded-full bg-primary/10 blur-3xl" aria-hidden="true" />
          <h1 className="relative max-w-3xl text-3xl font-extrabold tracking-tight text-on-surface md:text-5xl lg:text-6xl">
            Discover your next favorite movie
          </h1>
          <p className="relative mt-3.5 max-w-2xl text-sm leading-6 text-on-surface-variant md:text-base">
            Search thousands of movies and explore their stories, ratings, and genres.
          </p>

          <div className="relative mt-8 flex w-full justify-center">
            <SearchBar
              value={query}
              onChange={setQuery}
              onSubmit={handleSubmit}
              onClear={reset}
              error={validationError}
            />
          </div>

          <p className="mt-3 text-xs text-outline">
            Try searching for <span className="text-on-surface-variant font-medium">Inception</span>,{' '}
            <span className="text-on-surface-variant font-medium">Interstellar</span>, or{' '}
            <span className="text-on-surface-variant font-medium">The Dark Knight</span>.
          </p>
        </section>

        {/* Content Section: Driven by search state */}
        <section id="content-area" className="mt-12 md:mt-16">
          {/* INITIAL State: Popular / Recommended Movies */}
          {(isInitial || (isValidationError && !submittedQuery)) && (
            <div>
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-on-surface md:text-2xl">Popular Movies</h2>
                  <p className="mt-1 text-xs text-on-surface-variant">Top rated discoveries to get you started</p>
                </div>
              </div>
              <MovieGrid movies={popularMovies} onSelect={setSelectedMovie} />
            </div>
          )}

          {/* LOADING State */}
          {isLoading && (
            <div>
              <div className="mb-6" aria-live="polite">
                <h2 className="text-xl font-bold text-on-surface md:text-2xl">Searching for movies...</h2>
                <p className="mt-1 text-xs text-on-surface-variant">Fetching matching titles</p>
              </div>
              <LoadingState count={4} />
            </div>
          )}

          {/* SUCCESS State: Results Found */}
          {isSuccess && (
            <div>
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-on-surface md:text-2xl">
                    Results for &ldquo;{submittedQuery}&rdquo;
                  </h2>
                  <p className="mt-1 text-xs text-on-surface-variant">
                    {results.length} {results.length === 1 ? 'movie' : 'movies'} found
                  </p>
                </div>
                <button
                  type="button"
                  onClick={reset}
                  className="text-xs font-semibold text-primary transition hover:underline"
                >
                  Clear search
                </button>
              </div>
              <MovieGrid movies={results} onSelect={setSelectedMovie} />
            </div>
          )}

          {/* EMPTY State: Zero Results */}
          {isEmpty && (
            <StateMessage
              type="empty"
              title="No movies found"
              message={`We couldn't find any movies matching \u201c${submittedQuery}\u201d. Try checking the spelling or searching for another movie title.`}
              actionLabel="Try another search"
              onAction={reset}
            />
          )}

          {/* API_ERROR State: Network / Server Failure */}
          {isApiError && (
            <StateMessage
              type="error"
              title="Unable to load movies"
              message={errorMessage || "We couldn't connect to the movie service. Please check your connection and try again."}
              actionLabel="Try again"
              onAction={retry}
            />
          )}

          {/* RATE_LIMIT_ERROR State: 429 Too Many Requests */}
          {isRateLimitError && (
            <StateMessage
              type="rate_limit"
              title="Rate limit reached"
              message={errorMessage || 'Too many requests. Please wait a moment and try again.'}
              actionLabel="Try again"
              onAction={retry}
            />
          )}
        </section>
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <BottomNav onDiscoverClick={reset} />

      {/* Movie Details Modal */}
      <MovieDetailModal
        movie={selectedMovie}
        onClose={() => setSelectedMovie(null)}
      />
    </div>
  );
}

