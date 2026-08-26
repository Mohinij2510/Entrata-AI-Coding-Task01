/**
 * Movie view model used across the CineDiscover UI.
 * The backend and API adapter normalize TMDB responses into this standardized shape.
 */
export const movieShape = {
  id: 'number | string',
  title: 'string',
  releaseYear: 'string | number',
  rating: 'string | number',
  overview: 'string',
  posterUrl: 'string',
  genres: 'string[]',
  runtime: 'string'
};
