import { useState } from 'react';
import { Star, Film } from 'lucide-react';
import { getReliablePoster } from '../utils/posterFallback';

export default function MovieCard({ movie, onSelect }) {
  const [imageError, setImageError] = useState(false);

  const initialPoster = movie.posterUrl || movie.poster;
  const poster = getReliablePoster(movie.title, initialPoster);
  const year = movie.releaseYear || movie.year || 'N/A';
  const genresList = Array.isArray(movie.genres) ? movie.genres : [];

  return (
    <article
      tabIndex={0}
      role="button"
      aria-label={`View details for ${movie.title}`}
      onClick={() => onSelect(movie)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(movie);
        }
      }}
      className="group glass-card flex flex-col overflow-hidden rounded-xl text-left transition duration-300 hover:-translate-y-1 hover:shadow-2xl focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer h-full"
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-surface-high">
        {poster && !imageError ? (
          <img
            src={poster}
            alt={`${movie.title} poster`}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center p-4 text-center text-outline-variant">
            <Film className="mb-2 h-10 w-10 text-outline" />
            <span className="text-xs font-semibold text-on-surface line-clamp-2">{movie.title}</span>
          </div>
        )}

        {/* Rating Badge */}
        {movie.rating && (
          <div className="absolute right-2 top-2 flex items-center gap-1 rounded bg-black/60 px-2 py-1 text-xs font-semibold text-white backdrop-blur-md border border-white/10">
            <Star className="h-3.5 w-3.5 fill-secondary text-secondary" aria-hidden="true" />
            <span>{movie.rating}</span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-3.5">
        <div>
          <h3 className="font-bold text-on-surface group-hover:text-primary transition-colors line-clamp-1">
            {movie.title}
          </h3>
          <p className="mt-1 text-xs font-medium text-on-surface-variant">
            {year} {genresList.length > 0 && `• ${genresList.slice(0, 2).join(', ')}`}
          </p>
        </div>

        {movie.overview && (
          <p className="mt-2 text-xs leading-5 text-on-surface-variant line-clamp-2-custom">
            {movie.overview}
          </p>
        )}
      </div>
    </article>
  );
}

