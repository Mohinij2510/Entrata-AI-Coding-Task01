import { Film, UserCircle } from 'lucide-react';

export default function Header({ onNavigateHome }) {
  const handleClick = (e) => {
    if (onNavigateHome) {
      e.preventDefault();
      onNavigateHome();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-outline-variant/40 bg-surface/90 px-5 py-4 backdrop-blur-xl md:px-16 shadow-lg">
      <div className="mx-auto flex max-w-container-max items-center justify-between">
        <a
          href="/"
          onClick={handleClick}
          className="flex items-center gap-2.5 font-bold tracking-tight text-on-surface transition hover:opacity-90"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Film className="h-5 w-5" />
          </div>
          <span className="text-xl font-extrabold text-primary">CineDiscover</span>
        </a>

        <nav className="hidden items-center gap-8 text-sm md:flex" aria-label="Main Navigation">
          <a
            className="border-b-2 border-primary pb-1 font-semibold text-primary"
            href="#discover"
            onClick={handleClick}
          >
            Discover
          </a>
          <a
            className="text-on-surface-variant transition hover:text-primary"
            href="#content-area"
          >
            Popular
          </a>
          <a
            className="text-on-surface-variant transition hover:text-primary"
            href="#search-form"
          >
            Search
          </a>
        </nav>

        <div
          tabIndex={0}
          role="button"
          aria-label="User Profile"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-container-high border border-outline-variant/40 text-on-surface transition hover:border-primary cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <UserCircle className="h-6 w-6 text-primary" />
        </div>
      </div>
    </header>
  );
}

