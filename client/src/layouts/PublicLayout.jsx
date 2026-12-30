import { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Menu, X, Compass, ShieldCheck, LogIn, UserPlus, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from '../components/ThemeToggle';

const PublicLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user } = useAuth();
  const location = useLocation();

  const navLinks = [
    { to: '/explore', label: 'Explore Found Items' },
    { to: '/#how-it-works', label: 'How It Works' },
    { to: '/#features', label: 'Features' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      <header className="sticky top-0 z-40 border-b border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest/90 dark:bg-dark-surface-container-lowest/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-md bg-deep-indigo text-white flex items-center justify-center shadow-sm">
              <Compass className="w-5 h-5" />
            </div>
            <div className="leading-tight">
              <span className="font-headline font-bold text-lg tracking-tight block">LifeLink</span>
              <span className="text-[10px] font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant hidden sm:block">
                Find What&apos;s Lost. Return What&apos;s Found.
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <a
                key={link.to}
                href={link.to}
                className={`text-sm font-medium transition-colors ${
                  location.pathname === link.to
                    ? 'text-deep-indigo dark:text-dark-primary font-semibold'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <ThemeToggle compact />
            {user ? (
              <Link
                to={user.role === 'admin' ? '/admin' : '/dashboard'}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-DEFAULT text-sm font-semibold bg-deep-indigo hover:bg-indigo-700 text-white transition-colors"
              >
                <LayoutDashboard className="w-4 h-4" />
                {user.role === 'admin' ? 'Admin Console' : 'Dashboard'}
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-DEFAULT text-sm font-semibold text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors"
                >
                  <LogIn className="w-4 h-4" />
                  Login
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-DEFAULT text-sm font-semibold bg-deep-indigo hover:bg-indigo-700 text-white transition-colors"
                >
                  <UserPlus className="w-4 h-4" />
                  Get Started
                </Link>
              </>
            )}
          </div>

          <div className="flex md:hidden items-center gap-2">
            <ThemeToggle compact />
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle navigation menu"
              className="p-2 rounded-DEFAULT border border-light-outline-variant dark:border-dark-outline-variant"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest px-4 py-4 space-y-3">
            {navLinks.map((link) => (
              <a
                key={link.to}
                href={link.to}
                onClick={() => setMobileOpen(false)}
                className="block py-1.5 text-sm font-medium text-light-on-surface dark:text-dark-on-surface"
              >
                {link.label}
              </a>
            ))}
            <div className="pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant flex gap-2">
              {user ? (
                <Link
                  to={user.role === 'admin' ? '/admin' : '/dashboard'}
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2 rounded-DEFAULT text-sm font-semibold bg-deep-indigo text-white"
                >
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 text-center py-2 rounded-DEFAULT text-sm font-semibold border border-light-outline-variant dark:border-dark-outline-variant"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 text-center py-2 rounded-DEFAULT text-sm font-semibold bg-deep-indigo text-white"
                  >
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-soft-teal dark:text-dark-secondary" />
            <span className="font-headline font-bold">LifeLink</span>
            <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              — Intelligent Community Lost &amp; Found
            </span>
          </div>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            &copy; {new Date().getFullYear()} LifeLink. Privacy-first recovery &amp; verification.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default PublicLayout;
