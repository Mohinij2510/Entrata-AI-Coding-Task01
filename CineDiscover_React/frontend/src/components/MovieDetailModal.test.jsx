import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import MovieDetailModal from './MovieDetailModal';

const sampleMovie = {
  id: 1,
  title: 'Inception',
  releaseYear: '2010',
  rating: '8.8',
  runtime: '2h 28m',
  genres: ['Action', 'Sci-Fi', 'Thriller'],
  overview: 'A thief who steals corporate secrets through the use of dream-sharing technology.',
  posterUrl: 'https://image.tmdb.org/t/p/w500/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg'
};

describe('MovieDetailModal component', () => {
  test('does not render when movie is null', () => {
    const { container } = render(<MovieDetailModal movie={null} onClose={vi.fn()} />);
    expect(container).toBeEmptyDOMElement();
  });

  test('renders full movie details including title, year, rating, runtime, genres, and overview', () => {
    render(<MovieDetailModal movie={sampleMovie} onClose={vi.fn()} />);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute('aria-modal', 'true');

    expect(screen.getByRole('heading', { name: /Inception/i })).toBeInTheDocument();
    expect(screen.getByText('(2010)')).toBeInTheDocument();
    expect(screen.getByText(/8.8 \/ 10/)).toBeInTheDocument();
    expect(screen.getByText('2h 28m')).toBeInTheDocument();
    expect(screen.getByText('Action')).toBeInTheDocument();
    expect(screen.getByText('Sci-Fi')).toBeInTheDocument();
    expect(screen.getByText('Thriller')).toBeInTheDocument();
    expect(screen.getByText(/A thief who steals corporate secrets/)).toBeInTheDocument();
  });

  test('calls onClose when close button is clicked', async () => {
    const user = userEvent.setup();
    const handleClose = vi.fn();
    render(<MovieDetailModal movie={sampleMovie} onClose={handleClose} />);

    const closeBtn = screen.getByRole('button', { name: /close movie details/i });
    await user.click(closeBtn);
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  test('calls onClose when pressing Escape key', () => {
    const handleClose = vi.fn();
    render(<MovieDetailModal movie={sampleMovie} onClose={handleClose} />);

    fireEvent.keyDown(window, { key: 'Escape', code: 'Escape' });
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  test('calls onClose when clicking outside the dialog content on the backdrop', async () => {
    const user = userEvent.setup();
    const handleClose = vi.fn();
    render(<MovieDetailModal movie={sampleMovie} onClose={handleClose} />);

    const backdrop = screen.getByRole('dialog');
    await user.click(backdrop);
    expect(handleClose).toHaveBeenCalledTimes(1);
  });
});
