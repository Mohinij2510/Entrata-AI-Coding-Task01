import { Search, X } from 'lucide-react';

export default function SearchBar({ value, onChange, onSubmit, error, onClear }) {
  const handleClear = () => {
    if (onClear) {
      onClear();
    } else {
      onChange('');
    }
  };

  return (
    <form role="search" id="search-form" onSubmit={onSubmit} className="w-full max-w-2xl">
      <div className="relative flex items-center rounded-xl border border-outline-variant bg-surface-container shadow-xl transition-all focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/40">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-outline" aria-hidden="true" />
        <input
          type="search"
          aria-label="Search movies by title"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'search-error' : undefined}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="min-w-0 flex-1 bg-transparent py-4 pl-12 pr-3 text-sm text-on-surface outline-none placeholder:text-outline md:text-base"
          placeholder="Search movies by title..."
        />
        {value && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear search input"
            className="mr-2 rounded-full p-1.5 text-outline-variant transition hover:bg-surface-high hover:text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        <button
          type="submit"
          className="m-1.5 rounded-lg bg-primary-container px-5 py-2.5 text-sm font-bold text-on-primary-container shadow-md transition hover:bg-primary hover:text-on-primary focus:outline-none focus:ring-2 focus:ring-primary md:text-base"
        >
          Search
        </button>
      </div>
      {error && (
        <p id="search-error" role="alert" className="mt-2 text-left text-sm font-medium text-error">
          {error}
        </p>
      )}
    </form>
  );
}

