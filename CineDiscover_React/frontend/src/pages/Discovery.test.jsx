import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import Discovery from './Discovery';

function renderPage() {
  return render(
    <BrowserRouter>
      <Discovery />
    </BrowserRouter>
  );
}

const setupUser = () => userEvent.setup({ delay: null });

describe('Discovery Page - Milestone 1 Frontend Functionality', () => {
  test('renders initial state with hero title, search bar, and popular movies', async () => {
    renderPage();

    expect(screen.getByRole('heading', { level: 1, name: /discover your next favorite movie/i })).toBeInTheDocument();
    expect(screen.getByRole('searchbox', { name: /search movies by title/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Search' })).toBeInTheDocument();

    expect(await screen.findByRole('heading', { name: /popular movies/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Inception' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Interstellar' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'The Dark Knight' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'The Matrix' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Dune' })).toBeInTheDocument();
  });

  test('shows validation error alert when submitting an empty or whitespace query', async () => {
    const user = setupUser();
    renderPage();

    const searchButton = screen.getByRole('button', { name: 'Search' });
    await user.click(searchButton);

    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('Please enter a movie title to search.');
    expect(screen.getByRole('heading', { name: /popular movies/i })).toBeInTheDocument();
  });

  test('executes search, displays results for "Inception", and shows result count', async () => {
    const user = setupUser();
    renderPage();

    const input = screen.getByRole('searchbox', { name: /search movies by title/i });
    await user.type(input, 'Inception');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByText(/Results for “Inception”/i)).toBeInTheDocument();
    expect(screen.getByText(/1 movie found/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Inception' })).toBeInTheDocument();
  });

  test('shows friendly "No movies found" empty state for unknown movie query with reset action', async () => {
    const user = setupUser();
    renderPage();

    const input = screen.getByRole('searchbox', { name: /search movies by title/i });
    await user.type(input, 'xyzabc123456');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByText('No movies found')).toBeInTheDocument();
    expect(screen.getByText(/We couldn't find any movies matching “xyzabc123456”/i)).toBeInTheDocument();

    const tryAnotherBtn = screen.getByRole('button', { name: /try another search/i });
    expect(tryAnotherBtn).toBeInTheDocument();

    await user.click(tryAnotherBtn);
    expect(await screen.findByRole('heading', { name: /popular movies/i })).toBeInTheDocument();
  });

  test('shows friendly API/network error state when service fails and allows retry', async () => {
    const user = setupUser();
    renderPage();

    const input = screen.getByRole('searchbox', { name: /search movies by title/i });
    await user.type(input, 'error:network_down');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByText('Unable to load movies')).toBeInTheDocument();
    expect(screen.getByText(/Please check your connection and try again/i)).toBeInTheDocument();

    const retryBtn = screen.getByRole('button', { name: /try again/i });
    expect(retryBtn).toBeInTheDocument();
  });

  test('shows specific friendly rate-limit error state when rate limited', async () => {
    const user = setupUser();
    renderPage();

    const input = screen.getByRole('searchbox', { name: /search movies by title/i });
    await user.type(input, 'rate_limit:test');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByText('Rate limit reached')).toBeInTheDocument();
    expect(screen.getByText(/Too many requests\. Please wait a moment and try again\./i)).toBeInTheDocument();
  });

  test('opens movie detail modal when selecting a movie card and closes on dismiss', async () => {
    const user = setupUser();
    renderPage();

    // Wait for popular movies to load
    expect(await screen.findByText('Interstellar')).toBeInTheDocument();

    const interstellarCard = screen.getByRole('button', { name: /view details for interstellar/i });
    await user.click(interstellarCard);

    // Modal should be open
    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByRole('heading', { name: /Interstellar/i })).toBeInTheDocument();
    expect(within(dialog).getByText('(2014)')).toBeInTheDocument();
    expect(within(dialog).getByText(/8.6 \/ 10/)).toBeInTheDocument();
    expect(within(dialog).getByText(/A team of explorers travel through a wormhole/i)).toBeInTheDocument();

    // Close modal via close button
    const closeBtn = screen.getByRole('button', { name: /close movie details/i });
    await user.click(closeBtn);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

