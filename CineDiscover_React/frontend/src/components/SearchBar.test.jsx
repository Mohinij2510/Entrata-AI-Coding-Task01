import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SearchBar from './SearchBar';

describe('SearchBar component', () => {
  test('renders search input and button with proper accessibility attributes', () => {
    render(
      <SearchBar
        value=""
        onChange={vi.fn()}
        onSubmit={vi.fn()}
        error={null}
      />
    );

    const form = screen.getByRole('search');
    expect(form).toBeInTheDocument();

    const input = screen.getByRole('searchbox', { name: /search movies by title/i });
    expect(input).toBeInTheDocument();
    expect(input).toHaveAttribute('placeholder', 'Search movies by title...');

    const submitBtn = screen.getByRole('button', { name: /search/i });
    expect(submitBtn).toBeInTheDocument();
  });

  test('calls onChange when user types in the search input', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();

    render(
      <SearchBar
        value=""
        onChange={handleChange}
        onSubmit={vi.fn()}
        error={null}
      />
    );

    const input = screen.getByRole('searchbox', { name: /search movies by title/i });
    await user.type(input, 'Interstellar');

    expect(handleChange).toHaveBeenCalled();
  });

  test('calls onSubmit when search button is clicked or form submitted', async () => {
    const user = userEvent.setup();
    const handleSubmit = vi.fn((e) => e.preventDefault());

    render(
      <SearchBar
        value="Dune"
        onChange={vi.fn()}
        onSubmit={handleSubmit}
        error={null}
      />
    );

    const submitBtn = screen.getByRole('button', { name: 'Search' });
    await user.click(submitBtn);

    expect(handleSubmit).toHaveBeenCalledTimes(1);
  });

  test('displays validation error alert with role="alert"', () => {
    render(
      <SearchBar
        value=""
        onChange={vi.fn()}
        onSubmit={vi.fn()}
        error="Please enter a movie title to search."
      />
    );

    const alert = screen.getByRole('alert');
    expect(alert).toBeInTheDocument();
    expect(alert).toHaveTextContent('Please enter a movie title to search.');

    const input = screen.getByRole('searchbox');
    expect(input).toHaveAttribute('aria-invalid', 'true');
  });

  test('renders clear button when value is present and clears search on click', async () => {
    const user = userEvent.setup();
    const handleClear = vi.fn();

    render(
      <SearchBar
        value="Matrix"
        onChange={vi.fn()}
        onSubmit={vi.fn()}
        onClear={handleClear}
        error={null}
      />
    );

    const clearBtn = screen.getByRole('button', { name: /clear search input/i });
    expect(clearBtn).toBeInTheDocument();

    await user.click(clearBtn);
    expect(handleClear).toHaveBeenCalledTimes(1);
  });
});
