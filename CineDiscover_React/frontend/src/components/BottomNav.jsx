import { Compass, Search, Flame } from 'lucide-react';

export default function BottomNav({ onDiscoverClick }) {
  const handleDiscover = (e) => {
    if (onDiscoverClick) {
      e.preventDefault();
      onDiscoverClick();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <nav
      aria-label="Mobile Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-3 border-t border-outline-variant/40 bg-surface/95 py-2 backdrop-blur-xl md:hidden shadow-2xl"
    >
      <a
        href="#discover"
        onClick={handleDiscover}
        className="flex flex-col items-center justify-center gap-1 py-1 text-xs font-semibold text-primary transition hover:text-primary-container"
      >
        <Compass className="h-4 w-4" aria-hidden="true" />
        <span>Discover</span>
      </a>
      <a
        href="#content-area"
        className="flex flex-col items-center justify-center gap-1 py-1 text-xs font-medium text-on-surface-variant transition hover:text-primary"
      >
        <Flame className="h-4 w-4" aria-hidden="true" />
        <span>Popular</span>
      </a>
      <a
        href="#search-form"
        className="flex flex-col items-center justify-center gap-1 py-1 text-xs font-medium text-on-surface-variant transition hover:text-primary"
      >
        <Search className="h-4 w-4" aria-hidden="true" />
        <span>Search</span>
      </a>
    </nav>
  );
}

