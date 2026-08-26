import MovieCard from './MovieCard';

export default function MovieGrid({ movies = [], onSelect }) {
  if (!movies || movies.length === 0) return null;

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 gap-y-6 md:gap-6">
      {movies.map((movie) => (
        <MovieCard key={movie.id} movie={movie} onSelect={onSelect} />
      ))}
    </div>
  );
}
