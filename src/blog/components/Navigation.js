import * as React from 'react';
import { Menu, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const links = [
  ['Home', '/'],
  ['Experience', '/aboutme'],
  ['Kernel Work', '/contributions/linux'],
  ['Projects', '/workbench'],
  ['Articles', '/articles'],
  ['Local AI', '/chat'],
  ['Contact', '/contact'],
];

export default function AppAppBar() {
  const location = useLocation();
  const [open, setOpen] = React.useState(false);
  const menuButtonRef = React.useRef(null);

  React.useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  React.useEffect(() => {
    if (!open) return undefined;
    const closeOnEscape = (event) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      menuButtonRef.current?.focus();
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-5 sm:px-8">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex max-w-6xl items-center justify-between border border-line bg-panel/95 px-4 py-2 text-sm text-ink shadow-2xl backdrop-blur-xl"
      >
        <div className="hidden min-w-0 flex-1 items-center gap-1 overflow-x-auto whitespace-nowrap lg:flex">
          {links.map(([label, path]) => (
            <Link
              key={path}
              to={path}
              className={`shrink-0 px-3 py-2 font-semibold transition-colors hover:bg-elevated hover:text-teal focus:outline-none focus:ring-1 focus:ring-teal ${location.pathname === path ? 'text-teal' : 'text-muted'}`}
            >
              {label}
            </Link>
          ))}
        </div>
        <Link to="/" className="font-display text-lg font-bold tracking-wide text-teal lg:hidden">
          RADC
        </Link>
        <button
          ref={menuButtonRef}
          type="button"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="p-2 text-muted hover:bg-elevated hover:text-ink lg:hidden"
        >
          {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>
      </nav>
      {open && (
        <div className="mx-auto grid max-h-[calc(100vh-7rem)] max-w-6xl overflow-y-auto border-x border-b border-line bg-panel p-3 shadow-2xl lg:hidden">
          {links.map(([label, path]) => (
            <Link
              key={path}
              to={path}
              onClick={() => setOpen(false)}
              className={`px-3 py-3 text-sm font-semibold ${location.pathname === path ? 'text-teal' : 'text-muted hover:text-ink'}`}
            >
              {label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
