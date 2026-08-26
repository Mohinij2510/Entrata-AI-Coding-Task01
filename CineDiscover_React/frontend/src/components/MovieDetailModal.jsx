import { useEffect, useState } from 'react';
import { X, Star, Film, Clock } from 'lucide-react';
import { getReliablePoster } from '../utils/posterFallback';

export default function MovieDetailModal({ movie, onClose }) {
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [movie]);

  useEffect(() => {
    if (!movie) return;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    // Prevent background scrolling when modal is active
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [movie, onClose]);

  if (!movie) return null;

  const initialPoster = movie.posterUrl || movie.poster;
  const poster = getReliablePoster(movie.title, initialPoster);
  const year = movie.releaseYear || movie.year || 'N/A';
  const genresList = Array.isArray(movie.genres) ? movie.genres : [];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="movie-detail-title"
      aria-describedby="movie-detail-overview"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-0 backdrop-blur-md transition-opacity md:items-center md:p-6"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-2xl border border-outline-variant/60 bg-surface p-6 shadow-2xl md:rounded-2xl md:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close movie details"
          className="absolute right-4 top-4 rounded-full bg-surface-container-high/80 p-2 text-on-surface transition hover:bg-primary hover:text-on-primary focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid gap-6 sm:grid-cols-[240px_1fr] md:gap-8">
          {/* Poster Column */}
          <div className="mx-auto w-full max-w-[240px]">
            <div className="relative aspect-[2/3] w-full overflow-hidden rounded-xl bg-surface-high shadow-lg">
              {poster && !imageError ? (
                <img
                  src={poster}
                  alt={`${movie.title} poster`}
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-outline">
                  <Film className="mb-3 h-14 w-14" />
                  <span className="text-sm font-semibold text-on-surface">{movie.title}</span>
                </div>
              )}
            </div>
          </div>

          {/* Details Column */}
          <div className="flex flex-col justify-start">
            <h2 id="movie-detail-title" className="text-2xl font-extrabold tracking-tight text-on-surface md:text-3xl">
              {movie.title}{' '}
              <span className="text-xl font-normal text-on-surface-variant md:text-2xl">
                ({year})
              </span>
            </h2>

            {/* Badges & Meta */}
            <div className="mt-3.5 flex flex-wrap items-center gap-3 text-sm text-on-surface-variant">
              {movie.rating && (
                <span className="flex items-center gap-1.5 rounded-md bg-surface-container-high px-2.5 py-1 font-semibold text-on-surface">
                  <Star className="h-4 w-4 fill-secondary text-secondary" aria-hidden="true" />
                  <span>{movie.rating} / 10</span>
                </span>
              )}
              {movie.runtime && (
                <span className="flex items-center gap-1.5 rounded-md bg-surface-container-high px-2.5 py-1 font-medium text-on-surface-variant">
                  <Clock className="h-4 w-4 text-outline" aria-hidden="true" />
                  <span>{movie.runtime}</span>
                </span>
              )}
            </div>

            {/* Genres */}
            {genresList.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {genresList.map((genre) => (
                  <span
                    key={genre}
                    className="rounded-full border border-outline-variant/60 bg-surface-high/60 px-3 py-1 text-xs font-semibold text-primary"
                  >
                    {genre}
                  </span>
                ))}
              </div>
            )}

            {/* Overview */}
            <div className="mt-6">
              <h3 className="text-sm font-bold uppercase tracking-wider text-outline">
                Overview
              </h3>
              <p id="movie-detail-overview" className="mt-2 text-sm leading-relaxed text-on-surface-variant md:text-base">
                {movie.overview || 'No overview available for this movie.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

