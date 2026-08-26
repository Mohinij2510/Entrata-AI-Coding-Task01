import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MovieCard from './MovieCard';

const sampleMovie = {
  id: 1,
  title: 'Inception',
  releaseYear: '2010',
  rating: '8.8',
  genres: ['Action', 'Sci-Fi', 'Thriller'],
  overview: 'A thief who steals corporate secrets through dream-sharing technology.',
  posterUrl: 'https://image.tmdb.org/t/p/w500/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg'
};

describe('MovieCard component', () => {
  test('renders movie title, release year, rating, genres, overview and poster', () => {
    const onSelect = vi.fn();
    render(<MovieCard movie={sampleMovie} onSelect={onSelect} />);

    expect(screen.getByText('Inception')).toBeInTheDocument();
    expect(screen.getByText(/2010/)).toBeInTheDocument();
    expect(screen.getByText('8.8')).toBeInTheDocument();
    expect(screen.getByText(/Action, Sci-Fi/)).toBeInTheDocument();
    expect(screen.getByText(/A thief who steals/)).toBeInTheDocument();

    const img = screen.getByAltText('Inception poster');
    expect(img).toBeInTheDocument();
    expect(img.getAttribute('src')).toBeTruthy();
  });

  test('calls onSelect when card is clicked', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<MovieCard movie={sampleMovie} onSelect={onSelect} />);

    await user.click(screen.getByRole('button', { name: /View details for Inception/i }));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith(sampleMovie);
  });

  test('calls onSelect when activated via keyboard (Enter key)', () => {
    const onSelect = vi.fn();
    render(<MovieCard movie={sampleMovie} onSelect={onSelect} />);

    const card = screen.getByRole('button', { name: /View details for Inception/i });
    fireEvent.keyDown(card, { key: 'Enter', code: 'Enter' });
    expect(onSelect).toHaveBeenCalledWith(sampleMovie);
  });
});

